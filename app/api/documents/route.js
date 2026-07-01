import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getMongoDb } from '@/lib/mongodb';
import { serializeDoc, serializeDocs } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const appointment_id = url.searchParams.get('appointment_id');

    if (!appointment_id) {
      return NextResponse.json({ error: 'appointment_id is required.' }, { status: 400 });
    }

    const db = await getMongoDb();
    const documents = await db
      .collection('documents')
      .find({ appointment_id })
      .sort({ uploaded_at: -1 })
      .toArray();

    // Strip file_data from listing for performance — only return metadata
    const result = documents.map(d => ({
      id: d._id.toString(),
      appointment_id: d.appointment_id,
      file_name: d.file_name,
      file_type: d.file_type,
      file_size: d.file_size,
      uploaded_at: d.uploaded_at,
    }));

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Document id is required.' }, { status: 400 });
    }

    const db = await getMongoDb();
    const result = await db.collection('documents').deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
