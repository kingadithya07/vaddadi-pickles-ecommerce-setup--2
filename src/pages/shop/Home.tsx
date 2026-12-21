import { useEffect, useState, useMemo } from 'react';
import { ArrowRight, Truck, Shield, Award, Share2, Star, Leaf, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ProductCard, CategoryShareModal, CategoryData, CATEGORIES_DATA } from '@/components';
import { useStore } from '@/store';
import { supabase } from '@/lib';

interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  subtitle: string;
  rating: number;
  initial: string;
}

const FALLBACK_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'fallback-1',
    quote: "The Mango Pickle reminds me of my grandmother's recipe. Balanced spices, rich oil, and unmistakable homemade taste!",
    name: 'Sneha R.',
    subtitle: 'Hyderabad • Verified Buyer',
    rating: 5,
    initial: 'S',
  },
  {
    id: 'fallback-2',
    quote: 'I tried the Tomato Pickle and it was a burst of flavors. Packaging arrived spotless and super fast.',
    name: 'Arjun K.',
    subtitle: 'Bangalore • Verified Buyer',
    rating: 5,
    initial: 'A',
  },
  {
    id: 'fallback-3',
    quote: 'Gongura Pickle hits the exact right tanginess and heat. Heaven with hot steamed rice and ghee.',
    name: 'Priya M.',
    subtitle: 'Chennai • Verified Buyer',
    rating: 5,
    initial: 'P',
  },
];

export function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const products = useStore((state) => state.products);
  const combos = useStore((state) => state.combos);
  const [sharingCategory, setSharingCategory] = useState<CategoryData | null>(null);
  const [liveTestimonials, setLiveTestimonials] = useState<TestimonialItem[]>([]);

  useEffect(() => {
    let active = true;
    supabase
      .from('reviews')
      .select('id, user_name, rating, comment, created_at')
      .gte('rating', 4)
      .order('created_at', { ascending: false })
      .limit(3)
      .then(({ data, error }) => {
        if (!active || error || !data || data.length === 0) return;
        const mapped = data
          .filter((r) => r.comment && r.comment.trim().length > 10)
          .map((r) => ({
            id: r.id,
            quote: r.comment.trim(),
            name: r.user_name || 'Verified Customer',
            subtitle: 'Verified Buyer',
            rating: Math.max(1, Math.min(5, Number(r.rating) || 5)),
            initial: (r.user_name || 'V').trim().charAt(0).toUpperCase(),
          }));
        if (mapped.length > 0) {
          setLiveTestimonials(mapped);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const productId = searchParams.get('productId') || searchParams.get('product');
    if (productId) {
      navigate(`/products${location.search}`, { replace: true });
    }
  }, [location.search, navigate]);

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => {
      const aTotalStock = (a.variants || []).reduce((sum, v) => sum + v.stock, 0);
      const bTotalStock = (b.variants || []).reduce((sum, v) => sum + v.stock, 0);
      const aIsOutOfStock = !a.inStock || aTotalStock <= 0;
      const bIsOutOfStock = !b.inStock || bTotalStock <= 0;

      if (aIsOutOfStock !== bIsOutOfStock) return aIsOutOfStock ? 1 : -1;
      if (a.bestSeller !== b.bestSeller) return a.bestSeller ? -1 : 1;
      return 0;
    });
  }, [products]);

  const featuredProducts = sortedProducts.slice(0, 4);

  const heroImage = useMemo(() => {
    const preferred = sortedProducts.find(
      (p) => p.image && (p.image.startsWith('http') || p.image.startsWith('/'))
    );
    return preferred?.image || '/logo.png';
  }, [sortedProducts]);

  const getCategoryPreviewImage = (catId: string) => {
    if (catId === 'combo') {
      const c = (combos || []).find(
        (item) => item.image && (item.image.startsWith('http') || item.image.startsWith('/'))
      );
      return c?.image || null;
    }
    const p = sortedProducts.find(
      (item) =>
        item.category.toLowerCase() === catId.toLowerCase() &&
        item.image &&
        (item.image.startsWith('http') || item.image.startsWith('/'))
    );
    return p?.image || null;
  };

  const calculateComboWeight = (comboProducts: { variantWeight: string }[]) => {
    const totalGrams = comboProducts.reduce((sum, p) => {
      const weight = p.variantWeight.toLowerCase();
      if (weight.includes('kg')) {
        return sum + parseFloat(weight) * 1000;
      }
      return sum + parseFloat(weight);
    }, 0);

    return totalGrams >= 1000
      ? `${totalGrams / 1000} kg`
      : `${totalGrams} g`;
  };

  const sortedCombos = useMemo(() => {
    return [...(combos || [])].sort((a, b) => {
      const aIsOutOfStock = a.stock <= 0;
      const bIsOutOfStock = b.stock <= 0;
      if (aIsOutOfStock === bIsOutOfStock) return 0;
      return aIsOutOfStock ? 1 : -1;
    });
  }, [combos]);

  const testimonials = useMemo(() => {
    if (liveTestimonials.length >= 3) return liveTestimonials.slice(0, 3);
    if (liveTestimonials.length === 0) return FALLBACK_TESTIMONIALS;
    const needed = 3 - liveTestimonials.length;
    return [...liveTestimonials, ...FALLBACK_TESTIMONIALS.slice(0, needed)];
  }, [liveTestimonials]);

  return (
    <div className="bg-[#FAF6F0]">
      <Helmet>
        <title>Vaddadi Pickles - Authentic Homemade Pickles</title>
        <meta name="description" content="Discover authentic homemade Andhra pickles! 🌟 Refer & Earn: Share with friends and earn a 10% lifetime commission on every order. Order online now!" />
        <meta property="og:title" content="Vaddadi Pickles - Authentic Homemade Pickles | Refer & Earn 10%" />
        <meta property="og:description" content="Discover authentic homemade Andhra pickles! 🌟 Refer & Earn: Share with friends and earn a 10% lifetime commission on every order. Order online now!" />
        <meta property="og:image" content="https://vaddadi-pickles.onrender.com/og-image.jpg" />
        <meta property="og:url" content="https://vaddadi-pickles.onrender.com/" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Vaddadi Pickles - Authentic Homemade Pickles | Refer & Earn 10%" />
        <meta name="twitter:description" content="Discover authentic homemade Andhra pickles! 🌟 Refer & Earn: Share with friends and earn a 10% lifetime commission on every order!" />
        <meta name="twitter:image" content="https://vaddadi-pickles.onrender.com/og-image.jpg" />
      </Helmet>

      {/* Editorial Hero Section */}
      <section className="relative bg-[#1B4332] text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_75%_30%,rgba(245,158,11,0.18),transparent_55%)] pointer-events-none"
        />
        <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14 md:py-20 relative">
          <div className="grid md:grid-cols-12 gap-8 md:gap-10 items-center">
            {/* Copy */}
            <div className="md:col-span-7 text-center md:text-left order-2 md:order-1">
              <div className="inline-flex items-center gap-1.5 bg-white/10 border border-amber-300/30 text-amber-200 px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold tracking-wide mb-4">
                <Sparkles size={13} className="shrink-0" />
                <span>Handcrafted in Visakhapatnam • Zero Preservatives</span>
              </div>
              <h1 className="font-display text-[1.9rem] min-[390px]:text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] tracking-tight text-amber-50 mb-4 sm:mb-5">
                Authentic Homemade <span className="text-amber-300">Andhra Pickles</span>
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-emerald-100/90 max-w-xl mx-auto md:mx-0 mb-6 sm:mb-8 leading-relaxed">
                Small-batch pickles, crispy vadiyalu, and aromatic spice podis prepared with cold-pressed oils and heirloom family recipes.
              </p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <Link
                  to="/products"
                  className="bg-amber-400 hover:bg-amber-300 text-[#1B4332] px-6 sm:px-8 py-3 rounded-full font-extrabold text-sm sm:text-base transition inline-flex items-center gap-2 shadow-lg active:scale-95"
                >
                  <span>Shop Pickles</span>
                  <ArrowRight size={18} />
                </Link>
                <Link
                  to="/products?category=combo"
                  className="border border-emerald-200/50 hover:bg-white/10 text-amber-50 px-6 sm:px-7 py-3 rounded-full font-semibold text-sm sm:text-base transition inline-flex items-center gap-2"
                >
                  Explore Combos
                </Link>
              </div>
            </div>

            {/* Framed Real Food Photography */}
            <div className="md:col-span-5 flex justify-center order-1 md:order-2">
              <div className="relative w-52 h-52 min-[390px]:w-60 min-[390px]:h-60 sm:w-72 sm:h-72 lg:w-80 lg:h-80">
                <div className="absolute inset-0 rounded-3xl bg-amber-400/20 rotate-3 transform" />
                <img
                  src={heroImage}
                  alt="Vaddadi Pickles handcrafted Andhra jar"
                  width="320"
                  height="320"
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="relative w-full h-full rounded-3xl object-cover border-4 border-amber-300/80 shadow-2xl"
                />
                <div className="absolute -bottom-3 -left-3 bg-[#FAF6F0] text-[#1B4332] px-3.5 py-2 rounded-2xl shadow-lg border border-stone-200 flex items-center gap-2">
                  <img src="/logo.png" alt="Vaddadi Pickles logo" className="w-7 h-7 rounded-full object-cover border border-amber-400" />
                  <div className="leading-tight">
                    <p className="text-[11px] font-extrabold">100% Pure</p>
                    <p className="text-[10px] text-stone-500">Family Recipe</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Trust Strip */}
      <section className="bg-white border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-emerald-50 text-[#1B4332] flex items-center justify-center shrink-0">
                <Leaf size={17} />
              </div>
              <div>
                <p className="font-bold text-stone-900">100% Natural</p>
                <p className="text-[11px] text-stone-500">No preservatives</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <Award size={17} />
              </div>
              <div>
                <p className="font-bold text-stone-900">Traditional Taste</p>
                <p className="text-[11px] text-stone-500">Andhra family kitchen</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-emerald-50 text-[#1B4332] flex items-center justify-center shrink-0">
                <Truck size={17} />
              </div>
              <div>
                <p className="font-bold text-stone-900">Free Delivery</p>
                <p className="text-[11px] text-stone-500">Vizag ₹1000+ • India ₹1500+</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <Shield size={17} />
              </div>
              <div>
                <p className="font-bold text-stone-900">Sealed Fresh</p>
                <p className="text-[11px] text-stone-500">Small-batch packed</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">Curated Pantry</p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#1B4332]">
                Shop by Category
              </h2>
            </div>
            <Link
              to="/products"
              className="text-sm font-bold text-[#1B4332] hover:text-amber-700 inline-flex items-center gap-1 transition-colors"
            >
              Browse All <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 min-[340px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {CATEGORIES_DATA.map((cat) => {
              const previewImg = getCategoryPreviewImage(cat.id);
              return (
                <div
                  key={cat.id}
                  className="group relative bg-white rounded-2xl border border-stone-200/80 shadow-sm hover:shadow-lg overflow-hidden transition-all duration-300 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSharingCategory(cat);
                    }}
                    className="absolute top-2.5 right-2.5 p-1.5 bg-white/90 backdrop-blur-sm hover:bg-white text-stone-500 hover:text-[#1B4332] rounded-full transition-all z-10 shadow-sm opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                    title={`Share ${cat.name} Category`}
                    aria-label={`Share ${cat.name} Category`}
                  >
                    <Share2 size={14} />
                  </button>

                  <Link to={`/products?category=${cat.id}`} className="block">
                    <div className={`aspect-[4/3] w-full relative overflow-hidden bg-gradient-to-br ${cat.color} flex items-center justify-center`}>
                      {previewImg ? (
                        <img
                          src={previewImg}
                          alt={cat.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <span className="text-5xl group-hover:scale-110 transition-transform duration-300">
                          {cat.icon}
                        </span>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                      <h3 className="absolute bottom-3 left-3 font-display text-lg sm:text-xl font-bold text-white drop-shadow">
                        {cat.name}
                      </h3>
                    </div>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-xs text-stone-600 font-medium line-clamp-1">
                        {cat.tagline}
                      </span>
                      <ArrowRight size={14} className="text-[#1B4332] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Bestsellers */}
      <section className="py-12 sm:py-16 bg-white/70 border-y border-stone-200/70">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">Customer Favorites</p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#1B4332]">
                Our Bestsellers
              </h2>
            </div>
            <Link
              to="/products"
              className="text-sm font-bold text-[#1B4332] hover:text-amber-700 inline-flex items-center gap-1 transition-colors"
            >
              View All Products <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Special Value Combos (Warm Cream/Turmeric palette replacing purple) */}
      {sortedCombos.length > 0 && (
        <section className="py-12 sm:py-16 bg-[#F2EBE0]">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-amber-800 mb-1">Bundle &amp; Save</p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#1B4332]">
                  Special Value Combos
                </h2>
              </div>
              <Link
                to="/products?category=combo"
                className="text-sm font-bold text-[#1B4332] hover:text-amber-800 inline-flex items-center gap-1 transition-colors"
              >
                View All Combos <ArrowRight size={15} />
              </Link>
            </div>

            <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {sortedCombos.map((combo) => (
                <ProductCard
                  key={combo.id}
                  product={{
                    id: combo.id,
                    name: combo.name,
                    description: combo.description,
                    image: combo.image,
                    category: 'Combo',
                    variants: [{
                      weight: `Pack (${calculateComboWeight(combo.products)})`,
                      price: combo.comboPrice,
                      mrp: combo.originalPrice,
                      stock: combo.stock,
                    }],
                    inStock: combo.stock > 0,
                    rating: 5,
                    reviews: 0,
                    bestSeller: false,
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="py-12 sm:py-16 bg-[#FAF6F0]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700 mb-1">Real Homes, Real Reviews</p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#1B4332]">
              Loved Across India
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-0.5 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={15}
                        className={i < t.rating ? 'text-amber-500 fill-amber-500' : 'text-stone-300'}
                      />
                    ))}
                  </div>
                  <p className="text-stone-700 text-sm leading-relaxed mb-5 line-clamp-4">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-stone-100">
                  <div className="w-9 h-9 rounded-full bg-[#1B4332] text-amber-200 flex items-center justify-center font-bold text-sm shrink-0">
                    {t.initial}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-stone-900 text-sm truncate">{t.name}</h4>
                    <p className="text-xs text-stone-500 truncate">{t.subtitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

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
