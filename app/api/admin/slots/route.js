import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getMongoDb } from '@/lib/mongodb';
import { serializeDocs } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const url = new URL(req.url);
  const available = url.searchParams.get('available');
  const page = Math.max(1, parseInt(url.searchParams.get('page') || '1'));
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '30')));

  const db = await getMongoDb();
  const now = new Date().toISOString();
  const skip = (page - 1) * limit;

  // Auto-expire stale locks
  await db.collection('time_slots').updateMany(
    { locked_until: { $lt: now }, is_available: true },
    { $unset: { locked_until: '', locked_at: '' } }
  );

  // Auto-remove past-date slots that were never booked
  const today = new Date().toISOString().split('T')[0];
  await db.collection('time_slots').deleteMany({
    date: { $lt: today },
    is_available: true,
  });

  // Build leave lookup
  const leaves = await db.collection('leaves').find({}).toArray();
  const leaveByDate = {};
  leaves.forEach(l => { leaveByDate[l.date] = l.reason || 'Holiday / Leave'; });

  let filter = {};
  if (available === 'true') {
    filter = { is_available: true };
  }

  const [slots, total] = await Promise.all([
    db.collection('time_slots').find(filter).sort({ date: 1, time: 1 }).skip(skip).limit(limit).toArray(),
    db.collection('time_slots').countDocuments(filter),
  ]);

  const result = slots.map(s => {
    const reason = leaveByDate[s.date];
    return {
      ...serializeDocs([s])[0],
      locked: s.locked_until ? s.locked_until > now : false,
      leave_blocked: !!reason,
      leave_reason: reason || null,
    };
  });

  if (available === 'true') {
    const filtered = result.filter(s => !s.leave_blocked);
    return NextResponse.json({
      data: filtered,
      total: filtered.length,
      page,
      totalPages: Math.ceil(filtered.length / limit),
      limit,
    });
  }

  return NextResponse.json({
    data: result,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    limit,
  });
}

export async function POST(req) {
  try {
    const body = await req.json();
    const date = body?.date?.trim();
    let time = body?.time?.trim();

    if (!date || !time) {
      return NextResponse.json({ error: 'Date and time are required.' }, { status: 400 });
    }

    // Normalize time separator (some locales send "." instead of ":")
    time = time.replace('.', ':');

    const db = await getMongoDb();

    const leave = await db.collection('leaves').findOne({ date });
    if (leave) {
      return NextResponse.json({
        error: `Cannot add slot on "${date}" — it is marked as a leave day: "${leave.reason || 'Holiday / Leave'}".`
      }, { status: 400 });
    }

    // Prevent duplicate slots
    const existing = await db.collection('time_slots').findOne({ date, time });
    if (existing) {
      return NextResponse.json({ error: `Slot "${date} ${time}" already exists.` }, { status: 409 });
    }

    const result = await db.collection('time_slots').insertOne({
      date,
      time,
      is_available: true,
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ id: result.insertedId.toString(), date, time, is_available: true }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const url = new URL(req.url);
  const slotId = url.searchParams.get('id');

  if (!slotId) {
    return NextResponse.json({ error: 'Slot id is required.' }, { status: 400 });
  }

  const db = await getMongoDb();
  await db.collection('time_slots').deleteOne({ _id: new ObjectId(slotId) });

  return NextResponse.json({ success: true });
}
