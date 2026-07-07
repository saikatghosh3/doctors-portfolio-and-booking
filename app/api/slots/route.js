import { NextResponse } from 'next/server';
import { getMongoDb } from '@/lib/mongodb';
import { serializeDocs } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = await getMongoDb();

    const leaves = await db.collection('leaves').find({}).toArray();
    const leaveDates = new Set(leaves.map(l => l.date));

    const now = new Date().toISOString();

    // Auto-remove past-date slots that were never booked
    const today = new Date().toISOString().split('T')[0];
    await db.collection('time_slots').deleteMany({
      date: { $lt: today },
      is_available: true,
    });

    const slots = await db
      .collection('time_slots')
      .find({ is_available: true })
      .sort({ date: 1, time: 1 })
      .toArray();

    const result = slots
      .filter(s => !leaveDates.has(s.date))
      .map(s => {
        const locked = s.locked_until && s.locked_until > now;
        return {
          id: s._id.toString(),
          date: s.date,
          time: s.time,
          is_available: s.is_available,
          locked,
          locked_until: s.locked_until || null,
        };
      });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
