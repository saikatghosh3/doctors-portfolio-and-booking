import { NextResponse } from 'next/server';
import { getMongoDb } from '@/lib/mongodb';
import { serializeDoc } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const db = await getMongoDb();
    const info = await db.collection('doctor_info').findOne({ _id: 'singleton' });
    if (!info) {
      return NextResponse.json({
        doctor_name: 'Dr. Alistair Thorne',
        degree: 'MD, FACC',
        specialty: 'Cardiology',
        license: 'LIC-12345-CARDIO',
        clinic_name: 'PulseCardiology',
        clinic_tagline: 'Cardiology & Heart Care Center',
        clinic_address: '123 Medical Plaza, Suite 200, New York, NY 10001',
        clinic_phone: '(555) 123-4567',
        clinic_email: 'info@pulsecardiology.com',
      });
    }
    return NextResponse.json(serializeDoc(info));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { doctor_name, degree, specialty, license, clinic_name, clinic_tagline, clinic_address, clinic_phone, clinic_email, signature_base64 } = body;

    if (!doctor_name) {
      return NextResponse.json({ error: 'Doctor name is required.' }, { status: 400 });
    }

    const db = await getMongoDb();
    const update = {
      $set: {
        doctor_name,
        degree: degree || '',
        specialty: specialty || '',
        license: license || '',
        clinic_name: clinic_name || '',
        clinic_tagline: clinic_tagline || '',
        clinic_address: clinic_address || '',
        clinic_phone: clinic_phone || '',
        clinic_email: clinic_email || '',
        signature_base64: signature_base64 || null,
        updated_at: new Date().toISOString(),
      },
    };

    await db.collection('doctor_info').updateOne({ _id: 'singleton' }, update, { upsert: true });
    const saved = await db.collection('doctor_info').findOne({ _id: 'singleton' });
    return NextResponse.json(serializeDoc(saved));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
