import { NextResponse } from 'next/server';
import { generateText } from 'ai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { getUser } from '@/lib/auth';

const SYSTEM = `You are the help assistant inside "Karobar Ledger", a small shop app for sales, inventory (stock) and udhaar (customer credit).
Help the user understand and use the app. The app has these pages:
- Home: daily overview, invoices list with filters, low stock list.
- New bill: create an invoice for a customer; choose due date, add products and quantities, enter "Paid now" (0 means full udhaar), then Save invoice. Print invoice from the saved invoice page.
- Ledger: customer balances, invoice history, record payments (Cash, Bank Transfer, Easypaisa, JazzCash), print customer statement.
- Products: products list, low stock filter. Owner can add/edit products and receive stock. Staff can view.
- Customers: add/edit customers (name, shop, phone, area).
- Help: suggested questions and this AI assistant.
- Staff: Owner only; add staff, approve pending registrations, make staff active or inactive.
Rules: be brief, practical and friendly. Match the user's language (English, Urdu or Roman Urdu). Reply in plain text only: do not use markdown symbols like **, #, or tables; keep steps as short numbered lines. Never invent features or promise changes to data. This assistant cannot change data, prices or accounts; for data changes explain which page the user should open. If you do not know, say so and suggest asking the Owner.`;

export async function POST(req) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: 'Please log in again.' }, { status: 401 });
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message || message.length > 1000) return NextResponse.json({ error: 'Question must be 1 to 1000 characters.' }, { status: 400 });
  const history = Array.isArray(body.history) ? body.history
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-6)
    .map(m => ({ role: m.role, content: m.content.slice(0, 1000) })) : [];
  try {
    const model = process.env.GEMINI_API_KEY
      ? createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY })(process.env.GEMINI_MODEL || 'gemini-flash-latest')
      : 'nvidia/nemotron-3.5-lightning-free';
    const { text } = await generateText({
      model,
      instructions: SYSTEM,
      messages: [...history, { role: 'user', content: message }],
      maxOutputTokens: 500,
      temperature: 0.3,
    });
    return NextResponse.json({ answer: text.trim() });
  } catch (e) {
    console.error('help ai error', e?.message || e);
    return NextResponse.json({ error: 'AI is unavailable right now.' }, { status: 503 });
  }
}
