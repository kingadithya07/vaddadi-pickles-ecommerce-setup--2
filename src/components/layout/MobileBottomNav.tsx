import { Home, Store, ShoppingCart, Package, User } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useStore } from '@/store';

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const cart = useStore((state) => state.cart);
  const user = useStore((state) => state.user);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Hide on pages that have their own sticky bottom checkout bars
  if (pathname === '/cart' || pathname === '/checkout') {
    return null;
  }

  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/products', label: 'Shop', icon: Store, end: false },
    { to: '/cart', label: 'Cart', icon: ShoppingCart, badge: cartCount, end: false },
    { to: '/orders', label: 'Orders', icon: Package, end: false },
    { to: user ? '/profile' : '/login', label: user ? 'Account' : 'Sign In', icon: User, end: false },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF6F0]/95 backdrop-blur-md border-t border-stone-200/90 shadow-[0_-4px_20px_rgba(27,67,50,0.08)] safe-pb"
    >
      <div className="grid grid-cols-5 h-[3.75rem]">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                isActive ? 'text-[#1B4332]' : 'text-stone-500 hover:text-[#1B4332]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-amber-600" />
                )}
                <div className="relative">
                  <item.icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2.5 bg-red-600 text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center leading-none shadow-sm">
                      {item.badge}
                    </span>
                  ) : null}
                </div>
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
