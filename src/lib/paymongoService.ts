import { getOnlineOrderById, markOrderPaid, ManagedOrder } from './orderService';

export type OnlinePayMongoMethod = 'gcash' | 'maya';

export interface CreateCheckoutSessionInput {
  orderId: string;
  paymentMethod: OnlinePayMongoMethod;
  items: Array<{
    productId: string;
    productName: string;
    variant: string;
    qty: number;
    price: number;
  }>;
  customerName: string;
  customerEmail: string;
}

export interface CreateCheckoutSessionResult {
  mockMode: boolean;
  checkoutUrl: string;
  sessionId: string;
}

export async function createPayMongoCheckoutSession(
  input: CreateCheckoutSessionInput
): Promise<CreateCheckoutSessionResult> {
  try {
    const res = await fetch('/api/paymongo-checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...input,
        origin: window.location.origin,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.mockMode === false && data.checkoutUrl) {
        return {
          mockMode: false,
          checkoutUrl: data.checkoutUrl,
          sessionId: data.sessionId || '',
        };
      }
    }
  } catch {
    // Fall back to local mock mode when serverless API is unavailable or keys are empty
  }

  const mockSessionId = `MOCK-CS-${Date.now().toString(36).toUpperCase()}`;
  const checkoutUrl = `/payment/simulate?orderId=${encodeURIComponent(
    input.orderId
  )}&method=${encodeURIComponent(input.paymentMethod)}&sessionId=${encodeURIComponent(
    mockSessionId
  )}`;

  return {
    mockMode: true,
    checkoutUrl,
    sessionId: mockSessionId,
  };
}

export async function verifyPayMongoPaymentStatus(
  orderId: string,
  sessionId?: string | null
): Promise<{
  paid: boolean;
  mockMode: boolean;
  order?: ManagedOrder;
  paymentReference?: string | null;
}> {
  const localOrder = getOnlineOrderById(orderId);

  if (!sessionId || sessionId.startsWith('MOCK-')) {
    return {
      paid: localOrder?.paymentStatus === 'paid',
      mockMode: true,
      order: localOrder,
      paymentReference: localOrder?.paymentReference ?? null,
    };
  }

  try {
    const res = await fetch(
      `/api/paymongo-verify?orderId=${encodeURIComponent(orderId)}&sessionId=${encodeURIComponent(
        sessionId
      )}`
    );
    if (res.ok) {
      const data = await res.json();
      if (data.paid) {
        const ref = data.paymentReference || sessionId;
        const result = markOrderPaid(orderId, ref, data.amountPaid, 'PayMongo');
        return {
          paid: true,
          mockMode: false,
          order: result.ok ? result.order : localOrder,
          paymentReference: ref,
        };
      }
      return {
        paid: false,
        mockMode: false,
        order: localOrder,
        paymentReference: null,
      };
    }
  } catch {
    // ignore network errors and fall back to stored state
  }

  return {
    paid: localOrder?.paymentStatus === 'paid',
    mockMode: false,
    order: localOrder,
    paymentReference: localOrder?.paymentReference ?? null,
  };
}
