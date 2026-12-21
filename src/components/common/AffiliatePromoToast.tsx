import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, IndianRupee, TrendingUp } from 'lucide-react';

export function AffiliatePromoToast() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if the user has already dismissed or seen the affiliate promo in this session
    const hasSeenPromo = sessionStorage.getItem('hasSeenAffiliatePromo');
    
    if (!hasSeenPromo) {
      // Show this promo after 30 seconds of browsing
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 30000); // 30 seconds
      
      return () => clearTimeout(timer);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem('hasSeenAffiliatePromo', 'true');
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 z-40 md:bottom-6 md:left-6 animate-in slide-in-from-bottom-5 fade-in duration-500">
      <div className="bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden w-[calc(100vw-5.25rem)] max-w-sm relative">
        <button 
          onClick={handleDismiss}
          className="absolute top-2 right-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 p-1.5 rounded-full transition-colors z-10"
          aria-label="Dismiss"
        >
          <X size={15} />
        </button>
        
        <div className="flex flex-row p-3.5 gap-3 items-center">
          <div className="bg-amber-100 p-2.5 rounded-full text-amber-700 shrink-0">
            <IndianRupee size={20} />
          </div>
          <div className="flex-1 pr-5">
            <h3 className="font-bold text-stone-900 text-sm mb-0.5 flex items-center gap-1">
              Earn 10% Lifetime <TrendingUp size={13} className="text-[#1B4332]" />
            </h3>
            <p className="text-xs text-stone-600 mb-2.5 leading-snug">
              Share Vaddadi Pickles with friends and earn on every referral order.
            </p>
            <Link
              to="/affiliate"
              onClick={handleDismiss}
              className="inline-block bg-[#1B4332] text-amber-50 text-xs font-bold py-1.5 px-3.5 rounded-full hover:bg-[#2D6A4F] transition shadow-sm"
            >
              Join Affiliate Program
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
