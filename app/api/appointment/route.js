import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getMongoDb } from '@/lib/mongodb';
import { serializeDoc } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const body = await req.json();
  const {
    patient_name,
    patient_email,
    patient_phone,
    patient_address,
    patient_age,
    reason_for_visit,
    selectedSlot,
    is_booking_for_other,
    other_name,
    other_age,
    other_details,
  } = body;

  if (!selectedSlot?.id || !patient_name || !patient_email || !patient_phone) {
    return NextResponse.json({ error: 'Missing required appointment or patient data.' }, { status: 400 });
  }

  const db = await getMongoDb();

  // Verify the slot exists first
  const slotExists = await db.collection('time_slots').findOne({ _id: new ObjectId(selectedSlot.id) });
  if (!slotExists) {
    return NextResponse.json({ error: 'Slot not found.' }, { status: 404 });
  }

  // Create appointment document
  const appointmentData = {
    patient_name,
    patient_email,
    patient_phone,
    patient_address: patient_address || '',
    patient_age: patient_age || '',
    reason_for_visit: reason_for_visit || '',
    appointment_date: selectedSlot.date,
    appointment_time: selectedSlot.time,
    status: 'pending',
    time_slot_id: selectedSlot.id,
    created_at: new Date().toISOString(),
  };

  if (is_booking_for_other) {
    appointmentData.is_booking_for_other = true;
    appointmentData.other_name = other_name || '';
    appointmentData.other_age = other_age || '';
    appointmentData.other_details = other_details || '';
  }

  const appointmentResult = await db.collection('appointments').insertOne(appointmentData);
  const appointmentId = appointmentResult.insertedId.toString();

  // Atomically mark the slot as booked — only succeeds if still available
  const updatedSlot = await db.collection('time_slots').findOneAndUpdate(
    {
      _id: new ObjectId(selectedSlot.id),
      is_available: true,
    },
    {
      $set: { is_available: false, appointment_id: appointmentId },
      $unset: { locked_until: '', locked_at: '' },
    },
    { returnDocument: 'after' }
  );

  if (!updatedSlot) {
    // Slot was already booked by someone else — rollback the appointment
    await db.collection('appointments').deleteOne({ _id: new ObjectId(appointmentId) });
    return NextResponse.json({ error: 'This slot was just booked by someone else. Please choose another slot.' }, { status: 409 });
  }

  const invoiceNumber = `INV-${Date.now()}`;
  await db.collection('invoices').insertOne({
    invoice_number: invoiceNumber,
    appointment_id: appointmentId,
    patient_name,
    patient_email,
    patient_phone,
    patient_address: patient_address || '',
    doctor_name: 'Dr. Alistair Thorne',
    doctor_specialty: 'Cardiology',
    doctor_license: 'LIC-12345-CARDIO',
    appointment_date: selectedSlot.date,
    appointment_time: selectedSlot.time,
    reason_for_visit: reason_for_visit || '',
    amount: 0,
    payment_status: 'pending',
    created_at: new Date().toISOString(),
  });

  const appointment = await db.collection('appointments').findOne({ _id: new ObjectId(appointmentId) });
  return NextResponse.json({ appointment: serializeDoc(appointment) });
}
