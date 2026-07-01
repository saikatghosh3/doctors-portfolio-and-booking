import { NextResponse } from 'next/server';
import { getMongoDb } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

function toMinutes(str) {
  const s = str.replace('.', ':');
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
}

function fmtTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { date, start_time, end_time, duration_minutes, break_start, break_end } = body;

    if (!date || !start_time || !end_time || !duration_minutes) {
      return NextResponse.json({ error: 'date, start_time, end_time, and duration_minutes are required.' }, { status: 400 });
    }

    const duration = parseInt(duration_minutes);
    if (isNaN(duration) || duration < 1) {
      return NextResponse.json({ error: 'Invalid duration.' }, { status: 400 });
    }

    const db = await getMongoDb();

    // Check if date is blocked by leave
    const leave = await db.collection('leaves').findOne({ date });
    if (leave) {
      return NextResponse.json({
        error: `Cannot generate slots on "${date}" — it is marked as a leave day: "${leave.reason || 'Holiday / Leave'}". Remove the leave first.`
      }, { status: 400 });
    }

    // Normalize time separator and compute range
    const startTotal = toMinutes(start_time);
    const endTotal = toMinutes(end_time);

    if (isNaN(startTotal) || isNaN(endTotal)) {
      return NextResponse.json({ error: 'Invalid time format. Use HH:MM.' }, { status: 400 });
    }

    if (startTotal >= endTotal) {
      return NextResponse.json({ error: 'start_time must be before end_time.' }, { status: 400 });
    }

    // Parse optional break (normalize separator)
    let breakStartTotal = null, breakEndTotal = null;
    if (break_start && break_end) {
      breakStartTotal = toMinutes(break_start);
      breakEndTotal = toMinutes(break_end);
      if (isNaN(breakStartTotal) || isNaN(breakEndTotal) || breakStartTotal >= breakEndTotal) {
        return NextResponse.json({ error: 'Invalid break time range.' }, { status: 400 });
      }
    }

    // Fetch ALL existing slot times for this date (for dedup)
    const existingDocs = await db.collection('time_slots').find({ date }, { projection: { time: 1 } }).toArray();
    const existingTimes = new Set(existingDocs.map(d => d.time));

    // Build slot times, skipping break and existing duplicates
    const slots = [];
    for (let t = startTotal; t + duration <= endTotal; t += duration) {
      // Skip if within break range
      if (breakStartTotal !== null && t >= breakStartTotal && t < breakEndTotal) {
        continue;
      }
      const time = fmtTime(t);
      // Skip duplicate
      if (existingTimes.has(time)) continue;
      slots.push({
        date,
        time,
        is_available: true,
        created_at: new Date().toISOString(),
      });
    }

    if (slots.length === 0) {
      return NextResponse.json({ error: 'No new slots to generate — all slots in this range already exist or fall in break time.' }, { status: 400 });
    }

    const result = await db.collection('time_slots').insertMany(slots);

    return NextResponse.json({
      message: `Generated ${result.insertedCount} new slots.`,
      count: result.insertedCount,
      skipped: existingTimes.size,
    }, { status: 201 });
  } catch (err) {
    console.error('Bulk slot error:', err);
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
