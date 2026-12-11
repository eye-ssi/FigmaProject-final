import { createClient } from '@supabase/supabase-js';

interface LineItemInput {
  productId: string;
  productName: string;
  variant?: string;
  qty: number;
  price?: number;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const secretKey = process.env.PAYMONGO_SECRET_KEY;
  if (!secretKey || !secretKey.trim()) {
    return res.status(200).json({ mockMode: true });
  }

  try {
    const { orderId, paymentMethod, items, customerName, customerEmail, origin } = req.body || {};
    if (!orderId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'orderId and items are required' });
    }

    // Recompute authoritative unit prices from Supabase if configured
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      process.env.VITE_SUPABASE_ANON_KEY;

    const priceMap = new Map<string, number>();
    if (supabaseUrl && supabaseKey) {
      const supabase = createClient(supabaseUrl, supabaseKey);
      const ids = items.map((i: LineItemInput) => i.productId).filter(Boolean);
      if (ids.length > 0) {
        const { data } = await supabase
          .from('products')
          .select('id, price, variants')
          .in('id', ids);
        for (const row of data || []) {
          priceMap.set(row.id, Number(row.price));
        }
      }
    }

    const lineItems = items.map((item: LineItemInput) => {
      const dbPrice = priceMap.get(item.productId);
      const unitPrice = dbPrice !== undefined ? dbPrice : Number(item.price || 0);
      const qty = Math.max(1, Number(item.qty || 1));
      return {
        currency: 'PHP',
        amount: Math.round(unitPrice * 100), // PayMongo uses centavos
        name: item.variant ? `${item.productName} (${item.variant})` : item.productName,
        quantity: qty,
      };
    });

    const methodType = paymentMethod === 'maya' ? 'paymaya' : 'gcash';
    const baseUrl = origin || `https://${req.headers.host}`;
    const authHeader = `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`;

    const paymongoRes = await fetch('https://api.paymongo.com/v1/checkout_sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify({
        data: {
          attributes: {
            billing: {
              name: customerName || 'Customer',
              email: customerEmail || 'customer@strandco.com',
            },
            send_email_receipt: true,
            show_description: true,
            show_line_items: true,
            description: `Strand & Co. Order ${orderId}`,
            line_items: lineItems,
            payment_method_types: [methodType],
            success_url: `${baseUrl}/payment/success?orderId=${encodeURIComponent(orderId)}`,
            cancel_url: `${baseUrl}/payment/failed?orderId=${encodeURIComponent(orderId)}&cancelled=1`,
            metadata: {
              order_id: orderId,
              payment_method: paymentMethod,
            },
          },
        },
      }),
    });

    const json = await paymongoRes.json();
    if (!paymongoRes.ok) {
      return res.status(paymongoRes.status).json({
        error: json?.errors?.[0]?.detail || 'Failed to create PayMongo checkout session',
      });
    }

    const sessionId = json?.data?.id || '';
    const checkoutUrl = json?.data?.attributes?.checkout_url || '';

    return res.status(200).json({
      mockMode: false,
      sessionId,
      checkoutUrl,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Internal server error' });
  }
}
