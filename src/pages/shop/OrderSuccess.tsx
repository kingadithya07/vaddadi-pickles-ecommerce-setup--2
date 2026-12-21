import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, MessageCircle, Package, ArrowRight } from 'lucide-react';
import { useStore } from '@/store';

export function OrderSuccess() {
  const location = useLocation();
  const orderId = (location.state as any)?.orderId;
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId);

  const generateWhatsAppMessage = () => {
    if (!order) return '';
    const itemsList = order.items.map((item) => `${item.product.name} (${item.variant.weight}${item.noGarlic ? ' - No Garlic' : ''}) x${item.quantity}`).join(', ');
    const message = `🥒 *New Order from Vaddadi Pickles*\n\n📦 Order ID: ${order.id}\n👤 Customer: ${order.userName}\n📱 Phone: ${order.userPhone}\n📧 Email: ${order.userEmail}\n\n🛒 Items: ${itemsList}\n\n💰 Amount: ₹${order.finalAmount}\n💳 Payment: ${order.paymentMethod.toUpperCase()}\n🧾 Transaction ID: ${order.transactionId}\n\n📍 Delivery Address:\n${order.address.street}\n${order.address.city}, ${order.address.state}\n${order.address.pincode}\n\n⏳ Status: Payment Verification Pending\n\nThank you for ordering from Vaddadi Pickles!\n\n🌟 *Refer & Earn*: Did you know you can earn money by referring our products? Check your Affiliate Dashboard in your profile to share your link and get a 10% lifelong commission!`;

    return encodeURIComponent(message);
  };

  const whatsappLink = `https://wa.me/+919963622669?text=${generateWhatsAppMessage()}`;

  return (
    <div className="max-w-2xl mx-auto px-3 sm:px-4 py-10 sm:py-16 text-center">
      <div className="bg-white rounded-2xl shadow-lg border border-stone-200 p-5 sm:p-8">
        <div className="relative w-24 h-24 mx-auto mb-6">
          <img 
            src="/logo.png" 
            alt="Vaddadi Pickles" 
            className="w-24 h-24 rounded-full object-cover border-4 border-green-500"
          />
          <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
            <CheckCircle className="text-white" size={24} />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-gray-800 mb-2">Order Placed Successfully!</h1>
        <p className="text-gray-600 mb-6">Thank you for ordering from Vaddadi Pickles</p>

        {order && (
          <div className="bg-gray-50 rounded-xl p-6 mb-6 text-left">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600">Order ID:</span>
              <span className="font-mono font-bold text-green-700">{order.id}</span>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600">Amount:</span>
              <span className="font-bold text-gray-800">₹{order.finalAmount}</span>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600">Payment Status:</span>
              {order.paymentStatus === 'approved' ? (
                <span className="bg-emerald-100 text-[#1B4332] px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                  Approved
                </span>
              ) : order.paymentStatus === 'rejected' ? (
                <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                  Rejected
                </span>
              ) : (
                <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs sm:text-sm font-bold">
                  Awaiting Approval
                </span>
              )}
            </div>

            {order.items.filter(i => i.isFreeGift).length > 0 && (
              <div className="bg-amber-100/70 border border-amber-300 rounded-lg p-3 mb-4">
                <p className="text-xs font-bold text-amber-900 mb-1 flex items-center gap-1">
                  <span>🎁</span> Free Gifts Included:
                </p>
                <div className="space-y-1">
                  {order.items.filter(i => i.isFreeGift).map((g, idx) => (
                    <p key={idx} className="text-xs text-amber-950 font-medium">
                      • {g.product.name} ({g.variant.weight}{g.noGarlic ? ' - No Garlic' : ''}) - <span className="text-green-700 font-bold">FREE (₹0)</span>
                    </p>
                  ))}
                </div>
              </div>
            )}
            <div className="border-t pt-4 mt-4">
              <p className="text-sm text-gray-600">
                {order.paymentStatus === 'approved'
                  ? '✅ Your payment is confirmed and your order is being prepared. You will receive tracking updates on WhatsApp.'
                  : order.paymentStatus === 'rejected'
                  ? '❌ Payment could not be verified. Please contact us on WhatsApp with your Order ID if you need help.'
                  : '⏳ Your order will be processed once the admin verifies your payment. You will receive updates on WhatsApp.'}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 transition"
          >
            <MessageCircle size={20} />
            Send Order Details on WhatsApp
          </a>

          <Link
            to="/orders"
            className="flex items-center justify-center gap-2 w-full border border-green-600 text-green-600 py-3 rounded-lg font-semibold hover:bg-green-50 transition"
          >
            <Package size={20} />
            Track Your Order
          </Link>

          <Link
            to="/products"
            className="flex items-center justify-center gap-2 text-gray-600 hover:text-green-600 transition"
          >
            Continue Shopping <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
