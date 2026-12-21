import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package, Truck, CheckCircle, Clock, XCircle,
  MessageCircle, Printer, ChevronDown, ChevronUp, RotateCcw
} from 'lucide-react';
import { useStore } from '@/store';
import { Order } from '@/types';
import { getTrackingUrl, sanitizeHtml, formatPhoneNumber, getAddress3Lines } from '@/utils';
import toast from 'react-hot-toast';

const statusConfig: Record<Order['status'], { label: string; color: string; icon: any }> = {
  pending: { label: 'Pending', color: 'bg-gray-100 text-gray-600', icon: Clock },
  payment_pending: { label: 'Payment Pending', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  payment_approved: { label: 'Payment Approved', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  processing: { label: 'Processing', color: 'bg-purple-100 text-purple-700', icon: Package },
  shipped: { label: 'Shipped', color: 'bg-indigo-100 text-indigo-700', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
};

/** Renders a product image — shows <img> if URL, otherwise renders emoji as text */
function ProductImage({ image, name }: { image: string; name: string }) {
  if (image && (image.startsWith('http') || image.startsWith('/'))) {
    return (
      <img
        src={image}
        alt={name}
        className="w-10 h-10 rounded-lg object-cover border border-gray-200 flex-shrink-0"
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = 'none';
        }}
      />
    );
  }
  return <span className="text-2xl">{image}</span>;
}

export function Orders() {
  const { user, orders: globalOrders, isLoading, addToCart } = useStore();
  const navigate = useNavigate();
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const handleReorder = (order: Order) => {
    const validItems = order.items.filter((i) => !i.isFreeGift && i.product && i.variant);
    if (validItems.length === 0) return;
    validItems.forEach((item) => {
      addToCart(item.product, item.variant, item.quantity, Boolean(item.noGarlic));
    });
    toast.success(`${validItems.length} item(s) added back to cart!`);
    navigate('/cart');
  };

  // The global store fetches the orders. Filter them to only show the current user's orders,
  // and sort them by date descending.
  const orders = globalOrders
    .filter(o => o.userId === user?.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const generateWhatsAppMessage = (order: Order) => {
    const message = `Hi! I want to check the status of my order.\n\nOrder ID: ${order.id}\nName: ${order.userName}\nAmount: ₹${order.finalAmount}\n\n🌟 I would also like to know more about the Refer & Earn process to get a 10% lifelong commission!\n\nThank you!`;
    return `https://wa.me/+919963622669?text=${encodeURIComponent(message)}`;
  };

  const printInvoice = (order: Order) => {
    const invoiceWindow = window.open('', '_blank');
    if (!invoiceWindow) return;

    const itemsHtml = order.items.map(item => `
      <tr class="item-row">
        <td>
          <div class="item-name">
            ${sanitizeHtml(item.product.name)}
            ${item.isFreeGift ? '<span style="margin-left: 8px; background: #fef3c7; color: #92400e; padding: 2px 6px; border-radius: 9999px; font-size: 10px; font-weight: 700;">🎁 FREE Gift</span>' : ''}
          </div>
          <div class="item-weight">
            ${sanitizeHtml(item.variant.weight)}
            ${item.noGarlic ? '<span style="margin-left: 8px; background: #dcfce7; color: #15803d; padding: 2px 6px; border-radius: 9999px; font-size: 10px;">No Garlic</span>' : ''}
          </div>
        </td>
        <td style="text-align: center;">${item.quantity}</td>
        <td style="text-align: right;">${item.isFreeGift ? 'FREE' : `₹${item.variant.price}`}</td>
        <td style="text-align: right; font-weight: 600;">${item.isFreeGift ? 'FREE' : `₹${item.variant.price * item.quantity}`}</td>
      </tr>
    `).join('');

    const addr3 = getAddress3Lines(order.address);

    const invoiceHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${order.id}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
          body { font-family: 'Inter', sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; color: #1f2937; line-height: 1.5; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 2px solid #f3f4f6; }
          .logo-container { display: flex; align-items: center; gap: 15px; }
          .logo { width: 64px; height: 64px; border-radius: 12px; object-fit: cover; }
          .brand h1 { margin: 0; font-size: 24px; color: #111827; letter-spacing: -0.5px; }
          .brand p { margin: 0; font-size: 14px; color: #6b7280; }
          .invoice-title h2 { margin: 0; font-size: 32px; font-weight: 700; color: #16a34a; text-transform: uppercase; letter-spacing: 1px; text-align: right; }
          .invoice-title p { margin: 4px 0 0 0; font-size: 14px; color: #6b7280; text-align: right; }
          .details-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 30px; margin-bottom: 40px; }
          .detail-box h3 { margin: 0 0 10px 0; font-size: 12px; font-weight: 600; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; }
          .detail-box p { margin: 0; font-size: 14px; color: #374151; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th { padding: 12px 16px; background: #f9fafb; text-align: left; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e5e7eb; }
          td { padding: 16px; border-bottom: 1px solid #f3f4f6; font-size: 14px; }
          .item-name { font-weight: 600; color: #111827; }
          .item-weight { font-size: 12px; color: #6b7280; margin-top: 2px; }
          .summary { width: 300px; margin-left: auto; }
          .summary-row { display: flex; justify-content: space-between; padding: 10px 0; font-size: 14px; color: #4b5563; }
          .summary-row.total { font-size: 18px; font-weight: 700; color: #16a34a; border-top: 2px solid #e5e7eb; padding-top: 15px; margin-top: 5px; }
          .discount { color: #dc2626; }
          .footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid #f3f4f6; text-align: center; font-size: 14px; color: #6b7280; }
          @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo-container">
            <img src="${window.location.origin}/logo.png" alt="Vaddadi Pickles" class="logo" />
            <div class="brand">
              <h1>Vaddadi Pickles</h1>
              <p>Authentic Homemade Pickles<br>Sujathanagar, Visakhapatnam, Andhra Pradesh - 530051</p>
            </div>
          </div>
          <div class="invoice-title">
            <h2>INVOICE</h2>
            <p>#INV-${sanitizeHtml(order.id).slice(-8).toUpperCase()}</p>
          </div>
        </div>

        <div class="details-grid">
          <div class="detail-box">
            <h3>Billed To</h3>
            <p><strong>${sanitizeHtml(order.userName)}</strong><br>${sanitizeHtml(order.userEmail)}<br>${sanitizeHtml(formatPhoneNumber(order.userPhone))}</p>
          </div>
          <div class="detail-box">
            <h3>Shipped To</h3>
            <p>
              ${sanitizeHtml(addr3.line1)}<br>
              ${addr3.line2 ? `${sanitizeHtml(addr3.line2)}<br>` : ''}
              ${addr3.line3 ? `${sanitizeHtml(addr3.line3)}<br>` : ''}
              PIN: ${sanitizeHtml(order.address.pincode)}${order.address.postOffice ? ` (${sanitizeHtml(order.address.postOffice).toUpperCase()})` : ''}
            </p>
          </div>
          <div class="detail-box">
            <h3>Order Details</h3>
            <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}<br><strong>Order ID:</strong> ${sanitizeHtml(order.id)}<br><strong>Payment:</strong> ${sanitizeHtml(order.paymentMethod).toUpperCase()}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <div class="summary">
          <div class="summary-row">
            <span>Subtotal</span>
            <span>₹${order.total}</span>
          </div>
          ${order.discount > 0 ? `
          <div class="summary-row discount">
            <span>Discount (${order.couponCode})</span>
            <span>-₹${order.discount}</span>
          </div>` : ''}
          <div class="summary-row">
            <span>Shipping</span>
            <span>${order.total >= 500 ? 'Free' : '₹50'}</span>
          </div>
          <div class="summary-row total">
            <span>Grand Total</span>
            <span>₹${order.finalAmount}</span>
          </div>
        </div>

        <div class="footer">
          <p>Thank you for your business!<br>For any inquiries, WhatsApp us at <strong>8008129309</strong></p>
        </div>
        <script>window.print();</script>
      </body>
      </html>
    `;

    invoiceWindow.document.write(invoiceHtml);
    invoiceWindow.document.close();
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <Package className="mx-auto text-gray-300 mb-4" size={80} />
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Please Sign In</h2>
        <p className="text-gray-600 mb-6">Sign in to view your orders</p>
        <Link to="/login" className="inline-block bg-green-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-green-700 transition">
          Sign In
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600 mx-auto mb-4" />
        <p className="text-gray-500">Loading your orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <Package className="mx-auto text-gray-300 mb-4" size={80} />
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">No Orders Yet</h2>
        <p className="text-gray-600 mb-6">You haven't placed any orders yet</p>
        <Link to="/products" className="inline-block bg-green-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-green-700 transition">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">My Orders</h1>
      <p className="text-gray-500 mb-8">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>

      <div className="space-y-3">
        {orders.map((order) => {
          const status = statusConfig[order.status];
          const StatusIcon = status.icon;
          const isExpanded = expandedOrderId === order.id;

          return (
            <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transition-shadow hover:shadow-md">

              {/* ── Collapsed Header (always visible) ── */}
              <button
                className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 group"
                onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
              >
                {/* Left: order preview images + name */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="flex -space-x-2">
                    {order.items.slice(0, 3).map((item, i) => (
                      <div
                        key={i}
                        className="w-10 h-10 rounded-full bg-gray-50 border-2 border-white flex items-center justify-center overflow-hidden flex-shrink-0"
                      >
                        <ProductImage image={item.product.image} name={item.product.name} />
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="w-10 h-10 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs text-gray-600 font-semibold flex-shrink-0">
                        +{order.items.length - 3}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400 font-mono truncate">#{order.id.slice(-8).toUpperCase()}</p>
                    <p className="text-sm text-gray-600 truncate">
                      {order.items.map(i => i.product.name).join(', ')}
                    </p>
                  </div>
                </div>

                {/* Middle: date */}
                <div className="hidden sm:block text-center flex-shrink-0">
                  <p className="text-xs text-gray-400">Date</p>
                  <p className="text-sm font-medium text-gray-700">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>

                {/* Right: amount + status + chevron */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Total Paid</p>
                    <p className="text-base font-bold text-gray-800">₹{order.finalAmount}</p>
                  </div>
                  <div className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${status.color}`}>
                    <StatusIcon size={14} />
                    {status.label}
                  </div>
                  {isExpanded ? (
                    <ChevronUp size={18} className="text-gray-400 group-hover:text-gray-600 transition-transform" />
                  ) : (
                    <ChevronDown size={18} className="text-gray-400 group-hover:text-gray-600 transition-transform" />
                  )}
                </div>
              </button>

              {/* ── Expanded Details ── */}
              {isExpanded && (
                <div className="border-t border-gray-100 px-5 py-5 space-y-5">

                  {/* Status badge (mobile) */}
                  <div className={`md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${status.color}`}>
                    <StatusIcon size={14} />
                    {status.label}
                  </div>

                  {/* Items list */}
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Items Ordered</h4>
                    <div className="space-y-2">
                      {order.items.map((item, index) => (
                        <div
                          key={`${item.product.id}-${item.variant.weight}-${index}`}
                          className="flex items-center gap-3 bg-gray-50 rounded-lg px-4 py-2.5"
                        >
                          <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                            <ProductImage image={item.product.image} name={item.product.name} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-800 text-sm truncate">{item.product.name}</p>
                            <p className="text-xs text-gray-500">
                              {item.variant.weight} × {item.quantity}
                              {item.noGarlic && <span className="ml-2 bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full text-[10px]">No Garlic</span>}
                              {item.isFreeGift && (
                                <span className="ml-2 bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full text-[10px]">
                                  🎁 Free Gift
                                </span>
                              )}
                            </p>
                          </div>
                          <p className="font-semibold text-gray-800 text-sm flex-shrink-0">
                            {item.isFreeGift ? (
                              <span className="text-green-700 font-bold">FREE</span>
                            ) : (
                              `₹${item.variant.price * item.quantity}`
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                    {/* Price summary */}
                    <div className="mt-3 border-t pt-3 space-y-1 text-sm text-right">
                      {order.discount > 0 && (
                        <p className="text-green-600">Discount ({order.couponCode}): -₹{order.discount}</p>
                      )}
                      <p className="font-bold text-base text-gray-800">Total Paid: ₹{order.finalAmount}</p>
                    </div>
                  </div>

                  {/* Order Progress */}
                  <div>
                    <h4 className="text-sm font-semibold text-stone-800 mb-3">Order Progress</h4>
                    {order.status === 'cancelled' ? (
                      <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-semibold">
                        <XCircle size={18} />
                        <span>This order was cancelled.</span>
                      </div>
                    ) : (
                      <div className="relative pt-1">
                        {(() => {
                          const steps = ['Ordered', 'Payment', 'Processing', 'Shipped', 'Delivered'];
                          const statusOrder: Order['status'][] = ['payment_pending', 'payment_approved', 'processing', 'shipped', 'delivered'];
                          const stepIndex = Math.max(0, statusOrder.indexOf(order.status));
                          const progressPct = (stepIndex / (steps.length - 1)) * 100;
                          return (
                            <>
                              <div className="absolute top-5 left-[10%] right-[10%] h-0.5 bg-stone-200">
                                <div
                                  className="h-full bg-[#1B4332] transition-all duration-500"
                                  style={{ width: `${progressPct}%` }}
                                />
                              </div>
                              <div className="relative flex justify-between">
                                {steps.map((step, i) => {
                                  const isCompleted = i <= stepIndex;
                                  const isCurrent = i === stepIndex;
                                  return (
                                    <div key={step} className="flex flex-col items-center flex-1">
                                      <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                                          isCompleted
                                            ? 'bg-[#1B4332] text-amber-200'
                                            : 'bg-stone-200 text-stone-500'
                                        } ${isCurrent ? 'ring-4 ring-amber-200' : ''}`}
                                      >
                                        {isCompleted ? <CheckCircle size={15} /> : i + 1}
                                      </div>
                                      <p
                                        className={`text-[11px] mt-1.5 text-center font-medium ${
                                          isCompleted ? 'text-[#1B4332] font-semibold' : 'text-stone-400'
                                        }`}
                                      >
                                        {step}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  {/* Tracking */}
                  {order.trackingId && order.carrier && (
                    <div className="flex items-center gap-4 bg-blue-50 px-4 py-3 rounded-lg border border-blue-100">
                      {['uber', 'ola', 'rapido', 'swiggy', 'dunzo', 'bike'].some(bike => order.carrier?.toLowerCase().includes(bike)) ? (
                        <div className="flex-1">
                          <p className="text-xs text-blue-600 font-semibold uppercase">{order.carrier} OTP</p>
                          <p className="font-mono font-bold text-blue-900 text-2xl tracking-[0.25em] mt-1">{order.trackingId}</p>
                          <p className="text-xs text-blue-700 mt-1">Share this OTP with the delivery partner to receive your parcel.</p>
                        </div>
                      ) : (
                        <>
                          <div>
                            <p className="text-xs text-blue-600 font-semibold uppercase">{order.carrier} Tracking</p>
                            <p className="font-mono font-medium text-blue-800 text-sm tracking-wide">{order.trackingId}</p>
                          </div>
                          <a
                            href={getTrackingUrl(order.carrier, order.trackingId)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-auto flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm flex-shrink-0"
                          >
                            <Truck size={16} />
                            Track
                          </a>
                        </>
                      )}
                    </div>
                  )}

                  {/* Delivery + Payment info */}
                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-700 mb-1">Delivery Address</h4>
                      {(() => {
                        const addr3 = getAddress3Lines(order.address);
                        return (
                          <div className="text-gray-700 font-medium leading-relaxed">
                            <p>{addr3.line1}</p>
                            {addr3.line2 && <p>{addr3.line2}</p>}
                            {addr3.line3 && <p>{addr3.line3}</p>}
                            <p className="font-semibold text-gray-900">PIN: {order.address.pincode}</p>
                          </div>
                        );
                      })()}
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-700 mb-1">Payment</h4>
                      <p className="text-gray-600 leading-relaxed">
                        Method: {order.paymentMethod?.toUpperCase()}<br />
                        Txn ID: {order.transactionId || '—'}<br />
                        Status: <span className={order.paymentStatus === 'approved' ? 'text-green-600 font-medium' : 'text-yellow-600 font-medium'}>
                          {order.paymentStatus?.toUpperCase()}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      onClick={() => handleReorder(order)}
                      className="flex items-center gap-2 px-4 py-2 bg-[#1B4332] text-amber-50 rounded-xl hover:bg-[#2D6A4F] transition text-sm font-semibold shadow-sm"
                    >
                      <RotateCcw size={15} />
                      Reorder
                    </button>
                    <button
                      onClick={() => printInvoice(order)}
                      className="flex items-center gap-2 px-4 py-2 border border-stone-300 text-stone-700 rounded-xl hover:bg-[#FAF6F0] transition text-sm font-medium"
                    >
                      <Printer size={15} />
                      Invoice
                    </button>
                    <a
                      href={generateWhatsAppMessage(order)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-[#25D366] text-[#0E2417] font-semibold rounded-xl hover:bg-[#1EB958] transition text-sm"
                    >
                      <MessageCircle size={15} />
                      WhatsApp Support
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
