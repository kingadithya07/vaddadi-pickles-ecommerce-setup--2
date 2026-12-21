import { SiteFeedback } from '@/types';
import { useStore } from '@/store';

interface AdminFeedbackTabProps {
  siteFeedbacks: SiteFeedback[];
  typingStatus: Record<string, string | null | undefined>;
  broadcastTyping: (feedbackId: string, sender: 'admin' | 'customer') => void;
  updateFeedbackStatus: (id: string, status: SiteFeedback['status']) => void;
}

export function AdminFeedbackTab({
  siteFeedbacks,
  typingStatus,
  broadcastTyping,
  updateFeedbackStatus,
}: AdminFeedbackTabProps) {
  const sorted = [...siteFeedbacks].sort((a, b) => {
    const order = { new: 0, read: 1, resolved: 2 };
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="space-y-6">
      <h2 className="text-xl md:text-2xl font-bold text-gray-800">Customer Feedback</h2>

      {sorted.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-500">
          No feedback received yet.
        </div>
      ) : (
        <div className="grid gap-6">
          {sorted.map((feedback) => (
            <div
              key={feedback.id}
              className="bg-white rounded-xl shadow-sm p-6 flex flex-col gap-4 border border-gray-100"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-100 pb-4">
                <div className="space-y-1">
                  <h3 className="font-bold text-lg text-gray-800">{feedback.name}</h3>
                  <p className="text-sm text-gray-500">{feedback.email}</p>
                </div>
                <form
                  className="flex items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const val = (e.currentTarget.elements.namedItem('status') as HTMLSelectElement).value;
                    updateFeedbackStatus(feedback.id, val as SiteFeedback['status']);
                  }}
                >
                  <select
                    name="status"
                    defaultValue={feedback.status}
                    className={`text-sm rounded-lg px-3 py-1.5 border font-medium outline-none ${
                      feedback.status === 'new'
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : feedback.status === 'read'
                        ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
                        : 'bg-green-50 text-green-700 border-green-200'
                    }`}
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button
                    type="submit"
                    className="bg-gray-800 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gray-700 transition"
                  >
                    Save
                  </button>
                </form>
              </div>

              {feedback.status !== 'resolved' && (
                <>
                  <div
                    id={`admin-chat-${feedback.id}`}
                    className="space-y-3 bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto"
                  >
                    {feedback.conversation ? (
                      feedback.conversation.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex flex-col ${msg.sender === 'admin' ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-xl px-4 py-2 ${
                              msg.sender === 'admin'
                                ? 'bg-[#1B4332] text-amber-50'
                                : 'bg-white text-gray-800 shadow-sm border border-gray-100'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                          </div>
                          <span className="text-[10px] text-gray-400 mt-1">
                            {msg.sender === 'admin' ? 'You' : feedback.name} •{' '}
                            {new Date(msg.timestamp).toLocaleString()}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="flex flex-col items-start">
                        <div className="max-w-[80%] rounded-xl px-4 py-2 bg-white text-gray-800 shadow-sm border border-gray-100">
                          <p className="text-sm whitespace-pre-wrap">{feedback.message}</p>
                        </div>
                        <span className="text-[10px] text-gray-400 mt-1">
                          {feedback.name} • {new Date(feedback.createdAt).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>

                  <form
                    className="mt-2 flex gap-2"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const input = e.currentTarget.elements.namedItem('reply') as HTMLInputElement;
                      if (input.value.trim()) {
                        await useStore.getState().addFeedbackReply(feedback.id, input.value.trim(), 'admin');
                        input.value = '';
                      }
                    }}
                  >
                    <input
                      type="text"
                      name="reply"
                      placeholder="Reply to customer..."
                      className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                      required
                      onChange={() => broadcastTyping(feedback.id, 'admin')}
                      onFocus={() => {
                        setTimeout(() => {
                          const el = document.getElementById(`admin-chat-${feedback.id}`);
                          if (el) el.scrollTop = el.scrollHeight;
                        }, 300);
                      }}
                    />
                    <button
                      type="submit"
                      className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-700 transition"
                    >
                      Reply
                    </button>
                  </form>
                  {typingStatus[feedback.id] === 'customer' && (
                    <p className="text-[10px] text-gray-500 italic mt-1 ml-2">Customer is typing...</p>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
