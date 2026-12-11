import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { XCircle, RefreshCw, Banknote } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import {
  formatPaymentMethodLabel,
  getOnlineOrderById,
  markOrderPaymentFailed,
  switchOrderToCod,
} from '@/lib/orderService';
import { createPayMongoCheckoutSession } from '@/lib/paymongoService';

export function PaymentFailed() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const orderId = searchParams.get('orderId') || '';
  const isCancelled = searchParams.get('cancelled') === '1';
  const order = getOnlineOrderById(orderId);

  const [retrying, setRetrying] = useState(false);

  if (order && isCancelled && order.paymentStatus === 'pending') {
    markOrderPaymentFailed(order.id, 'cancelled', 'Customer');
  }

  const handleRetry = async () => {
    if (!order) return;
    setRetrying(true);
    const method = order.paymentMethod === 'maya' ? 'maya' : 'gcash';
    const session = await createPayMongoCheckoutSession({
      orderId: order.id,
      paymentMethod: method,
      items: order.items,
      customerName: order.customerName,
      customerEmail: '',
    });

    if (session.mockMode) {
      navigate(session.checkoutUrl);
    } else {
      window.location.href = session.checkoutUrl;
    }
  };

  const handleSwitchToCod = () => {
    if (!order) return;
    const res = switchOrderToCod(order.id);
    if (res.ok) {
      navigate(`/payment/success?orderId=${encodeURIComponent(order.id)}`, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#221C1A] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-2xl border border-[#EBE5DF] shadow-sm p-8 w-full max-w-md text-center">
          <XCircle className="w-12 h-12 text-red-600 mx-auto mb-3" />
          <h1 className="text-2xl font-serif font-bold text-[#221C1A]">
            {isCancelled ? 'Payment Cancelled' : 'Payment Failed'}
          </h1>
          <p className="text-xs text-stone-500 mt-2">
            {isCancelled
              ? 'Your online payment was cancelled. Your order is still saved as pending so you can try again or switch to Cash on Delivery.'
              : 'We could not complete your online payment. You can retry payment for the same order or switch to Cash on Delivery.'}
          </p>

          {order && (
            <div className="mt-6 bg-[#FAF7F2] p-4 rounded-xl text-left border border-[#EBE5DF] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Order Number</span>
                <span className="font-mono font-bold text-[#221C1A]">{order.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Method</span>
                <span className="font-semibold text-[#221C1A]">
                  {formatPaymentMethodLabel(order.paymentMethod)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Amount</span>
                <span className="font-bold text-[#B86544]">
                  ₱{order.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          )}

          <div className="mt-6 space-y-3">
            {order && (
              <>
                <button
                  type="button"
                  disabled={retrying}
                  onClick={handleRetry}
                  className="w-full py-3 bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className="w-4 h-4" />
                  {retrying ? 'Redirecting...' : 'Try Again'}
                </button>

                <button
                  type="button"
                  onClick={handleSwitchToCod}
                  className="w-full py-3 bg-white hover:bg-stone-50 text-[#221C1A] border border-[#EBE5DF] text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Banknote className="w-4 h-4 text-[#B86544]" />
                  Switch to Cash on Delivery (COD)
                </button>
              </>
            )}

            <Link
              to="/shop"
              className="block w-full py-2.5 text-xs font-semibold text-stone-500 hover:text-[#221C1A]"
            >
              Return to Shop
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default PaymentFailed;
