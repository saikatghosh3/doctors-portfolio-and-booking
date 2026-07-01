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

    const [leaves, total] = await Promise.all([
      db.collection('leaves').find({}).sort({ date: 1 }).skip(skip).limit(limit).toArray(),
      db.collection('leaves').countDocuments({}),
    ]);

    return NextResponse.json({
      data: serializeDocs(leaves),
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { date, reason } = body;

    if (!date) {
      return NextResponse.json({ error: 'Date is required.' }, { status: 400 });
    }

    const db = await getMongoDb();
    const existing = await db.collection('leaves').findOne({ date });
    if (existing) {
      return NextResponse.json({ error: 'Leave already exists for this date.' }, { status: 409 });
    }

    const result = await db.collection('leaves').insertOne({
      date,
      reason: reason || 'Holiday / Leave',
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ id: result.insertedId.toString(), date, reason: reason || 'Holiday / Leave' }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Leave id is required.' }, { status: 400 });
    }
    const db = await getMongoDb();
    await db.collection('leaves').deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
