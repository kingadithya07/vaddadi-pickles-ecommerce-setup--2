import { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      
      // Check if we should show the prompt (e.g., if user dismissed it recently, maybe don't show)
      const lastDismissed = localStorage.getItem('pwa_prompt_dismissed');
      if (lastDismissed) {
        const timeSinceDismissed = Date.now() - parseInt(lastDismissed, 10);
        // If dismissed less than 24 hours ago, don't show
        if (timeSinceDismissed < 24 * 60 * 60 * 1000) {
          return;
        }
      }
      
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    // Show the install prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    
    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
    setShowPrompt(false);
    
    if (outcome === 'accepted') {
      console.log('User accepted the A2HS prompt');
    } else {
      console.log('User dismissed the A2HS prompt');
      localStorage.setItem('pwa_prompt_dismissed', Date.now().toString());
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Remember that the user dismissed it, don't bug them for 24 hours
    localStorage.setItem('pwa_prompt_dismissed', Date.now().toString());
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-3 right-3 md:bottom-6 md:left-6 md:right-auto md:max-w-sm z-40 animate-slide-up">
      <div className="bg-white rounded-2xl shadow-xl border border-stone-200 p-3.5 flex flex-col gap-2.5">
        <div className="flex justify-between items-start gap-2">
          <div className="flex gap-3 items-center">
            <img 
              src="/logo.png" 
              alt="Logo" 
              className="w-11 h-11 rounded-xl object-cover border border-stone-200"
            />
            <div>
              <h3 className="font-bold text-stone-900 text-sm">Install Vaddadi Pickles</h3>
              <p className="text-xs text-stone-500">Faster orders from your home screen</p>
            </div>
          </div>
          <button onClick={handleDismiss} className="text-stone-400 hover:text-stone-700 p-1 rounded-full hover:bg-stone-100" aria-label="Dismiss install prompt">
            <X size={18} />
          </button>
        </div>
        <div className="flex gap-2 w-full">
          <button 
            onClick={handleInstallClick}
            className="flex-1 bg-[#1B4332] text-amber-50 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-[#2D6A4F] transition"
          >
            <Download size={15} />
            Install App
          </button>
        </div>
      </div>
    </div>
  );
}
