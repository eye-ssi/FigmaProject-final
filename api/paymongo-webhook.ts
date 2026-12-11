import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

function verifyPayMongoSignature(rawBody: string, signatureHeader: string, secret: string): boolean {
  if (!signatureHeader || !secret) return false;

  // Header format: t=<timestamp>,te=<test_sig>,li=<live_sig>
  const parts: Record<string, string> = {};
  for (const part of signatureHeader.split(',')) {
    const [k, v] = part.split('=');
    if (k && v) parts[k.trim()] = v.trim();
  }

  const timestamp = parts.t;
  const signature = parts.li || parts.te;
  if (!timestamp || !signature) return false;

  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(signature, 'utf8'), Buffer.from(expected, 'utf8'));
  } catch {
    return false;
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const webhookSecret = process.env.PAYMONGO_WEBHOOK_SECRET;
  if (!webhookSecret || !webhookSecret.trim()) {
    return res.status(503).json({ error: 'PayMongo webhook secret is not configured' });
  }

  const rawBody = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  const sigHeader = String(req.headers['paymongo-signature'] || '');

  if (!verifyPayMongoSignature(rawBody, sigHeader, webhookSecret)) {
    return res.status(401).json({ error: 'Invalid PayMongo signature' });
  }

  const event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const eventType = event?.data?.attributes?.type;
  const resource = event?.data?.attributes?.data;
  const metadata = resource?.attributes?.metadata || {};
  const orderId = metadata.order_id;

  if (!orderId) {
    return res.status(200).json({ received: true, ignored: 'No order_id in metadata' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return res.status(200).json({ received: true, note: 'Supabase service role not configured' });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Idempotency check: do not process the same payment twice
  const { data: existingOrder } = await supabase
    .from('orders')
    .select('id, payment_status')
    .eq('id', orderId)
    .single();

  if (existingOrder?.payment_status === 'paid') {
    return res.status(200).json({ received: true, duplicate: true });
  }

  if (eventType === 'checkout_session.payment.paid' || eventType === 'payment.paid') {
    const paymentRef = resource?.id || `PM-${Date.now()}`;
    const amountCentavos = resource?.attributes?.payments?.[0]?.attributes?.amount ?? resource?.attributes?.amount;
    const amountPaid = amountCentavos ? Number(amountCentavos) / 100 : null;

    await supabase
      .from('orders')
      .update({
        payment_status: 'paid',
        payment_reference: paymentRef,
        amount_paid: amountPaid,
        paid_at: new Date().toISOString(),
      })
      .eq('id', orderId);
  } else if (eventType === 'payment.failed' || eventType === 'checkout_session.payment.failed') {
    await supabase
      .from('orders')
      .update({ payment_status: 'failed' })
      .eq('id', orderId);
  }

  return res.status(200).json({ received: true });
}
