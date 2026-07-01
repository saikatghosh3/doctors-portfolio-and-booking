import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getMongoDb } from '@/lib/mongodb';
import { serializeDoc } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json();
    const { slot_id } = body;

    if (!slot_id) {
      return NextResponse.json({ error: 'slot_id is required.' }, { status: 400 });
    }

    const db = await getMongoDb();
    const now = new Date();
    const lockedUntil = new Date(now.getTime() + 5 * 60 * 1000);

    // Atomically acquire the lock — only succeeds if slot is available AND not already locked
    const updated = await db.collection('time_slots').findOneAndUpdate(
      {
        _id: new ObjectId(slot_id),
        is_available: true,
        $or: [
          { locked_until: { $exists: false } },
          { locked_until: null },
          { locked_until: { $lte: now.toISOString() } },
        ],
      },
      { $set: { locked_until: lockedUntil.toISOString(), locked_at: now.toISOString() } },
      { returnDocument: 'after' }
    );

    if (!updated) {
      const slot = await db.collection('time_slots').findOne({ _id: new ObjectId(slot_id) });
      if (!slot) {
        return NextResponse.json({ error: 'Slot not found.' }, { status: 404 });
      }
      if (!slot.is_available) {
        return NextResponse.json({ error: 'Slot is already booked.' }, { status: 409 });
      }
      return NextResponse.json({ error: 'Slot is currently locked by another user.' }, { status: 409 });
    }

    return NextResponse.json({ slot: serializeDoc(updated) });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const url = new URL(req.url);
    const slot_id = url.searchParams.get('slot_id');

    if (!slot_id) {
      return NextResponse.json({ error: 'slot_id is required.' }, { status: 400 });
    }

    const db = await getMongoDb();
    await db.collection('time_slots').updateOne(
      { _id: new ObjectId(slot_id) },
      { $unset: { locked_until: '', locked_at: '' } }
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
