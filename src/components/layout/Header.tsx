import { ShoppingCart, User, LogOut, Search, Heart, X, Phone } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '@/store';

export function Header() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const cart = useStore((state) => state.cart);
  const user = useStore((state) => state.user);
  const isAdmin = useStore((state) => state.isAdmin);
  const logout = useStore((state) => state.logout);
  const wishlist = useStore((state) => state.wishlist) || [];
  const navigate = useNavigate();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
      setMobileSearchOpen(false);
    } else {
      navigate('/products');
      setMobileSearchOpen(false);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold transition-colors relative py-1 ${
      isActive
        ? 'text-amber-300 after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-amber-300'
        : 'text-emerald-50/90 hover:text-amber-200'
    }`;

  return (
    <div className="sticky top-0 z-50 w-full flex flex-col shadow-md">
      {/* Single Slim Unified Announcement Ticker */}
      <div className="bg-amber-400 text-[#1B4332] text-[11px] sm:text-xs font-bold overflow-hidden border-b border-amber-500/30">
        <div className="animate-vp-ticker py-1.5">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 pr-8 shrink-0">
              <span>🚚 Free Delivery: Visakhapatnam above ₹1000 &amp; Rest of India above ₹1500</span>
              <span className="opacity-40">•</span>
              <span>🏍️ Vizag: Uber/Rapido Parcel | India: Courier Partner</span>
              <span className="opacity-40">•</span>
              <span className="inline-flex items-center gap-1">
                <Phone size={11} className="inline" /> Bulk / Pelli Saare Orders:{' '}
                <a href="tel:8008129309" className="underline hover:text-black">8008129309</a> /{' '}
                <a href="tel:9885192948" className="underline hover:text-black">9885192948</a>
              </span>
              <span className="opacity-40">•</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-[#1B4332] text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3">
            {/* Brand */}
            <Link
              to="/"
              onClick={() => window.scrollTo(0, 0)}
              className="flex items-center gap-2 sm:gap-2.5 cursor-pointer shrink-0 group min-w-0"
            >
              <img
                src="/logo.png"
                alt="Vaddadi Pickles"
                className="w-9 h-9 min-[380px]:w-10 min-[380px]:h-10 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-amber-300/90 shadow-sm group-hover:scale-105 transition-transform shrink-0"
              />
              <div className="leading-tight min-w-0">
                <span className="font-display text-base min-[380px]:text-lg sm:text-xl font-bold tracking-tight block text-amber-50 truncate">
                  Vaddadi Pickles
                </span>
                <p className="hidden min-[380px]:block text-[10px] sm:text-[11px] text-emerald-200/90 font-medium tracking-wide truncate">
                  Authentic Homemade Andhra
                </p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <NavLink to="/" end className={navLinkClass}>Home</NavLink>
              <NavLink to="/products" className={navLinkClass}>Products</NavLink>
              <NavLink to="/about" className={navLinkClass}>Our Story</NavLink>
              <NavLink to="/faq" className={navLinkClass}>FAQ</NavLink>
            </nav>

            {/* Desktop Search */}
            <form
              onSubmit={handleSearchSubmit}
              className="relative hidden lg:flex items-center flex-1 max-w-xs"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pickles, podis, fryums..."
                className="w-full pl-3.5 pr-9 py-1.5 rounded-full text-sm bg-white text-stone-800 placeholder:text-stone-400 border border-white/20 focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-inner transition-all"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-8 text-stone-400 hover:text-stone-700"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              ) : null}
              <button
                type="submit"
                className="absolute right-2.5 text-stone-500 hover:text-[#1B4332] transition-colors"
                aria-label="Search"
              >
                <Search size={16} />
              </button>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
              {/* Mobile Search Toggle */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                className="lg:hidden p-1.5 rounded-full text-emerald-50 hover:bg-white/10 transition-colors"
                aria-label="Toggle search"
              >
                {mobileSearchOpen ? <X size={21} /> : <Search size={21} />}
              </button>

              <Link
                to="/wishlist"
                className="relative p-1.5 rounded-full text-emerald-50 hover:bg-white/10 hover:text-amber-200 transition-colors"
                aria-label="Wishlist"
              >
                <Heart size={21} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-amber-400 text-[#1B4332] text-[10px] font-extrabold min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center shadow-sm">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                className="relative p-1.5 rounded-full text-emerald-50 hover:bg-white/10 hover:text-amber-200 transition-colors"
                aria-label="Cart"
              >
                <ShoppingCart size={21} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-[10px] font-extrabold min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center shadow-sm">
                    {cartCount}
                  </span>
                )}
              </Link>

              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors focus:outline-none border border-white/15"
                  >
                    <User size={17} />
                    <span className="hidden md:inline text-xs font-semibold max-w-[110px] truncate">
                      {user.name}
                    </span>
                  </button>

                  {userMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setUserMenuOpen(false)}
                      />

                      <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl py-2 z-50 text-stone-800 border border-stone-200 divide-y divide-stone-100 animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-4 py-2.5">
                          <p className="text-sm font-bold truncate text-[#1B4332]">{user.name}</p>
                          <p className="text-xs text-stone-500 truncate">{user.email}</p>
                        </div>

                        <div className="py-1">
                          <Link
                            to="/orders"
                            onClick={() => setUserMenuOpen(false)}
                            className="block px-4 py-2 text-sm hover:bg-[#FAF6F0] hover:text-[#1B4332] transition"
                          >
                            My Orders
                          </Link>
                          <Link
                            to="/profile"
                            onClick={() => setUserMenuOpen(false)}
                            className="block px-4 py-2 text-sm hover:bg-[#FAF6F0] hover:text-[#1B4332] transition"
                          >
                            Profile Settings
                          </Link>
                          <Link
                            to="/profile#support-tickets"
                            onClick={() => {
                              setUserMenuOpen(false);
                              setTimeout(() => {
                                document.getElementById('support-tickets')?.scrollIntoView({ behavior: 'smooth' });
                              }, 100);
                            }}
                            className="block px-4 py-2 text-sm hover:bg-[#FAF6F0] hover:text-[#1B4332] transition"
                          >
                            Support Tickets
                          </Link>
                          <Link
                            to="/affiliate"
                            onClick={() => setUserMenuOpen(false)}
                            className="block px-4 py-2 text-sm hover:bg-[#FAF6F0] hover:text-[#1B4332] transition"
                          >
                            Affiliate Dashboard
                          </Link>
                          {isAdmin && (
                            <Link
                              to="/admin"
                              onClick={() => setUserMenuOpen(false)}
                              className="block px-4 py-2 text-sm hover:bg-amber-50 text-[#1B4332] transition font-bold"
                            >
                              Admin Panel
                            </Link>
                          )}
                        </div>
                        <div className="pt-1">
                          <button
                            onClick={() => {
                              handleLogout();
                              setUserMenuOpen(false);
                            }}
                            className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition font-medium"
                          >
                            <LogOut size={15} />
                            Logout
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden md:inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-[#1B4332] text-xs font-extrabold px-4 py-2 rounded-full transition shadow-sm"
                >
                  <User size={15} />
                  <span>Sign In</span>
                </Link>
              )}
            </div>
          </div>

          {/* Collapsible Mobile/Tablet Search Bar */}
          {mobileSearchOpen && (
            <form
              onSubmit={handleSearchSubmit}
              className="lg:hidden pb-3 pt-1 animate-in fade-in duration-200"
            >
              <div className="relative flex items-center">
                <Search size={17} className="absolute left-3.5 text-stone-400" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pickles, powders, fryums..."
                  className="w-full pl-10 pr-20 py-2.5 rounded-full text-sm bg-white text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-sm"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 bg-[#1B4332] text-amber-200 text-xs font-bold px-3.5 py-1.5 rounded-full hover:bg-[#2D6A4F] transition"
                >
                  Search
                </button>
              </div>
            </form>
          )}
        </div>
      </header>
    </div>
  );
}

