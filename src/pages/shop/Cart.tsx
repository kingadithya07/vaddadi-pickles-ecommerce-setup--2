import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Trash2, 
  Plus, 
  Minus, 
  Tag, 
  ShoppingBag, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  ChevronRight, 
  ShieldCheck, 
  Truck
} from 'lucide-react';
import { useStore } from '@/store';
import { useCartTotals } from '@/hooks';
import { CouponSelectionModal } from '@/components';

export function Cart() {
  const {
    cart,
    products,
    user,
    coupons,
    appliedCoupon,
    appliedReferralCode,
    addToCart,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    removeReferralCode,
  } = useStore();
  const {
    subtotal,
    discount,
    couponDiscount,
    referralDiscount,
    total,
    shipping,
  } = useCartTotals();
  const [couponCode, setCouponCode] = useState('');
  const [couponMessage, setCouponMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const navigate = useNavigate();

  const activeCoupons = useMemo(() => coupons.filter((c) => c.active), [coupons]);
  const eligibleCoupons = useMemo(() => activeCoupons.filter((c) => subtotal >= c.minOrder), [activeCoupons, subtotal]);

  const upsellItems = useMemo(() => {
    const cartIds = new Set(cart.map((c) => String(c.product.id)));
    return products
      .filter((p) => {
        const stock = (p.variants || []).reduce((sum, v) => sum + v.stock, 0);
        return p.inStock && stock > 0 && !cartIds.has(String(p.id)) && p.variants?.length > 0;
      })
      .sort((a, b) => {
        const aPair = ['fryums', 'powders'].includes(a.category.toLowerCase()) ? 0 : 1;
        const bPair = ['fryums', 'powders'].includes(b.category.toLowerCase()) ? 0 : 1;
        if (aPair !== bPair) return aPair - bPair;
        return (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0);
      })
      .slice(0, 4);
  }, [products, cart]);

  const [storedRefCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const urlRef = new URLSearchParams(window.location.search).get('ref');
    if (urlRef) localStorage.setItem('affiliate_ref', urlRef);
    return urlRef || localStorage.getItem('affiliate_ref');
  });

  const handleApplyCoupon = async (codeToApply = couponCode) => {
    const result = await applyCoupon(codeToApply);
    setCouponMessage({ type: result.success ? 'success' : 'error', text: result.message });
    if (result.success) setCouponCode('');
    return result;
  };

  const handleCheckout = () => {
    if (!user) {
      navigate('/login', { state: { redirect: '/checkout' } });
    } else {
      navigate('/checkout');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-24 h-24 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-4 shadow-sm border border-amber-200">
          <ShoppingBag size={48} className="text-amber-600" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-800 mb-2">Your cart is empty</h2>
        <p className="text-sm sm:text-base text-gray-600 mb-6 max-w-md">
          Looks like you haven't added any authentic Andhra pickles or powders yet! Explore our products and combos to start shopping.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-8 py-3.5 rounded-full font-bold transition shadow-lg active:scale-95"
        >
          <span>Start Shopping</span>
          <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:pb-12">
      {/* Page Title */}
      <div className="flex items-center justify-between mb-5 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">Shopping Cart</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            {cart.reduce((sum, item) => sum + item.quantity, 0)} items in your cart
          </p>
        </div>
        <Link
          to="/products"
          className="text-xs sm:text-sm font-bold text-green-700 hover:text-green-800 underline flex items-center gap-1"
        >
          <span>Continue Shopping</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-3 sm:space-y-4">
          {cart.map((item) => {
            const itemKey = `${item.product.id}-${item.variant.weight}${item.noGarlic ? '-nogarlic' : ''}`;
            const itemTotalPrice = item.variant.price * item.quantity;
            const itemTotalMrp = item.variant.mrp * item.quantity;
            const hasDiscount = item.variant.mrp > item.variant.price;

            return (
              <div
                key={itemKey}
                className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-3 sm:p-4 transition hover:shadow-md hover:border-gray-300 flex gap-3 sm:gap-4 items-center"
              >
                {/* Product Thumbnail */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-amber-50/50 border border-amber-100 flex-shrink-0 overflow-hidden flex items-center justify-center">
                  {item.product.image.startsWith('http') || item.product.image.startsWith('/') ? (
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl">{item.product.image}</span>
                  )}
                </div>

                {/* Details & Controls */}
                <div className="flex-1 min-w-0 flex flex-col justify-between self-stretch py-0.5">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-gray-900 text-sm sm:text-base leading-snug line-clamp-2">
                        {item.product.name}
                      </h3>
                      <button
                        onClick={() => removeFromCart(item.product.id, item.variant.weight, item.noGarlic)}
                        className="text-gray-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition -mr-1"
                        aria-label="Remove item"
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {/* Weight & Customization Badges */}
                    <div className="flex items-center gap-1.5 flex-wrap mt-1">
                      <span className="text-[11px] font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md">
                        {item.variant.weight}
                      </span>
                      {item.noGarlic && (
                        <span className="text-[11px] font-bold bg-green-100 text-green-800 px-2 py-0.5 rounded-md">
                          No Garlic
                        </span>
                      )}
                      <span className="text-[11px] text-gray-400">
                        (₹{item.variant.price} / unit)
                      </span>
                    </div>
                  </div>

                  {/* Quantity Stepper & Price Row */}
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-100">
                    {/* Stepper with touch-friendly 36px buttons */}
                    <div className="flex items-center bg-gray-100/90 rounded-xl p-0.5 border border-gray-200">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, item.variant.weight, item.quantity - 1, item.noGarlic)}
                        className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="w-8 sm:w-7 text-center font-bold text-xs sm:text-sm text-gray-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product.id, item.variant.weight, item.quantity + 1, item.noGarlic)}
                        className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-white shadow-sm flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition"
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    {/* Total item price */}
                    <div className="text-right">
                      <span className="font-extrabold text-gray-900 text-base sm:text-lg">
                        ₹{itemTotalPrice}
                      </span>
                      {hasDiscount && (
                        <span className="block text-[11px] text-gray-400 line-through">
                          ₹{itemTotalMrp}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary & Coupon Column */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200/90 p-4 sm:p-6 sticky top-24">
            <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 mb-4 pb-3 border-b border-gray-100 flex items-center justify-between">
              <span>Order Summary</span>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Checkout</span>
            </h2>

            {/* Coupon Code Column with "View All" */}
            <div className="mb-5 bg-gradient-to-r from-gray-50 to-amber-50/30 p-3.5 rounded-xl border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs sm:text-sm font-bold text-gray-800 flex items-center gap-1.5">
                  <Tag size={15} className="text-green-600" />
                  <span>Have a Coupon Code?</span>
                </label>
                {activeCoupons.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowCouponModal(true)}
                    className="text-xs font-black text-green-700 hover:text-green-800 underline flex items-center gap-0.5 transition"
                  >
                    <span>View All ({activeCoupons.length})</span>
                    <ChevronRight size={13} />
                  </button>
                )}
              </div>

              {/* If customer came through referral link, show partner claim banner */}
              {storedRefCode && !appliedReferralCode && (
                <div className="mb-3 p-3 rounded-xl bg-green-50 border border-green-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🤝</span>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black text-green-950">
                          Partner Code: <span className="font-mono bg-green-200 text-green-950 px-1.5 py-0.5 rounded font-black">{storedRefCode.toUpperCase()}</span>
                        </span>
                      </div>
                      <p className="text-[11px] text-green-800 mt-0.5">
                        Referral partner linked! You can also apply normal coupons as usual.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleApplyCoupon(storedRefCode)}
                    className="shrink-0 px-3.5 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white font-extrabold text-xs transition shadow-sm self-start sm:self-auto flex items-center gap-1 active:scale-95"
                  >
                    <span>Apply Partner Code</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              )}

              {/* Applied Referral Partner Badge */}
              {appliedReferralCode && (
                <div className="mb-3 p-3 bg-green-50/80 border border-green-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🤝</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-green-950 text-xs sm:text-sm">
                          {appliedReferralCode}
                        </span>
                        <span className="text-[10px] bg-green-200 text-green-900 font-bold px-1.5 py-0.5 rounded-full uppercase">
                          Partner Linked
                        </span>
                      </div>
                      <p className="text-[11px] text-green-800 font-medium">
                        Partner code applied. You can also apply a coupon code!
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeReferralCode}
                    className="text-xs font-bold text-red-600 hover:text-red-800 bg-white hover:bg-red-50 border border-red-200 px-2.5 py-1 rounded-lg transition"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Normal Coupon Section - Stacks with Referral Code! */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-xl">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-green-600 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-green-900 text-xs sm:text-sm">
                          {appliedCoupon.code}
                        </span>
                        <span className="text-[10px] bg-green-200 text-green-900 font-black px-1.5 py-0.5 rounded">
                          Coupon Applied
                        </span>
                      </div>
                      <p className="text-[11px] text-green-700 font-medium">
                        Saving {appliedCoupon.type === 'fixed' ? `₹${appliedCoupon.discount}` : `${appliedCoupon.discount}%`} on this order!
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-xs font-bold text-red-600 hover:text-red-800 bg-white hover:bg-red-50 border border-red-200 px-2.5 py-1 rounded-lg transition"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        placeholder="Enter coupon or referral code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="w-full uppercase font-mono px-3.5 py-2.5 text-xs sm:text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none bg-white transition"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon()}
                      className="px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white font-bold text-xs sm:text-sm transition shadow-sm active:scale-95"
                    >
                      Apply
                    </button>
                  </div>

                  {activeCoupons.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowCouponModal(true)}
                      className="w-full text-left text-[11px] text-green-700 hover:text-green-800 bg-white p-2 rounded-lg border border-dashed border-green-300 flex items-center justify-between font-semibold transition hover:bg-green-50/50"
                    >
                      <span className="flex items-center gap-1.5">
                        <Sparkles size={12} className="text-amber-500" />
                        <span>{eligibleCoupons.length} coupon{eligibleCoupons.length !== 1 ? 's' : ''} eligible right now</span>
                      </span>
                      <span className="underline font-bold flex items-center">
                        Select Coupon <ChevronRight size={12} />
                      </span>
                    </button>
                  )}
                </div>
              )}

              {couponMessage && (
                <p className={`text-xs mt-2 font-medium ${couponMessage.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                  {couponMessage.text}
                </p>
              )}
            </div>

            {/* Financial Breakdown */}
            <div className="space-y-2.5 border-t border-gray-100 pt-3 text-xs sm:text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Items Subtotal</span>
                <span className="font-semibold text-gray-900">₹{subtotal.toFixed(2)}</span>
              </div>

              {couponDiscount > 0 && (
                <div className="flex justify-between text-green-700 font-medium">
                  <span className="flex items-center gap-1">
                    <Tag size={13} />
                    <span>Coupon Discount ({appliedCoupon?.code})</span>
                  </span>
                  <span className="font-bold">-₹{couponDiscount.toFixed(2)}</span>
                </div>
              )}

              {referralDiscount > 0 && (
                <div className="flex justify-between text-amber-800 font-medium">
                  <span className="flex items-center gap-1">
                    <span>🤝</span>
                    <span>Referral Discount ({appliedReferralCode} - 0.5%)</span>
                  </span>
                  <span className="font-bold">-₹{referralDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-gray-600">
                <span className="flex items-center gap-1">
                  <Truck size={14} className="text-gray-400" />
                  <span>Delivery Charges</span>
                </span>
                <span>
                  {shipping === 0 ? (
                    <span className="text-green-700 font-bold bg-green-100 px-2 py-0.5 rounded-full text-xs">
                      FREE
                    </span>
                  ) : (
                    <span className="font-semibold text-gray-900">₹{shipping}</span>
                  )}
                </span>
              </div>

              {/* Visual Free Delivery Progress Bar (₹1000 Vizag / ₹1500 India) */}
              <div className="p-3 rounded-xl bg-[#FAF6F0] border border-stone-200/90 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  {subtotal < 1000 ? (
                    <span className="text-stone-700">
                      Add <span className="text-[#1B4332]">₹{(1000 - subtotal).toFixed(0)}</span> for FREE Vizag delivery
                    </span>
                  ) : subtotal < 1500 ? (
                    <span className="text-[#1B4332]">
                      Vizag FREE unlocked! +₹{(1500 - subtotal).toFixed(0)} for India
                    </span>
                  ) : (
                    <span className="text-[#1B4332]">
                      🎉 FREE delivery unlocked all over India!
                    </span>
                  )}
                  <span className="text-stone-400 font-mono">{Math.min(100, Math.round((subtotal / 1500) * 100))}%</span>
                </div>
                <div className="relative h-2 bg-stone-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      subtotal >= 1500 ? 'bg-[#1B4332]' : subtotal >= 1000 ? 'bg-amber-500' : 'bg-amber-400'
                    }`}
                    style={{ width: `${Math.min(100, (subtotal / 1500) * 100)}%` }}
                  />
                  {/* Vizag ₹1000 milestone marker (66.7%) */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white/90"
                    style={{ left: '66.67%' }}
                    title="₹1000 Vizag Free Delivery"
                  />
                </div>
                <div className="flex justify-between text-[10px] font-semibold text-stone-500">
                  <span>₹0</span>
                  <span className={subtotal >= 1000 ? 'text-[#1B4332] font-bold' : ''}>₹1000 Vizag</span>
                  <span className={subtotal >= 1500 ? 'text-[#1B4332] font-bold' : ''}>₹1500 India</span>
                </div>
              </div>

              {/* Total Row */}
              <div className="flex justify-between items-baseline text-gray-900 border-t border-gray-200 pt-3">
                <div>
                  <span className="text-base sm:text-lg font-black">Total Amount</span>
                  <span className="block text-[10px] text-gray-400">Inclusive of all taxes</span>
                </div>
                <div className="text-right">
                  <span className="text-xl sm:text-2xl font-black text-gray-900">
                    ₹{total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop Checkout Button */}
            <button
              onClick={handleCheckout}
              className="hidden md:flex w-full mt-6 py-3.5 px-6 rounded-xl bg-green-600 hover:bg-green-700 text-white font-extrabold text-base items-center justify-center gap-2 shadow-lg transition transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={18} />
            </button>

            {/* Guarantee trust note */}
            <div className="mt-4 pt-3 border-t border-gray-100 text-center text-[11px] text-gray-500 flex items-center justify-center gap-1.5">
              <ShieldCheck size={14} className="text-green-600" />
              <span>100% Authentic Homemade Andhra Pickles</span>
            </div>
          </div>
        </div>
      </div>

      {/* Pair With Your Pickle Upsell Row */}
      {upsellItems.length > 0 && (
        <section className="mt-10 sm:mt-12 pt-8 border-t border-stone-200/80">
          <div className="flex items-end justify-between mb-4 gap-2">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1B4332]">
                Pair With Your Pickle
              </h2>
              <p className="text-xs sm:text-sm text-stone-500">
                Complete your meal with crispy fryums &amp; aromatic podis
              </p>
            </div>
            <Link to="/products" className="text-xs sm:text-sm font-bold text-[#1B4332] hover:text-amber-700 underline shrink-0">
              See all
            </Link>
          </div>
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {upsellItems.map((item) => {
              const firstVariant = item.variants.find((v) => v.stock > 0) || item.variants[0];
              if (!firstVariant) return null;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-3 flex gap-3 items-center hover:shadow-md transition"
                >
                  <div className="w-16 h-16 rounded-xl bg-[#F2EBE0] overflow-hidden shrink-0 flex items-center justify-center">
                    {item.image.startsWith('http') || item.image.startsWith('/') ? (
                      <img src={item.image} alt={item.name} loading="lazy" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl">{item.image}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm font-bold text-stone-900 line-clamp-1">
                      {item.name}
                    </h3>
                    <p className="text-[11px] text-stone-500">{firstVariant.weight}</p>
                    <div className="flex items-center justify-between gap-2 mt-1.5">
                      <span className="text-sm font-extrabold text-[#1B4332]">₹{firstVariant.price}</span>
                      <button
                        type="button"
                        onClick={() => addToCart(item, firstVariant, 1, false)}
                        className="px-2.5 py-1 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-amber-50 text-[11px] font-bold transition active:scale-95"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Mobile Sticky Floating Bottom Checkout Bar (Optimized for Small Screens) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 px-3 sm:px-4 pt-3 safe-pb-bar shadow-[0_-4px_25px_rgba(0,0,0,0.12)] flex items-center justify-between gap-2.5 sm:gap-3">
        <div>
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block font-medium">
            Total Payable
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-black text-gray-900">
              ₹{total.toFixed(2)}
            </span>
            {discount > 0 && (
              <span className="text-[10px] text-green-700 font-bold bg-green-50 px-1.5 py-0.5 rounded">
                Saved ₹{discount.toFixed(0)}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={handleCheckout}
          className="flex-1 max-w-[210px] py-3 px-3 sm:px-4 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-amber-50 font-black text-xs sm:text-sm shadow-md transition active:scale-95 flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          <span>Proceed to Checkout</span>
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Coupon Selection Modal (Mobile & Desktop) */}
      <CouponSelectionModal
        isOpen={showCouponModal}
        onClose={() => setShowCouponModal(false)}
        subtotal={subtotal}
        appliedCoupon={appliedCoupon}
        coupons={coupons}
        onApplyCoupon={handleApplyCoupon}
        onRemoveCoupon={removeCoupon}
        referralCode={storedRefCode || undefined}
        appliedReferralCode={appliedReferralCode}
        onRemoveReferralCode={removeReferralCode}
      />
    </div>
  );
}
