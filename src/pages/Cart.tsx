import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { useCart } from '@/context/CartContext';
import { JacohLogo } from '@/components/JacohLogo';

export function Cart() {
  const { items, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#221C1A] flex flex-col font-sans">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
          <div className="w-20 h-20 rounded-full bg-white border border-[#EBE5DF] flex items-center justify-center text-3xl mb-6 shadow-sm">
            🛍️
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#221C1A]">
            Your Bag is Empty
          </h1>
          <p className="text-stone-500 mt-2 text-sm leading-relaxed">
            Discover curated shampoos, restorative oils, and salon-grade styling solutions from Strand &amp; Co.
          </p>
          <Link
            to="/shop"
            className="mt-8 px-6 py-3 bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-bold rounded-xl shadow-sm transition-all"
          >
            Explore Collection →
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#221C1A] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-[#EBE5DF]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#221C1A]">
              Shopping Bag
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              {totalItems} item{totalItems !== 1 ? 's' : ''} in your order
            </p>
          </div>
          <button
            onClick={clearCart}
            className="text-xs text-stone-400 hover:text-red-600 transition-colors underline"
          >
            Clear Bag
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const itemTotal = item.price * item.quantity;
              return (
                <div
                  key={`${item.productId}-${item.variantId || 'base'}`}
                  className="bg-white rounded-xl border border-[#EBE5DF] p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 hover:border-stone-300 transition-colors"
                >
                  {/* Photo */}
                  <div className="w-20 h-20 rounded-lg bg-white overflow-hidden flex-shrink-0 border border-stone-100 flex items-center justify-center p-1">
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-center sm:text-left">
                    <Link
                      to={`/product/${item.productId}`}
                      className="font-bold text-sm text-[#221C1A] hover:text-[#B86544] transition-colors"
                    >
                      {item.productName}
                    </Link>
                    {item.variantLabel && (
                      <p className="text-xs text-[#B86544] font-medium mt-0.5">
                        {item.variantLabel}
                      </p>
                    )}
                    <p className="text-xs text-stone-400 mt-1">
                      ₱{item.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </p>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center border border-[#EBE5DF] rounded-lg bg-[#FAF7F2] overflow-hidden">
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, item.variantId, item.quantity - 1)
                        }
                        className="px-2.5 py-1 text-stone-600 hover:bg-stone-200 text-xs font-bold"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 font-semibold text-xs text-[#221C1A] w-8 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, item.variantId, item.quantity + 1)
                        }
                        className="px-2.5 py-1 text-stone-600 hover:bg-stone-200 text-xs font-bold"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.productId, item.variantId)}
                      title="Remove item"
                      className="p-1.5 text-stone-400 hover:text-red-500 rounded-lg hover:bg-red-50 ml-1"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Line Total */}
                  <div className="text-right sm:w-28">
                    <span className="font-bold text-sm text-[#221C1A]">
                      ₱{itemTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              );
            })}

            <div className="pt-2">
              <Link
                to="/shop"
                className="text-xs font-semibold text-[#B86544] hover:underline"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-[#EBE5DF] p-6 sticky top-28 shadow-sm">
              <h2 className="text-base font-bold text-[#221C1A] pb-3 border-b border-stone-100">
                Summary
              </h2>

              <div className="mt-4 space-y-3 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#221C1A]">
                    ₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Standard Shipping</span>
                  <span className="text-emerald-700 font-semibold">Free (Metro Manila)</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment</span>
                  <span className="text-blue-700 font-semibold">GCash Direct</span>
                </div>

                <div className="border-t border-stone-100 pt-3 flex justify-between items-baseline">
                  <span className="font-bold text-sm text-[#221C1A]">Total</span>
                  <span className="text-xl font-extrabold text-[#221C1A]">
                    ₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="mt-6 w-full py-3.5 bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-bold rounded-xl shadow-sm transition-all"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto bg-[#1F1816] text-[#E8DFD8] border-t border-stone-800 py-8 px-4 text-center text-xs text-stone-400">
        <p>© 2026 Strand &amp; Co., a JACOH Corp company. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Cart;
