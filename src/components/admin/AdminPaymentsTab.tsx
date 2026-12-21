import { CheckCircle, XCircle } from 'lucide-react';
import { Order } from '@/types';
import { formatPhoneNumber } from '@/utils';

interface AdminPaymentsTabProps {
  orders: Order[];
  updatePaymentStatus: (orderId: string, status: Order['paymentStatus']) => void;
  sendWhatsAppUpdate: (order: Order, status: string) => void;
  onRequestConfirm: (opts: {
    title: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => void;
  }) => void;
}

export function AdminPaymentsTab({
  orders,
  updatePaymentStatus,
  sendWhatsAppUpdate,
  onRequestConfirm,
}: AdminPaymentsTabProps) {
  const pendingOrders = orders.filter((o) => o.paymentStatus === 'awaiting_approval');

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment Approvals</h2>
      {pendingOrders.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <CheckCircle className="mx-auto text-green-300 mb-4" size={60} />
          <p className="text-gray-500">No pending payment approvals</p>
        </div>
      ) : (
        pendingOrders.map((order) => (
          <div key={order.id} className="bg-white rounded-xl shadow-md p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="font-mono font-bold text-gray-800">{order.id}</p>
                <p className="text-sm text-gray-500">
                  {order.userName} • {formatPhoneNumber(order.userPhone)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">Transaction ID</p>
                <p className="font-mono font-bold text-blue-600">{order.transactionId}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">Amount</p>
                <p className="text-xl font-bold text-green-700">₹{order.finalAmount}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">Method</p>
                <p className="font-medium uppercase">{order.paymentMethod}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <button
                  onClick={() => {
                    updatePaymentStatus(order.id, 'approved');
                    sendWhatsAppUpdate(order, 'payment_approved');
                  }}
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex-1 sm:flex-none"
                >
                  <CheckCircle size={18} />
                  Approve
                </button>
                <button
                  onClick={() =>
                    onRequestConfirm({
                      title: 'Reject Payment',
                      message: 'Reject this payment and mark the order as cancelled?',
                      confirmLabel: 'Reject & Cancel',
                      onConfirm: () => {
                        updatePaymentStatus(order.id, 'rejected');
                        sendWhatsAppUpdate(order, 'cancelled');
                      },
                    })
                  }
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex-1 sm:flex-none"
                >
                  <XCircle size={18} />
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
