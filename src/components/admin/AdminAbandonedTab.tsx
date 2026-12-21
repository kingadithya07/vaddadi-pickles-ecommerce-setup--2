import { ShoppingCart as CartIcon, Trash2 } from 'lucide-react';
import { AbandonedCart } from '@/types';
import toast from 'react-hot-toast';

const getAbandonedItemPrice = (item: any): number => {
  if (item?.variant?.price != null && !isNaN(Number(item.variant.price))) return Number(item.variant.price);
  if (item?.price != null && !isNaN(Number(item.price))) return Number(item.price);
  if (item?.product?.price != null && !isNaN(Number(item.product.price))) return Number(item.product.price);
  return 0;
};

const getAbandonedItemQty = (item: any): number => {
  const q = Number(item?.quantity);
  return isNaN(q) || q <= 0 ? 1 : q;
};

const getAbandonedItemName = (item: any): string => {
  return item?.product?.name || item?.name || item?.title || 'Pickle Item';
};

const getAbandonedItemWeight = (item: any): string => {
  return item?.variant?.weight || item?.weight || '';
};

interface AdminAbandonedTabProps {
  abandonedCarts: AbandonedCart[];
  fetchAbandonedCarts: () => void;
  clearAbandonedCart: (id: string) => void;
  onRequestConfirm: (opts: {
    title: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => void;
  }) => void;
}

export function AdminAbandonedTab({
  abandonedCarts,
  fetchAbandonedCarts,
  clearAbandonedCart,
  onRequestConfirm,
}: AdminAbandonedTabProps) {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="p-4 md:p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-gray-800 flex items-center gap-2">
            <CartIcon className="text-orange-500" />
            Abandoned Carts
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Customers who added items to their cart but haven't placed an order yet.
          </p>
        </div>
        <button
          onClick={() => {
            fetchAbandonedCarts();
            toast.success('Abandoned carts refreshed');
          }}
          className="text-xs bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg transition font-medium shadow-sm"
        >
          Refresh
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
              <th className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Items in Cart</th>
              <th className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Cart Total</th>
              <th className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Last Updated</th>
              <th className="px-4 md:px-6 py-3 md:py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {abandonedCarts.map((cartInfo) => {
              const items = (Array.isArray(cartInfo?.cart) ? cartInfo.cart : []).filter(Boolean);
              const cartTotal = items.reduce(
                (sum, item) => sum + getAbandonedItemPrice(item) * getAbandonedItemQty(item),
                0
              );

              const handleRemind = () => {
                const phoneDigits = String(cartInfo?.phone || '').replace(/\D/g, '');
                const formattedPhone = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
                if (!formattedPhone) {
                  toast.error('No phone number found for this customer');
                  return;
                }

                const itemsList = items
                  .map((item) => {
                    const name = getAbandonedItemName(item);
                    const weight = getAbandonedItemWeight(item);
                    const qty = getAbandonedItemQty(item);
                    return `- ${name}${weight ? ` (${weight})` : ''} x${qty}`;
                  })
                  .join('\n');

                const customerName = cartInfo?.name || 'Customer';
                const msg = `Hi ${customerName}, you left some delicious pickles in your cart! 🥒\n\nComplete your order now at ${window.location.origin}/cart to get them delivered to you.\n\nItems:\n${itemsList || '- Selected pickles'}\n\nTotal: ₹${cartTotal}\n\n🌟 *Refer & Earn*: Did you know you can earn money by referring our products? Check your Affiliate Dashboard in your profile to share your link and get a 10% lifelong commission!`;
                window.open(`https://wa.me/${formattedPhone}?text=${encodeURIComponent(msg)}`, '_blank');
              };

              const itemNames = items.map((i) => getAbandonedItemName(i)).filter(Boolean).join(', ');
              const hasPhone = Boolean(String(cartInfo?.phone || '').replace(/\D/g, ''));

              return (
                <tr key={cartInfo.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 md:px-6 py-4">
                    <div className="font-medium text-gray-900 flex items-center gap-2">
                      {cartInfo.name}
                      {!hasPhone && (
                        <span className="text-[10px] bg-amber-100 text-amber-700 font-medium px-2 py-0.5 rounded-full">
                          Demo / No Phone
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">{cartInfo.phone}</div>
                    <div className="text-[11px] text-gray-400 font-mono mt-0.5">
                      ID: {cartInfo.id.slice(0, 8)}...
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="text-sm text-gray-600">{items.length} item(s)</div>
                    <div className="text-xs text-gray-500 max-w-[200px] truncate" title={itemNames}>
                      {itemNames || 'Items'}
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <span className="font-bold text-gray-900">₹{cartTotal}</span>
                  </td>
                  <td className="px-4 md:px-6 py-4 text-sm text-gray-600">
                    {cartInfo.updatedAt ? new Date(cartInfo.updatedAt).toLocaleString() : 'N/A'}
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="flex items-center gap-2">
                      {hasPhone ? (
                        <button
                          onClick={handleRemind}
                          className="bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-sm font-medium hover:bg-green-200 transition"
                        >
                          Send Reminder
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400 italic">No phone</span>
                      )}
                      <button
                        onClick={() =>
                          onRequestConfirm({
                            title: 'Delete Abandoned Cart',
                            message: `Delete / clear this abandoned cart for ${cartInfo.name}?`,
                            confirmLabel: 'Delete',
                            onConfirm: () => clearAbandonedCart(cartInfo.id),
                          })
                        }
                        title="Delete this demo/abandoned cart"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {abandonedCarts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No abandoned carts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
