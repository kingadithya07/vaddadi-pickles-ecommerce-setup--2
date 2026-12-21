import { ShoppingCart, Star, Plus, Minus, Heart, Share2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Product } from '@/types';
import { useStore } from '@/store';
import { ReviewModal } from '@/components/modals/ReviewModal';
import { ComboDetailsModal } from '@/components/modals/ComboDetailsModal';
import { ProductShareModal } from '@/components/modals/ProductShareModal';
import { ProductDetailsModal } from '@/components/modals/ProductDetailsModal';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const addToCart = useStore((state) => state.addToCart);
  const removeFromCart = useStore((state) => state.removeFromCart);
  const cart = useStore((state) => state.cart);
  const wishlist = useStore((state) => state.wishlist) || [];
  const toggleWishlist = useStore((state) => state.toggleWishlist);

  const [selectedWeight, setSelectedWeight] = useState<string>(
    product.variants?.length ? product.variants[0].weight : ''
  );
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isComboModalOpen, setIsComboModalOpen] = useState(false);
  const [isProductDetailsOpen, setIsProductDetailsOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [noGarlic, setNoGarlic] = useState(false);

  const isCombo = product.category === 'Combo';

  const variantInCart = cart.find((item) => String(item.product.id) === String(product.id));
  const activeWeight =
    selectedWeight || (variantInCart ? variantInCart.variant.weight : product.variants?.[0]?.weight || '');
  const effectiveNoGarlic = variantInCart ? Boolean(variantInCart.noGarlic) : noGarlic;

  const selectedVariant = product.variants?.find((v) => v.weight === activeWeight) || product.variants?.[0];
  const isWishlisted = wishlist.includes(product.id);

  const cartItem = cart.find(
    (item) =>
      String(item.product.id) === String(product.id) &&
      item.variant.weight === activeWeight &&
      Boolean(item.noGarlic) === Boolean(effectiveNoGarlic)
  );

  const handleOpenDetails = () => {
    if (isCombo) {
      setIsComboModalOpen(true);
    } else {
      setIsProductDetailsOpen(true);
    }
  };

  const handleIncrement = () => {
    if (selectedVariant) {
      addToCart(product, selectedVariant, 1, effectiveNoGarlic);
    }
  };

  const handleDecrement = () => {
    if (cartItem && selectedVariant) {
      if (cartItem.quantity <= 1) {
        removeFromCart(product.id, selectedVariant.weight, effectiveNoGarlic);
      } else {
        addToCart(product, selectedVariant, -1, effectiveNoGarlic);
      }
    }
  };

  const totalStock = (product.variants || []).reduce((sum, variant) => sum + variant.stock, 0);
  const isOutOfStock = !product.inStock || totalStock <= 0;
  const discountPct =
    selectedVariant && selectedVariant.mrp > selectedVariant.price
      ? Math.round(((selectedVariant.mrp - selectedVariant.price) / selectedVariant.mrp) * 100)
      : 0;

  return (
    <>
      <div
        id={`product-${product.id}`}
        className={`group flex flex-col h-full bg-white rounded-2xl border border-stone-200/80 shadow-sm overflow-hidden transition-all duration-300 ${
          isOutOfStock ? 'opacity-80' : 'hover:shadow-lg hover:border-stone-300 hover:-translate-y-0.5'
        }`}
      >
        {/* Clean Square Image Container (max 2 overlays) */}
        <div
          className="relative aspect-square w-full bg-[#F2EBE0] flex items-center justify-center overflow-hidden cursor-pointer"
          onClick={handleOpenDetails}
        >
          {product.image.startsWith('http') || product.image.startsWith('/') ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className={`w-full h-full object-cover transition-transform duration-500 ${
                isOutOfStock ? 'opacity-50 grayscale' : 'group-hover:scale-105'
              }`}
            />
          ) : (
            <span
              className={`text-6xl sm:text-7xl transition-transform duration-300 ${
                isOutOfStock ? 'opacity-50 grayscale' : 'group-hover:scale-110'
              }`}
            >
              {product.image}
            </span>
          )}

          {/* Top-left single badge */}
          {isOutOfStock ? (
            <span className="absolute top-2.5 left-2.5 bg-red-700/95 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm">
              Sold Out
            </span>
          ) : product.bestSeller ? (
            <span className="absolute top-2.5 left-2.5 bg-amber-400 text-[#1B4332] text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wide shadow-sm">
              Bestseller
            </span>
          ) : isCombo ? (
            <span className="absolute top-2.5 left-2.5 bg-[#1B4332] text-amber-200 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wide shadow-sm">
              Value Pack
            </span>
          ) : null}

          {/* Top-right single wishlist button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-sm hover:bg-white transition-colors"
            title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            aria-label="Wishlist"
          >
            <Heart
              size={15}
              className={isWishlisted ? 'fill-red-600 text-red-600' : 'text-stone-500 hover:text-red-500'}
            />
          </button>
        </div>

        {/* Card Content */}
        <div className="p-3 sm:p-4 flex flex-col flex-1">
          {/* Category + Inline Rating + Subtle Share */}
          <div className="flex items-center justify-between gap-1 mb-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (!user) {
                  toast.error('Please login to review');
                  navigate('/login');
                } else {
                  setIsReviewModalOpen(true);
                }
              }}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-600 hover:text-[#1B4332] transition-colors"
              title="Rate or review product"
            >
              <Star size={12} className="text-amber-500 fill-amber-500" />
              <span>{product.rating > 0 ? product.rating.toFixed(1) : '5.0'}</span>
              {product.reviews > 0 && <span className="text-stone-400">({product.reviews})</span>}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsShareModalOpen(true);
              }}
              className="p-1 -mr-1 rounded-full text-stone-400 hover:text-[#1B4332] hover:bg-stone-100 transition-colors"
              title={isCombo ? 'Share Combo' : 'Share Product'}
              aria-label="Share"
            >
              <Share2 size={13} />
            </button>
          </div>

          {/* Product Title */}
          <h3
            onClick={handleOpenDetails}
            className="text-sm sm:text-base font-bold text-stone-900 leading-snug line-clamp-2 hover:text-[#1B4332] cursor-pointer transition-colors mb-2"
          >
            {product.name}
          </h3>

          {/* Weight Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar mb-2.5">
            {(product.variants || []).map((variant) => {
              const isVariantOutOfStock = variant.stock <= 0;
              const isSelected = activeWeight === variant.weight;

              return (
                <button
                  key={variant.weight}
                  type="button"
                  onClick={() => !isVariantOutOfStock && setSelectedWeight(variant.weight)}
                  disabled={isVariantOutOfStock}
                  className={`flex-shrink-0 px-2 py-1 text-[10px] sm:text-[11px] font-semibold rounded-lg border transition-colors ${
                    isVariantOutOfStock
                      ? 'border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed line-through'
                      : isSelected
                      ? 'border-[#1B4332] bg-[#1B4332] text-amber-50'
                      : 'border-stone-200 bg-[#FAF6F0] text-stone-700 hover:border-[#1B4332]/50'
                  }`}
                >
                  {variant.weight}
                </button>
              );
            })}
          </div>

          {/* Optional No Garlic compact pill */}
          {product.hasNoGarlicOption && (
            <label
              htmlFor={`no-garlic-${product.id}`}
              className={`mb-2.5 inline-flex items-center gap-1.5 self-start px-2 py-1 rounded-full text-[10px] sm:text-[11px] font-semibold cursor-pointer select-none border transition-colors ${
                effectiveNoGarlic
                  ? 'bg-emerald-50 border-emerald-400 text-[#1B4332]'
                  : 'bg-stone-50 border-stone-200 text-stone-600 hover:border-stone-300'
              }`}
            >
              <input
                type="checkbox"
                id={`no-garlic-${product.id}`}
                checked={effectiveNoGarlic}
                onChange={(e) => setNoGarlic(e.target.checked)}
                className="w-3 h-3 accent-[#1B4332] rounded cursor-pointer"
              />
              <span>No Garlic</span>
            </label>
          )}

          {/* Price + CTA aligned to bottom */}
          <div className="mt-auto pt-1 space-y-2.5">
            {selectedVariant && (
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-lg sm:text-xl font-extrabold text-[#1B4332]">
                  ₹{selectedVariant.price}
                </span>
                {selectedVariant.mrp > selectedVariant.price && (
                  <>
                    <span className="text-xs text-stone-400 line-through">₹{selectedVariant.mrp}</span>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                      {discountPct}% OFF
                    </span>
                  </>
                )}
              </div>
            )}

            {isOutOfStock ? (
              <button
                disabled
                className="w-full bg-stone-200 text-stone-500 py-2 sm:py-2.5 rounded-xl font-bold cursor-not-allowed text-xs sm:text-sm uppercase tracking-wide"
              >
                Out of Stock
              </button>
            ) : cartItem && selectedVariant ? (
              <div className="flex items-center bg-[#1B4332] rounded-xl overflow-hidden h-9 sm:h-10 shadow-sm">
                <button
                  type="button"
                  onClick={handleDecrement}
                  className="flex-1 h-full text-amber-50 hover:bg-[#2D6A4F] transition-colors flex items-center justify-center"
                  title={cartItem.quantity <= 1 ? 'Remove from cart' : 'Decrease quantity'}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} strokeWidth={2.5} />
                </button>
                <span className="px-3 text-white font-bold text-sm">{cartItem.quantity}</span>
                <button
                  type="button"
                  onClick={handleIncrement}
                  disabled={cartItem.quantity >= selectedVariant.stock}
                  className={`flex-1 h-full text-amber-50 transition-colors flex items-center justify-center ${
                    cartItem.quantity >= selectedVariant.stock
                      ? 'opacity-40 cursor-not-allowed'
                      : 'hover:bg-[#2D6A4F]'
                  }`}
                  title={cartItem.quantity >= selectedVariant.stock ? 'Max stock reached' : 'Increase quantity'}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} strokeWidth={2.5} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleIncrement}
                className="w-full bg-[#1B4332] hover:bg-[#2D6A4F] text-amber-50 py-2 sm:py-2.5 rounded-xl font-bold transition-colors flex items-center justify-center gap-1.5 text-xs sm:text-sm shadow-sm active:scale-[0.98]"
              >
                <ShoppingCart size={15} />
                <span>Add to Cart</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <ReviewModal
        product={product}
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
      />
      {isCombo ? (
        <ComboDetailsModal
          product={product}
          isOpen={isComboModalOpen}
          onClose={() => setIsComboModalOpen(false)}
        />
      ) : (
        <ProductDetailsModal
          product={product}
          isOpen={isProductDetailsOpen}
          onClose={() => setIsProductDetailsOpen(false)}
          initialWeight={activeWeight}
          initialNoGarlic={effectiveNoGarlic}
        />
      )}
      <ProductShareModal
        product={product}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />
    </>
  );
}
