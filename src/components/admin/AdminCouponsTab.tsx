import { Dispatch, SetStateAction } from 'react';
import { Trash2 } from 'lucide-react';
import { Coupon } from '@/types';

interface AdminCouponsTabProps {
  coupons: Coupon[];
  newCoupon: Partial<Coupon>;
  setNewCoupon: Dispatch<SetStateAction<Partial<Coupon>>>;
  handleAddCoupon: () => void;
  toggleCoupon: (code: string) => void;
  deleteCoupon: (code: string) => void;
  onRequestConfirm: (opts: {
    title: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => void;
  }) => void;
}

export function AdminCouponsTab({
  coupons,
  newCoupon,
  setNewCoupon,
  handleAddCoupon,
  toggleCoupon,
  deleteCoupon,
  onRequestConfirm,
}: AdminCouponsTabProps) {
  return (
    <div className="space-y-6">
      {/* Add Coupon */}
      <div className="bg-white rounded-xl shadow-md p-4 md:p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Coupon</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="Coupon Code"
            value={newCoupon.code || ''}
            onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
          />
          <input
            type="number"
            placeholder="Discount"
            value={newCoupon.discount ?? 0}
            onChange={(e) => setNewCoupon({ ...newCoupon, discount: Number(e.target.value) })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
          />
          <select
            value={newCoupon.type || 'percentage'}
            onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value as 'percentage' | 'fixed' })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (₹)</option>
          </select>
          <input
            type="number"
            placeholder="Min Order"
            value={newCoupon.minOrder ?? 0}
            onChange={(e) => setNewCoupon({ ...newCoupon, minOrder: Number(e.target.value) })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 text-sm"
          />
          <button
            onClick={handleAddCoupon}
            className="bg-[#1B4332] text-amber-50 px-4 py-2 rounded-lg hover:bg-[#2D6A4F] transition font-semibold text-sm"
          >
            Add Coupon
          </button>
        </div>
      </div>

      {/* Coupon List */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="hidden md:block">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-left text-gray-600">
                <th className="px-6 py-3">Code</th>
                <th className="px-6 py-3">Discount</th>
                <th className="px-6 py-3">Min Order</th>
                <th className="px-6 py-3 text-center">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.code} className="border-t hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-mono font-bold">{coupon.code}</td>
                  <td className="px-6 py-4">
                    {coupon.type === 'percentage' ? `${coupon.discount}%` : `₹${coupon.discount}`}
                  </td>
                  <td className="px-6 py-4">₹{coupon.minOrder}</td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        coupon.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {coupon.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => toggleCoupon(coupon.code)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium ${
                          coupon.active
                            ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {coupon.active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() =>
                          onRequestConfirm({
                            title: 'Delete Coupon',
                            message: `Are you sure you want to delete coupon ${coupon.code}?`,
                            confirmLabel: 'Delete',
                            onConfirm: () => deleteCoupon(coupon.code),
                          })
                        }
                        className="p-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition"
                        title="Delete Coupon"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Coupon Cards */}
        <div className="md:hidden divide-y">
          {coupons.map((coupon) => (
            <div key={coupon.code} className="p-4 flex justify-between items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-bold text-gray-800">{coupon.code}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] ${
                      coupon.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {coupon.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  {coupon.type === 'percentage' ? `${coupon.discount}%` : `₹${coupon.discount}`} off • Min. ₹{coupon.minOrder}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleCoupon(coupon.code)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                    coupon.active ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                  }`}
                >
                  {coupon.active ? 'Stop' : 'Start'}
                </button>
                <button
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Delete Coupon',
                      message: `Are you sure you want to delete coupon ${coupon.code}?`,
                      confirmLabel: 'Delete',
                      onConfirm: () => deleteCoupon(coupon.code),
                    })
                  }
                  className="px-2 py-1.5 bg-red-100 text-red-700 rounded-lg"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
