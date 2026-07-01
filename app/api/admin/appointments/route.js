import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getMongoDb } from '@/lib/mongodb';
import { serializeDoc, serializeDocs } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '20')));

    const db = await getMongoDb();
    const skip = (page - 1) * limit;

    const [appointments, total] = await Promise.all([
      db.collection('appointments').find({}).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
      db.collection('appointments').countDocuments({}),
    ]);

    return NextResponse.json({
      data: serializeDocs(appointments),
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: 'Appointment id and status are required.' }, { status: 400 });
    }

    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` }, { status: 400 });
    }

    const db = await getMongoDb();
    const result = await db.collection('appointments').updateOne(
      { _id: new ObjectId(id) },
      { $set: { status, updated_at: new Date().toISOString() } }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, id, status });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Appointment id is required.' }, { status: 400 });
    }

    const db = await getMongoDb();

    const appointment = await db.collection('appointments').findOne({ _id: new ObjectId(id) });
    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 });
    }

    // Free the associated time slot
    if (appointment.time_slot_id) {
      await db.collection('time_slots').updateOne(
        { _id: new ObjectId(appointment.time_slot_id) },
        { $set: { is_available: true }, $unset: { appointment_id: '' } }
      );
    }

    // Delete invoice
    await db.collection('invoices').deleteOne({ appointment_id: id });

    // Delete appointment
    await db.collection('appointments').deleteOne({ _id: new ObjectId(id) });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
