import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { PH_LOCATIONS } from '@/lib/phLocations';
import { createOnlineOrder } from '@/lib/orderService';
import { useCart } from '@/context/CartContext';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { JacohLogo, JacohTulipIcon } from '@/components/JacohLogo';

export function Checkout() {
  const { items, totalPrice, totalItems, clearCart } = useCart();
  const { customer } = useCustomerAuth();
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    fullName: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    address: '',
    province: 'Metro Manila',
    city: 'Taguig',
    barangay: 'Fort Bonifacio',
    postalCode: '1634',
    gcashRef: '',
    notes: '',
  });

  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<{
    orderId: string;
    total: number;
    address: string;
  } | null>(null);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.fullName.trim()) errs.fullName = 'Full name is required';
    if (!formData.email.trim()) errs.email = 'Email address is required';
    if (!formData.phone.trim()) errs.phone = 'Phone number is required';
    if (!formData.address.trim()) errs.address = 'Delivery address is required';
    if (!formData.province.trim()) errs.province = 'Province is required';
    if (!formData.city.trim()) errs.city = 'City / Municipality is required';
    if (!formData.barangay.trim()) errs.barangay = 'Barangay is required';

    if (!formData.gcashRef.trim()) {
      errs.gcashRef = 'GCash reference number is required';
    } else if (formData.gcashRef.replace(/\s/g, '').length < 10) {
      errs.gcashRef = 'Enter a valid GCash reference number (typically 13 digits)';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const generatedOrderId = `SC-${Math.floor(100000 + Math.random() * 900000)}`;
      const fullAddress = `${formData.address}, ${formData.barangay ? formData.barangay + ', ' : ''}${formData.city}${formData.province ? ', ' + formData.province : ''}`;
      createOnlineOrder({
        id: generatedOrderId,
        customerId: customer?.id || `cust-${Date.now()}`,
        customerName: formData.fullName.trim(),
        items: items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          variant: i.variantLabel || 'Standard',
          qty: i.quantity,
          price: i.price,
        })),
        subtotal: totalPrice,
        total: totalPrice,
        paymentMethod: 'GCash',
        gcashRef: formData.gcashRef.trim(),
        deliveryAddress: fullAddress,
        courier: 'J&T Express',
        trackingNumber: '',
        createdAt: new Date().toISOString(),
      });
      setOrderSuccess({
        orderId: generatedOrderId,
        total: totalPrice,
        address: fullAddress,
      });
      clearCart();
      setIsSubmitting(false);
    }, 1200);
  };

  if (items.length === 0 && !orderSuccess) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#221C1A] flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-sm mx-auto">
          <h2 className="text-xl font-serif font-bold text-[#221C1A]">No items to checkout</h2>
          <p className="text-stone-500 mt-2 text-xs">
            Your shopping bag is currently empty.
          </p>
          <Link
            to="/shop"
            className="mt-6 px-6 py-2.5 bg-[#B86544] text-white text-xs font-semibold rounded-lg hover:bg-[#a05537]"
          >
            Explore Collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#221C1A] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-serif font-bold text-[#221C1A] mb-2">
          Checkout
        </h1>
        <p className="text-xs text-stone-500 mb-8">
          Complete delivery information and submit GCash payment details.
        </p>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Step 1: Delivery Details */}
            <div className="bg-white rounded-2xl border border-[#EBE5DF] p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-stone-100">
                <span className="w-6 h-6 rounded-full bg-[#B86544] text-white flex items-center justify-center font-bold text-xs">
                  1
                </span>
                <h2 className="text-base font-bold text-[#221C1A]">Delivery Information</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544] ${
                      errors.fullName ? 'border-red-500 bg-red-50' : 'border-[#EBE5DF]'
                    }`}
                    placeholder="Recipient Name"
                  />
                  {errors.fullName && <p className="text-red-600 text-[11px] mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544] ${
                      errors.phone ? 'border-red-500 bg-red-50' : 'border-[#EBE5DF]'
                    }`}
                    placeholder="0917-XXX-XXXX"
                  />
                  {errors.phone && <p className="text-red-600 text-[11px] mt-1">{errors.phone}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544] ${
                      errors.email ? 'border-red-500 bg-red-50' : 'border-[#EBE5DF]'
                    }`}
                    placeholder="your@email.com"
                  />
                  {errors.email && <p className="text-red-600 text-[11px] mt-1">{errors.email}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    Delivery Address *
                  </label>
                  <textarea
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544] ${
                      errors.address ? 'border-red-500 bg-red-50' : 'border-[#EBE5DF]'
                    }`}
                    placeholder="Street, Building, Unit Number"
                  />
                  {errors.address && <p className="text-red-600 text-[11px] mt-1">{errors.address}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    Province *
                  </label>
                  <select
                    value={formData.province}
                    onChange={(e) => {
                      const province = e.target.value;
                      setFormData({
                        ...formData,
                        province,
                        city: '',
                        barangay: '',
                      });
                    }}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[#B86544] ${
                      errors.province ? 'border-red-500 bg-red-50' : 'border-[#EBE5DF]'
                    }`}
                  >
                    <option value="">Select Province</option>
                    {Object.keys(PH_LOCATIONS).map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                  {errors.province && <p className="text-red-600 text-[11px] mt-1">{errors.province}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    City / Municipality *
                  </label>
                  <select
                    value={formData.city}
                    disabled={!formData.province}
                    onChange={(e) => {
                      const city = e.target.value;
                      setFormData({
                        ...formData,
                        city,
                        barangay: '',
                      });
                    }}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[#B86544] disabled:bg-stone-100 disabled:text-stone-400 ${
                      errors.city ? 'border-red-500 bg-red-50' : 'border-[#EBE5DF]'
                    }`}
                  >
                    <option value="">Select City / Municipality</option>
                    {formData.province &&
                      Object.keys(PH_LOCATIONS[formData.province] || {}).map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                  </select>
                  {errors.city && <p className="text-red-600 text-[11px] mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    Barangay *
                  </label>
                  <select
                    value={formData.barangay}
                    disabled={!formData.city}
                    onChange={(e) => setFormData({ ...formData, barangay: e.target.value })}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs bg-white focus:outline-none focus:ring-1 focus:ring-[#B86544] disabled:bg-stone-100 disabled:text-stone-400 ${
                      errors.barangay ? 'border-red-500 bg-red-50' : 'border-[#EBE5DF]'
                    }`}
                  >
                    <option value="">Select Barangay</option>
                    {formData.province &&
                      formData.city &&
                      (PH_LOCATIONS[formData.province]?.[formData.city] || []).map((brgy) => (
                        <option key={brgy} value={brgy}>
                          {brgy}
                        </option>
                      ))}
                  </select>
                  {errors.barangay && <p className="text-red-600 text-[11px] mt-1">{errors.barangay}</p>}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={formData.postalCode}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        postalCode: e.target.value.replace(/\D/g, '').slice(0, 4),
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544]"
                    placeholder="1000"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: GCash Payment */}
            <div className="bg-white rounded-2xl border border-[#EBE5DF] p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-stone-100">
                <span className="w-6 h-6 rounded-full bg-[#B86544] text-white flex items-center justify-center font-bold text-xs">
                  2
                </span>
                <div className="flex-1 flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#221C1A]">GCash Payment Details</h2>
                  <span className="text-[11px] bg-blue-50 text-blue-700 font-semibold px-2.5 py-0.5 rounded-full">
                    📱 GCash Verified
                  </span>
                </div>
              </div>

              {/* GCash Box */}
              <div className="bg-[#FAF7F2] border border-[#EBE5DF] rounded-xl p-5 mb-6">
                <div className="flex flex-col sm:flex-row items-center gap-5">
                  <div className="w-28 h-28 bg-white border border-[#C88A75] rounded-xl flex flex-col items-center justify-center p-2 text-center shadow-xs">
                    <JacohTulipIcon size={24} />
                    <span className="text-[10px] font-bold text-[#221C1A] mt-1">JACOH CORP</span>
                    <span className="text-[9px] text-[#B86544] font-mono mt-0.5">GCash QR</span>
                  </div>

                  <div className="flex-1 text-center sm:text-left text-xs text-stone-600 space-y-1">
                    <p className="font-bold text-[#221C1A]">Send payment to:</p>
                    <p className="font-mono text-sm font-bold text-[#B86544]">0917-889-5226 (JACOH CORP)</p>
                    <p>Amount Due: <strong className="text-[#221C1A]">₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</strong></p>
                    <p className="text-[11px] text-stone-400">Copy the 13-digit Reference Number and paste it below.</p>
                  </div>
                </div>
              </div>

              {/* Reference Number input */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    GCash Reference Number (13 Digits) *
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={formData.gcashRef}
                    onChange={(e) => setFormData({ ...formData, gcashRef: e.target.value })}
                    placeholder="e.g. 1002 9845 1209 1"
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono tracking-wider focus:outline-none focus:ring-1 focus:ring-[#B86544] ${
                      errors.gcashRef ? 'border-red-500 bg-red-50' : 'border-[#EBE5DF]'
                    }`}
                  />
                  {errors.gcashRef && (
                    <p className="text-red-600 text-[11px] mt-1">{errors.gcashRef}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                    Upload Screenshot (Optional)
                  </label>
                  <div className="border border-[#EBE5DF] rounded-xl p-3 bg-stone-50/50 flex items-center justify-between">
                    <span className="text-xs text-stone-500 truncate max-w-xs">
                      {receiptFile ? receiptFile.name : 'No file chosen (optional)'}
                    </span>
                    <label className="cursor-pointer px-3 py-1 bg-white border border-stone-300 rounded-lg text-xs font-medium text-stone-700 hover:bg-stone-100">
                      Browse
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setReceiptFile(e.target.files[0]);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-[#EBE5DF] p-6 sticky top-28 shadow-sm">
              <h2 className="text-base font-bold text-[#221C1A] pb-3 border-b border-stone-100">
                Order Review ({totalItems})
              </h2>

              <div className="mt-4 max-h-60 overflow-y-auto space-y-3 pr-1 divide-y divide-stone-100">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.variantId || 'base'}`} className="pt-2 flex items-center gap-3">
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="w-10 h-10 rounded-md object-contain border border-stone-100 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#221C1A] truncate">{item.productName}</p>
                      {item.variantLabel && (
                        <p className="text-[10px] text-[#B86544]">{item.variantLabel}</p>
                      )}
                      <p className="text-[10px] text-stone-400">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-xs font-bold text-[#221C1A]">
                      ₱{(item.price * item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-[#EBE5DF] space-y-2 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#221C1A]">
                    ₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-emerald-700 font-semibold">FREE</span>
                </div>
                <div className="border-t border-stone-100 pt-3 flex justify-between items-baseline">
                  <span className="font-bold text-sm text-[#221C1A]">Total Due</span>
                  <span className="text-xl font-extrabold text-[#221C1A]">
                    ₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 w-full py-3.5 bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? 'Confirming Payment...' : 'Place Order via GCash'}
              </button>
            </div>
          </div>
        </form>
      </main>

      {/* Success Modal */}
      {orderSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center shadow-xl border border-stone-200">
            <JacohTulipIcon size={40} className="mx-auto mb-3" />
            <h3 className="text-2xl font-serif font-bold text-[#221C1A]">
              Order Confirmed
            </h3>
            <p className="text-stone-500 text-xs mt-2">
              Thank you for choosing Strand &amp; Co. by JACOH.
            </p>

            <div className="mt-6 bg-[#FAF7F2] p-4 rounded-xl text-left border border-[#EBE5DF] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Order ID:</span>
                <span className="font-mono font-bold text-[#B86544]">{orderSuccess.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Total:</span>
                <span className="font-bold">₱{orderSuccess.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Payment:</span>
                <span className="font-semibold text-blue-600">GCash Verified</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/')}
              className="mt-6 w-full py-3 bg-[#B86544] hover:bg-[#a05537] text-white text-xs font-bold rounded-xl"
            >
              Back to Collection
            </button>
          </div>
        </div>
      )}

      <footer className="mt-auto bg-[#1F1816] text-[#E8DFD8] border-t border-stone-800 py-8 px-4 text-center text-xs text-stone-400">
        <p>© 2026 Strand &amp; Co., a JACOH Corp company. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Checkout;
