import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getMongoDb } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request, { params }) {
  try {
    const id = params?.id;
    if (!id) {
      return NextResponse.json({ error: 'Prescription id is required.' }, { status: 400 });
    }

    const db = await getMongoDb();
    const prescription = await db.collection('prescriptions').findOne({ _id: new ObjectId(id) });

    if (!prescription) {
      return NextResponse.json({ error: 'Prescription not found.' }, { status: 404 });
    }

    if (!prescription.pdf_base64) {
      return NextResponse.json({ error: 'PDF not available for this prescription.' }, { status: 404 });
    }

    const buffer = Buffer.from(prescription.pdf_base64, 'base64');

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="prescription-${id}.pdf"`,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (err) {
    console.error('Serve prescription PDF error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
