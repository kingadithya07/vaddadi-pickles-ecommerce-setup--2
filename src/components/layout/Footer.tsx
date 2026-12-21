import { Phone, Mail, MapPin, RefreshCw, MessageCircle, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '@/store';
import { clearAppCacheAndReload } from '@/utils';

export function Footer() {
  const { settings } = useStore();
  const whatsappUrl = `https://wa.me/+919963622669?text=${encodeURIComponent(
    "Hello! I'm interested in Vaddadi Pickles and would love to know about your latest products and Refer & Earn program."
  )}`;

  return (
    <footer className="bg-[#132A20] text-emerald-100/80 border-t border-emerald-900">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link
              to="/"
              onClick={() => window.scrollTo(0, 0)}
              className="flex items-center gap-3 mb-4 hover:opacity-90 transition cursor-pointer"
            >
              <img
                src="/logo.png"
                alt="Vaddadi Pickles"
                className="w-12 h-12 rounded-full object-cover border-2 border-amber-400"
              />
              <div>
                <h3 className="font-display text-xl font-bold text-amber-50 leading-tight">
                  Vaddadi Pickles
                </h3>
                <p className="text-[11px] text-emerald-300/80">Est. Family Kitchen, Vizag</p>
              </div>
            </Link>
            <p className="text-sm text-emerald-100/75 leading-relaxed mb-4">
              Authentic homemade Andhra pickles, podis &amp; fryums crafted in small batches with traditional recipes and zero preservatives.
            </p>
            <div className="bg-emerald-950/60 p-3.5 rounded-xl border border-emerald-800/80">
              <p className="text-xs text-amber-300 font-bold uppercase tracking-wider mb-1">
                Bulk Orders &amp; Pelli Saare
              </p>
              <p className="text-xs text-emerald-100/75 mb-1.5">
                Weddings, festivals &amp; corporate hampers:
              </p>
              <p className="text-sm font-bold text-white">
                <a href="tel:8008129309" className="hover:text-amber-300 transition">8008129309</a>
                <span className="mx-1.5 text-emerald-600">/</span>
                <a href="tel:9885192948" className="hover:text-amber-300 transition">9885192948</a>
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-amber-50 font-bold text-sm uppercase tracking-wider mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">Home</Link></li>
              <li><Link to="/products" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">Shop All Products</Link></li>
              <li><Link to="/products?category=combo" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">Value Combos</Link></li>
              <li><Link to="/about" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">Our Story</Link></li>
              <li><Link to="/faq" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">FAQ</Link></li>
              <li><Link to="/affiliate" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">Refer &amp; Earn (10%)</Link></li>
            </ul>
          </div>

          {/* Policies & Orders */}
          <div>
            <h4 className="text-amber-50 font-bold text-sm uppercase tracking-wider mb-4">Customer Care</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/orders" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">Track Order</Link></li>
              <li><Link to="/wishlist" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">Saved Wishlist</Link></li>
              <li><Link to="/privacy-policy" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">Privacy Policy</Link></li>
              <li><Link to="/refund-policy" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">Refund Policy</Link></li>
              <li><Link to="/terms-and-conditions" onClick={() => window.scrollTo(0, 0)} className="hover:text-amber-300 transition">Terms &amp; Conditions</Link></li>
            </ul>
          </div>

          {/* Contact & WhatsApp */}
          <div>
            <h4 className="text-amber-50 font-bold text-sm uppercase tracking-wider mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm mb-5">
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="text-amber-300 shrink-0" />
                <a href={`tel:${settings.businessAddress.phone}`} className="hover:text-amber-300 transition">
                  {settings.businessAddress.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="text-amber-300 shrink-0" />
                <a href="mailto:info@vaddadipickles.com" className="hover:text-amber-300 transition">
                  info@vaddadipickles.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="text-amber-300 mt-0.5 shrink-0" />
                <span className="leading-snug">
                  {settings.businessAddress.street}, {settings.businessAddress.city}, {settings.businessAddress.state} - {settings.businessAddress.pincode}
                </span>
              </li>
            </ul>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#1EB958] text-[#0E2417] font-bold text-sm px-4 py-2.5 rounded-xl transition shadow-sm"
            >
              <MessageCircle size={17} />
              <span>Chat on WhatsApp</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>

        <div className="border-t border-emerald-900/80 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-200/60">
          <p>&copy; 2026 Vaddadi Pickles. All rights reserved.</p>
          <button
            onClick={clearAppCacheAndReload}
            className="hover:text-amber-300 text-emerald-200/70 inline-flex items-center gap-1.5 transition"
            title="Clear offline storage and reload latest update"
          >
            <RefreshCw size={12} className="text-amber-400" />
            <span>Refresh / Clear App Cache</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
