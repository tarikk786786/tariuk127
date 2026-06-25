import { NextResponse } from 'next/server';
import db from '@/lib/db';
import crypto from 'crypto';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    if (!body.message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const messageId = crypto.randomUUID();
    
    db.prepare(`
      INSERT INTO messages (id, conversation_id, content, role, status)
      VALUES (?, ?, ?, 'assistant', 'pending_send')
    `).run(messageId, id, body.message);

    db.prepare(`
      UPDATE conversations 
      SET last_message_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(id);

    return NextResponse.json({ success: true, messageId });
  } catch (error) {
    console.error('Error queueing message for send:', error);
    return NextResponse.json({ error: 'Failed to queue message' }, { status: 500 });
  }
}
