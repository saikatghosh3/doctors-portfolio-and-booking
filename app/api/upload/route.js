import { NextResponse } from 'next/server';
import { getMongoDb } from '@/lib/mongodb';
import { serializeDoc } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const appointment_id = formData.get('appointment_id');
    const files = formData.getAll('files');

    if (!appointment_id) {
      return NextResponse.json({ error: 'appointment_id is required.' }, { status: 400 });
    }

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided.' }, { status: 400 });
    }

    const db = await getMongoDb();
    const maxSize = 10 * 1024 * 1024; // 10MB per file
    const documents = [];

    for (const file of files) {
      if (!(file instanceof File)) continue;
      if (file.size > maxSize) {
        return NextResponse.json({ error: `File "${file.name}" exceeds 10MB limit.` }, { status: 400 });
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const base64 = buffer.toString('base64');

      const doc = {
        appointment_id,
        file_name: file.name,
        file_data: base64,
        file_type: file.type || 'application/octet-stream',
        file_size: file.size,
        uploaded_at: new Date().toISOString(),
      };

      const result = await db.collection('documents').insertOne(doc);
      documents.push({
        id: result.insertedId.toString(),
        file_name: file.name,
        file_type: file.type,
        file_size: file.size,
        uploaded_at: doc.uploaded_at,
      });
    }

    return NextResponse.json({ documents, count: documents.length }, { status: 201 });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: err.message || 'Upload failed' }, { status: 500 });
  }
}
