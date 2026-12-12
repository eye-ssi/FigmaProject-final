import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { ProductVariant } from '@/lib/mockData';
import { getProducts } from '@/lib/productService';
import { useCart } from '@/context/CartContext';
import { JacohLogo } from '@/components/JacohLogo';

export function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, items: cartItems } = useCart();
  const [stockTick, setStockTick] = useState(0);

  useEffect(() => {
    const refresh = () => setStockTick((t) => t + 1);
    const interval = setInterval(refresh, 5000);
    window.addEventListener('storage', refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const product = useMemo(() => {
    return getProducts().find((p) => p.id === id && p.status !== 'Inactive');
  }, [id, stockTick]);

  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(() => {
    return product && product.variants.length > 0 ? product.variants[0].id : undefined;
  });

  const selectedVariant = useMemo(() => {
    if (!product || product.variants.length === 0) return undefined;
    return product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  }, [product, selectedVariantId]);

  const setSelectedVariant = (v: ProductVariant) => {
    setSelectedVariantId(v.id);
  };

  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [ingExpanded, setIngExpanded] = useState(false);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#221C1A] flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-2xl font-serif font-bold text-[#221C1A]">Product Not Found</h1>
          <p className="text-stone-500 mt-2 text-sm max-w-sm">
            We couldn't find this item in the Strand &amp; Co. catalog.
          </p>
          <Link
            to="/shop"
            className="mt-6 px-6 py-2.5 bg-[#B86544] text-white text-xs font-semibold rounded-lg hover:bg-[#a05537] transition-colors"
          >
            ← Return to Collection
          </Link>
        </div>
      </div>
    );
  }

  const currentPrice = selectedVariant ? selectedVariant.price : product.price;
  const currentStock = selectedVariant ? selectedVariant.stock : product.stock;

  const handleAddToCart = () => {
    if (currentStock <= 0) return;
    addToCart(product, selectedVariant, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (currentStock <= 0) return;
    addToCart(product, selectedVariant, quantity);
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#221C1A] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb Navigation */}
        <nav className="mb-8 flex items-center space-x-2 text-xs text-stone-500">
          <Link to="/" className="hover:text-[#B86544]">Home</Link>
          <span>/</span>
          <Link to={`/shop?cat=${product.category}`} className="hover:text-[#B86544]">{product.category}</Link>
          <span>/</span>
          <span className="text-[#221C1A] font-medium truncate max-w-xs">{product.name}</span>
        </nav>

        <div className="bg-white rounded-2xl border border-[#EBE5DF] p-6 sm:p-10 shadow-sm">
          <div className="mb-3">
            <button
              type="button"
              aria-label="Go back"
              onClick={() => {
                if (window.history.length > 1) {
                  navigate(-1);
                } else {
                  navigate(`/shop?cat=${encodeURIComponent(product.category)}`);
                }
              }}
              className="inline-flex items-center gap-1 min-w-[40px] min-h-[40px] px-2.5 py-2 -ml-2.5 rounded-full text-xs font-medium text-[#221C1A]/80 hover:text-[#221C1A] hover:bg-[#FAF7F2] focus:outline-none focus:ring-2 focus:ring-[#B86544] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
              <span>Back</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Left: Product Image */}
            <div className="flex flex-col items-center justify-center p-8 bg-white rounded-xl border border-stone-100 aspect-square">
              <img
                src={product.images[0] || '/products/placeholder.svg'}
                alt={product.name}
                className="max-h-96 max-w-full object-contain"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith('/products/placeholder.svg')) {
                    e.currentTarget.src = '/products/placeholder.svg';
                  }
                }}
              />
            </div>

            {/* Right: Product Information */}
            <div className="flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-stone-400 uppercase">
                  {product.category}
                </p>

                <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#221C1A] mt-2">
                  {product.name}
                </h1>

                <p className="text-xs text-stone-400 mt-1 font-mono">
                  SKU: {product.sku} • {product.weight}
                </p>

                {/* Price */}
                <div className="mt-6 flex items-baseline gap-3 pb-6 border-b border-stone-100">
                  <span className="text-3xl font-extrabold text-[#221C1A]">
                    ₱{currentPrice.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  {selectedVariant && (
                    <span className="text-xs px-2.5 py-1 bg-[#FAF7F2] text-[#B86544] border border-[#EBE5DF] rounded-md font-semibold">
                      {selectedVariant.label}
                    </span>
                  )}
                </div>

                {/* Description */}
                <div className="py-6 border-b border-stone-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
                    About this formula
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                    {descExpanded || product.description.length <= 220
                      ? product.description
                      : `${product.description.slice(0, 220).trimEnd()}...`}
                  </p>
                  {product.description.length > 220 && (
                    <button
                      type="button"
                      onClick={() => setDescExpanded((prev) => !prev)}
                      className="mt-1.5 text-xs font-semibold text-[#B86544] hover:underline"
                    >
                      {descExpanded ? 'Show less' : 'Read more'}
                    </button>
                  )}
                  {product.ingredients && (
                    <div className="mt-4">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1">
                        {product.category === 'Tools' ? 'Materials' : 'Ingredients'}
                      </h4>
                      <p className="text-xs text-stone-500 leading-relaxed whitespace-pre-line">
                        {ingExpanded || product.ingredients.length <= 180
                          ? product.ingredients
                          : `${product.ingredients.slice(0, 180).trimEnd()}...`}
                      </p>
                      {product.ingredients.length > 180 && (
                        <button
                          type="button"
                          onClick={() => setIngExpanded((prev) => !prev)}
                          className="mt-1 text-xs font-semibold text-[#B86544] hover:underline"
                        >
                          {ingExpanded ? 'Show less' : 'Read more'}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Variants pills */}
                {product.variants.length > 0 && (
                  <div className="py-6 border-b border-stone-100">
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-3">
                      Select Size / Format
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {product.variants.map((v) => {
                        const isSelected = selectedVariant?.id === v.id;
                        return (
                          <button
                            key={v.id}
                            onClick={() => setSelectedVariant(v)}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                              isSelected
                                ? 'bg-[#221C1A] text-white border-[#221C1A]'
                                : 'bg-[#FAF7F2] text-stone-700 border-[#EBE5DF] hover:border-stone-400'
                            }`}
                          >
                            <span>{v.label}</span>
                            <span className="ml-2 opacity-80">
                              ₱{v.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div className="py-6 flex items-center gap-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Quantity:
                  </span>
                  <div className="inline-flex items-center border border-[#EBE5DF] rounded-lg bg-[#FAF7F2] overflow-hidden">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3 py-1.5 text-stone-600 hover:bg-stone-200 text-sm font-bold"
                    >
                      -
                    </button>
                    <span className="px-3 py-1.5 font-bold text-xs text-[#221C1A] w-10 text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(Math.max(1, currentStock), q + 1))}
                      disabled={currentStock <= 0 || quantity >= currentStock}
                      className="px-3 py-1.5 text-stone-600 hover:bg-stone-200 text-sm font-bold disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  <span className={`text-xs font-semibold ${currentStock > 0 ? 'text-stone-500' : 'text-red-600'}`}>
                    {currentStock > 0 ? `${currentStock} in stock` : 'Out of Stock'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-6 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    const inCart =
                      cartItems.find(
                        (i) => i.productId === product.id && i.variantId === selectedVariant?.id
                      )?.quantity || 0;
                    if (currentStock <= 0 || inCart + quantity > currentStock) return;
                    handleAddToCart();
                  }}
                  disabled={currentStock <= 0}
                  className={`flex-1 py-3.5 px-6 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 border disabled:opacity-40 disabled:cursor-not-allowed ${
                    justAdded
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'border-[#B86544] text-[#B86544] hover:bg-[#FAF2EF]'
                  }`}
                >
                  {currentStock <= 0 ? (
                    <>Out of Stock</>
                  ) : justAdded ? (
                    <>✓ Added to Bag</>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      Add to Bag
                    </>
                  )}
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={currentStock <= 0}
                  className="flex-1 py-3.5 px-6 rounded-xl font-bold text-xs bg-[#B86544] hover:bg-[#a05537] text-white transition-all shadow-sm"
                >
                  Buy
                </button>
              </div>

            </div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto bg-[#1F1816] text-[#E8DFD8] border-t border-stone-800 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-stone-400 gap-4">
          <JacohLogo size={26} textColor="text-white" showSubtitle={false} />
          <p>© 2026 Strand &amp; Co., a JACOH Corp company. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default ProductDetails;
