import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getMongoDb } from '@/lib/mongodb';
import { serializeDoc } from '@/lib/utils';
import { generatePrescriptionPdf } from '@/lib/generatePrescriptionPdf';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const body = await req.json();
    const { appointment_id, patient_name, patient_age, patient_gender, chief_complaints, vital_signs, diagnosis, medicines, follow_up_advice } = body;

    if (!patient_name) {
      return NextResponse.json({ error: 'Patient name is required.' }, { status: 400 });
    }

    const db = await getMongoDb();

    // Fetch doctor info
    const doctorInfo = await db.collection('doctor_info').findOne({ _id: 'singleton' }) || {};

    const prescriptionData = {
      appointment_id: appointment_id || null,
      patient_name,
      patient_age: patient_age || '',
      patient_gender: patient_gender || '',
      chief_complaints: chief_complaints || '',
      vital_signs: vital_signs || { bp: '', pulse: '', weight: '' },
      diagnosis: diagnosis || '',
      medicines: Array.isArray(medicines) ? medicines : [],
      follow_up_advice: follow_up_advice || '',
      doctor_info: {
        doctor_name: doctorInfo.doctor_name || 'Dr. Alistair Thorne',
        degree: doctorInfo.degree || 'MD, FACC',
        specialty: doctorInfo.specialty || 'Cardiology',
        license: doctorInfo.license || 'LIC-12345-CARDIO',
        clinic_name: doctorInfo.clinic_name || 'PulseCardiology',
        clinic_tagline: doctorInfo.clinic_tagline || 'Cardiology & Heart Care Center',
        clinic_address: doctorInfo.clinic_address || '123 Medical Plaza, Suite 200, New York, NY 10001',
        clinic_phone: doctorInfo.clinic_phone || '(555) 123-4567',
        clinic_email: doctorInfo.clinic_email || 'info@pulsecardiology.com',
        signature_base64: doctorInfo.signature_base64 || null,
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Generate PDF
    try {
      const pdfBuffer = await generatePrescriptionPdf(prescriptionData);
      prescriptionData.pdf_base64 = pdfBuffer.toString('base64');
    } catch (pdfErr) {
      console.error('PDF generation error:', pdfErr);
      return NextResponse.json({ error: 'Failed to generate prescription PDF: ' + pdfErr.message }, { status: 500 });
    }

    const result = await db.collection('prescriptions').insertOne(prescriptionData);
    const created = await db.collection('prescriptions').findOne({ _id: result.insertedId });

    return NextResponse.json({ prescription: serializeDoc(created) }, { status: 201 });
  } catch (err) {
    console.error('Create prescription error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create prescription' }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1'));
    const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get('limit') || '10')));
    const search = url.searchParams.get('search') || '';
    const id = url.searchParams.get('id') || '';

    const db = await getMongoDb();
    const query = {};

    if (id) {
      query._id = new ObjectId(id);
    } else if (search) {
      query.$or = [
        { patient_name: { $regex: search, $options: 'i' } },
        { appointment_id: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await db.collection('prescriptions').countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    const prescriptions = await db
      .collection('prescriptions')
      .find(query)
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    const data = prescriptions.map((p) => {
      const { pdf_base64, ...rest } = p;
      return { ...serializeDoc(rest), has_pdf: !!pdf_base64 };
    });

    return NextResponse.json({ data, total, page, totalPages, limit });
  } catch (err) {
    console.error('List prescriptions error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Prescription id is required.' }, { status: 400 });
    }

    const db = await getMongoDb();
    const result = await db.collection('prescriptions').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Prescription not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Delete prescription error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
