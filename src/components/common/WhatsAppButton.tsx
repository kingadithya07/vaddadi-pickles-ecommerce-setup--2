import { MessageCircle } from 'lucide-react';

export function WhatsAppButton() {
  const phoneNumber = "+919963622669"; // Using the primary contact number
  const message = "Hello! I'm interested in your pickles.\n\n🌟 P.S. I want to learn more about your Refer & Earn program to get a 10% lifelong commission!";
  
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-3.5 sm:right-5 md:bottom-6 md:right-6 z-40 bg-[#25D366] text-white p-3 md:p-3.5 rounded-full shadow-lg hover:bg-[#128C7E] hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center ring-2 ring-white/80"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
    >
      <MessageCircle className="w-5 h-5 md:w-6 md:h-6" />
    </a>
  );
}
