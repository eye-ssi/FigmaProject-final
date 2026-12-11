export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secretKey = process.env.PAYMONGO_SECRET_KEY;
  if (!secretKey || !secretKey.trim()) {
    return res.status(200).json({ mockMode: true, paid: false });
  }

  const sessionId = String(req.query?.sessionId || '');
  if (!sessionId) {
    return res.status(400).json({ error: 'sessionId is required' });
  }

  try {
    const authHeader = `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`;
    const paymongoRes = await fetch(
      `https://api.paymongo.com/v1/checkout_sessions/${encodeURIComponent(sessionId)}`,
      {
        headers: { Authorization: authHeader },
      }
    );

    const json = await paymongoRes.json();
    if (!paymongoRes.ok) {
      return res.status(paymongoRes.status).json({ error: 'Unable to verify session' });
    }

    const attrs = json?.data?.attributes || {};
    const payments = attrs.payments || [];
    const paidPayment = payments.find((p: any) => p?.attributes?.status === 'paid');
    const paid =
      Boolean(paidPayment) || attrs.payment_intent?.attributes?.status === 'succeeded';

    return res.status(200).json({
      mockMode: false,
      paid,
      paymentReference: paidPayment?.id || sessionId,
      amountPaid: paidPayment?.attributes?.amount ? paidPayment.attributes.amount / 100 : undefined,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Verification failed' });
  }
}
