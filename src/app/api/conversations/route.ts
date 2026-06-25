import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const conversations = db.prepare('SELECT * FROM conversations ORDER BY last_message_at DESC').all();
    return NextResponse.json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 });
  }
}
