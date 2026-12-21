import { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Search, Share2, X, SlidersHorizontal } from 'lucide-react';
import { ProductCard, ComboDetailsModal, ProductDetailsModal, CategoryShareModal, CategoryData, CATEGORIES_DATA } from '@/components';
import { useStore } from '@/store';
import { Product } from '@/types';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'rating_desc';

export function Products() {
  const navigate = useNavigate();
  const location = useLocation();
  const { productId: routeProductId } = useParams<{ productId?: string }>();

  const products = useStore((state) => state.products);
  const combos = useStore((state) => state.combos);

  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get('search') || '';
  const initialCategory = queryParams.get('category') || 'all';

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory.toLowerCase());
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sharedModalItem, setSharedModalItem] = useState<Product | null>(null);
  const [autoOpenedId, setAutoOpenedId] = useState<string | null>(null);
  const [sharingCategory, setSharingCategory] = useState<CategoryData | null>(null);

  const categories = ['all', 'pickles', 'fryums', 'powders', 'combo'];

  const rawProductId = queryParams.get('productId') || queryParams.get('product') || routeProductId;
  const urlProductId = rawProductId ? decodeURIComponent(rawProductId).trim() : null;

  useEffect(() => {
    const qp = new URLSearchParams(location.search);
    const urlSearch = qp.get('search');
    const urlCategory = qp.get('category');
    const currentProductId = qp.get('productId') || qp.get('product') || routeProductId;

    if (urlSearch !== null) {
      setSearch(urlSearch);
    }
    if (urlCategory !== null) {
      setCategory(urlCategory.toLowerCase());
    } else if (!currentProductId) {
      setCategory('all');
    }
    if (!currentProductId) {
      window.scrollTo(0, 0);
    }
  }, [location.search, routeProductId]);

  const calculateComboWeight = (comboProducts: { variantWeight: string }[]) => {
    const totalGrams = comboProducts.reduce((sum, p) => {
      const weight = p.variantWeight.toLowerCase();
      if (weight.includes('kg')) {
        return sum + parseFloat(weight) * 1000;
      }
      return sum + parseFloat(weight);
    }, 0);

    return totalGrams >= 1000
      ? `${totalGrams / 1000}kg`
      : `${totalGrams}g`;
  };

  const comboProducts = useMemo(
    () =>
      (combos || []).map((combo) => ({
        id: combo.id,
        name: combo.name,
        description: combo.description,
        image: combo.image,
        category: 'Combo',
        variants: [
          {
            weight: `Pack (${calculateComboWeight(combo.products)})`,
            price: combo.comboPrice,
            mrp: combo.originalPrice,
            stock: combo.stock,
          },
        ],
        inStock: combo.stock > 0,
        rating: 5,
        reviews: 0,
        bestSeller: false,
      })),
    [combos]
  );

  const allItems: Product[] = useMemo(() => [...products, ...comboProducts], [products, comboProducts]);

  useEffect(() => {
    if (urlProductId && allItems.length > 0) {
      const target = allItems.find(
        (p) => p.id === urlProductId || p.id.toLowerCase() === urlProductId.toLowerCase()
      );

      if (target) {
        if (target.category === 'Combo') {
          setCategory('combo');
        } else if (category !== 'all' && category !== target.category.toLowerCase()) {
          setCategory('all');
        }

        if (autoOpenedId !== target.id) {
          setSharedModalItem(target);
          setAutoOpenedId(target.id);
        }

        const timer = setTimeout(() => {
          const el = document.getElementById(`product-${target.id}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.classList.add('ring-4', 'ring-amber-400', 'ring-offset-2', 'transition-all', 'duration-500');
            setTimeout(() => {
              el.classList.remove('ring-4', 'ring-amber-400', 'ring-offset-2');
            }, 3500);
          }
        }, 300);

        return () => clearTimeout(timer);
      }
    }
  }, [urlProductId, allItems, autoOpenedId, category]);

  const handleCloseSharedModal = () => {
    setSharedModalItem(null);
    if (routeProductId) {
      navigate('/products', { replace: true });
    } else {
      const params = new URLSearchParams(location.search);
      params.delete('productId');
      params.delete('product');
      const remaining = params.toString() ? `?${params.toString()}` : '';
      navigate(`${location.pathname}${remaining}`, { replace: true });
    }
  };

  const filteredProducts = useMemo(() => {
    const getBasePrice = (p: Product) => {
      const prices = (p.variants || []).map((v) => v.price).filter((n) => typeof n === 'number');
      return prices.length ? Math.min(...prices) : 0;
    };

    const isOut = (p: Product) => {
      const totalStock = (p.variants || []).reduce((sum, v) => sum + v.stock, 0);
      return !p.inStock || totalStock <= 0;
    };

    return allItems
      .filter((product) => {
        const matchesSearch =
          product.name.toLowerCase().includes(search.toLowerCase()) ||
          (product.description || '').toLowerCase().includes(search.toLowerCase());
        const matchesCategory =
          category === 'all' || product.category.toLowerCase() === category.toLowerCase();
        const matchesStock = !inStockOnly || !isOut(product);
        return matchesSearch && matchesCategory && matchesStock;
      })
      .sort((a, b) => {
        const aOut = isOut(a);
        const bOut = isOut(b);
        if (aOut !== bOut) return aOut ? 1 : -1;

        switch (sortBy) {
          case 'price_asc':
            return getBasePrice(a) - getBasePrice(b);
          case 'price_desc':
            return getBasePrice(b) - getBasePrice(a);
          case 'rating_desc':
            return (b.rating || 0) - (a.rating || 0);
          default:
            if (a.bestSeller !== b.bestSeller) return a.bestSeller ? -1 : 1;
            return 0;
        }
      });
  }, [allItems, search, category, sortBy, inStockOnly]);

  const activeCategoryData = useMemo(() => {
    if (category === 'all') return null;
    return CATEGORIES_DATA.find((c) => c.id.toLowerCase() === category.toLowerCase()) || null;
  }, [category]);

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setSortBy('featured');
    setInStockOnly(false);
    navigate('/products', { replace: true });
  };

  const pageTitle = sharedModalItem
    ? `${sharedModalItem.name} - Vaddadi Pickles | Refer & Earn 10%`
    : activeCategoryData
    ? `${activeCategoryData.name} - Vaddadi Pickles | Refer & Earn 10%`
    : 'All Products - Vaddadi Pickles | Refer & Earn 10%';

  const pageDescription = sharedModalItem
    ? `${sharedModalItem.description || sharedModalItem.name}. Authentic homemade Andhra taste. 🌟 Refer & Earn: Share with friends and earn 10% lifetime commission on every order!`
    : activeCategoryData
    ? `${activeCategoryData.description} 🌟 Refer & Earn: Share with friends and earn 10% lifetime commission on every order!`
    : 'Browse authentic homemade pickles, powders & fryums. 🌟 Refer & Earn: Share with friends and earn 10% lifetime commission on every order!';

  const pageImage =
    sharedModalItem &&
    sharedModalItem.image &&
    (sharedModalItem.image.startsWith('http') || sharedModalItem.image.startsWith('/'))
      ? sharedModalItem.image.startsWith('http')
        ? sharedModalItem.image
        : `https://vaddadi-pickles.onrender.com${sharedModalItem.image}`
      : 'https://vaddadi-pickles.onrender.com/og-image.jpg';

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-10">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={pageImage} />
        <meta property="og:url" content={`https://vaddadi-pickles.onrender.com/products${location.search}`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={pageImage} />
      </Helmet>

      {/* Page Heading */}
      <div className="text-center mb-6 sm:mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">
          Small-Batch Collection
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1B4332] mb-2">
          {activeCategoryData ? activeCategoryData.name : 'Our Collection'}
        </h1>
        <p className="text-sm sm:text-base text-stone-600 max-w-xl mx-auto">
          {activeCategoryData
            ? activeCategoryData.tagline
            : 'Handcrafted Andhra pickles, crispy fryums, aromatic podis & value combos'}
        </p>
      </div>

      {/* Loading banner if opening shared product while data initializes */}
      {urlProductId && !sharedModalItem && allItems.length === 0 && (
        <div className="flex items-center justify-center gap-3 py-4 px-6 mb-6 bg-emerald-50 border border-emerald-200 rounded-xl text-[#1B4332] text-sm font-medium animate-pulse shadow-sm">
          <div className="w-5 h-5 border-2 border-[#1B4332] border-t-transparent rounded-full animate-spin" />
          Opening shared product details...
        </div>
      )}

      {/* Search + Sort Controls */}
      <div className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-3 sm:p-4 mb-5 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
            <input
              type="text"
              placeholder="Search pickles, powders, fryums..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-9 py-2.5 bg-[#FAF6F0] border border-stone-200 rounded-xl text-sm text-stone-800 placeholder:text-stone-400 focus:bg-white focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative flex items-center flex-1 md:flex-none">
              <SlidersHorizontal size={15} className="absolute left-3 text-stone-500 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="w-full md:w-44 pl-8 pr-3 py-2.5 bg-[#FAF6F0] border border-stone-200 rounded-xl text-xs sm:text-sm font-semibold text-stone-700 focus:ring-2 focus:ring-amber-400 outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Top Rated</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setInStockOnly((v) => !v)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold border whitespace-nowrap transition ${
                inStockOnly
                  ? 'bg-[#1B4332] text-amber-50 border-[#1B4332]'
                  : 'bg-[#FAF6F0] text-stone-700 border-stone-200 hover:border-stone-300'
              }`}
            >
              In Stock
            </button>
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar items-center pt-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold capitalize whitespace-nowrap transition flex-shrink-0 border ${
                category === cat
                  ? 'bg-[#1B4332] text-amber-50 border-[#1B4332] shadow-sm'
                  : 'bg-[#FAF6F0] text-stone-700 border-stone-200 hover:border-[#1B4332]/40'
              }`}
            >
              {cat === 'all' ? 'All Items' : cat}
            </button>
          ))}
          {activeCategoryData && (
            <button
              type="button"
              onClick={() => setSharingCategory(activeCategoryData)}
              className="px-3.5 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 transition flex-shrink-0"
              title={`Share ${activeCategoryData.name} Category`}
            >
              <Share2 size={12} />
              Share
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4 text-xs sm:text-sm text-stone-500">
        <span>
          Showing <strong className="text-stone-800">{filteredProducts.length}</strong>{' '}
          item{filteredProducts.length !== 1 ? 's' : ''}
        </span>
        {(search || category !== 'all' || inStockOnly || sortBy !== 'featured') && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-bold text-[#1B4332] hover:text-amber-700 underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-stone-200 shadow-sm px-4">
          <p className="text-stone-800 font-bold text-lg mb-1">No matching items found</p>
          <p className="text-stone-500 text-sm mb-5">
            Try clearing your search or switching category filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="bg-[#1B4332] hover:bg-[#2D6A4F] text-amber-50 font-bold text-sm px-6 py-2.5 rounded-full transition"
          >
            Show All Products
          </button>
        </div>
      )}

      {/* Auto-Opened Shared Product or Combo Modal */}
      {sharedModalItem &&
        (sharedModalItem.category === 'Combo' ? (
          <ComboDetailsModal
            product={sharedModalItem}
            isOpen={true}
            onClose={handleCloseSharedModal}
          />
        ) : (
          <ProductDetailsModal
            product={sharedModalItem}
            isOpen={true}
            onClose={handleCloseSharedModal}
          />
        ))}

      {/* Category Share Modal */}
      {sharingCategory && (
        <CategoryShareModal
          category={sharingCategory}
          isOpen={true}
          onClose={() => setSharingCategory(null)}
        />
      )}
    </div>
  );
}
