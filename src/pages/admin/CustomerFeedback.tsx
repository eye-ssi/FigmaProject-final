import { StoreAccess, useStoreInbox } from '@/lib/useStoreInbox';
import { supabase } from '@/lib/supabase';
import { useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import {
  CustomerInquiry,
  CustomerReview,
  getReviews,
} from '@/lib/feedbackService';

export function CustomerFeedback() {
  const [activeTab, setActiveTab] = useState<'inquiries' | 'reviews'>('inquiries');
  const { inquiries, state, refresh } = useStoreInbox();
  const [replyError, setReplyError] = useState('');
  const [reviews] = useState<CustomerReview[]>(() => getReviews());

  const [replyTarget, setReplyTarget] = useState<CustomerInquiry | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    if (!supabase) return;
    const { error } = await supabase.rpc('portal_reply', {
      token: sessionStorage.getItem('store_session'), inquiry_id: replyTarget.id, reply: replyText.trim()
    });
    if (error) { setReplyError('Reply could not be saved. Refresh and try again.'); return; }
    setReplyError('');
    await refresh();
    setReplyTarget(null);
    setReplyText('');
  };

  return (
    <AdminLayout>
      <StoreAccess state={state} />{replyError && <p role="alert">{replyError}</p>}
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#221C1A]">Customer Feedback</h1>
          <p className="text-xs text-[#6B5D54] mt-1">
            Questions and honest reviews deserve thoughtful replies.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[#EBE5DF] pb-3">
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'inquiries'
                ? 'bg-[#B86544] text-white shadow-xs'
                : 'bg-white border border-[#EBE5DF] text-stone-600 hover:bg-[#FAF7F2]'
            }`}
          >
            Inquiries ({inquiries.length})
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'reviews'
                ? 'bg-[#B86544] text-white shadow-xs'
                : 'bg-white border border-[#EBE5DF] text-stone-600 hover:bg-[#FAF7F2]'
            }`}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        {/* Inquiries Tab */}
        {activeTab === 'inquiries' && (
          <div className="space-y-3">
            {inquiries.map((inq) => (
              <div
                key={inq.id}
                className="bg-white rounded-2xl border border-[#EBE5DF] p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-[#221C1A]">{inq.customer}</span>
                    {inq.product && (
                      <span className="ml-2 text-xs text-[#B86544] font-medium">
                        · {inq.product}
                      </span>
                    )}
                    <p className="text-[11px] text-stone-400 mt-0.5">{inq.date}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        inq.status === 'Open'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {inq.status}
                    </span>
                    {inq.status === 'Open' && (
                      <button
                        onClick={() => {
                          setReplyTarget(inq);
                          setReplyText('');
                        }}
                        className="px-3 py-1 rounded-lg bg-[#B86544] text-white text-xs font-semibold hover:bg-[#a05537]"
                      >
                        Reply
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-xs text-stone-700">{inq.message}</p>

                {inq.status === 'Replied' && inq.replyText && (
                  <div className="bg-[#FAF7F2] rounded-xl p-3 border border-[#EBE5DF] text-xs">
                    <p className="font-semibold text-[#221C1A]">
                      Reply by {inq.repliedBy} ({inq.repliedAt}):
                    </p>
                    <p className="text-stone-600 mt-1">{inq.replyText}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-2xl border border-[#EBE5DF] p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-bold text-[#221C1A]">{rev.customer}</span>
                    <span className="ml-2 text-xs text-[#B86544] font-medium">
                      · {rev.product}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-amber-500">
                    {'★'.repeat(rev.rating)}
                    {'☆'.repeat(5 - rev.rating)} ({rev.rating}/5)
                  </span>
                </div>
                <p className="text-xs text-stone-700">{rev.comment}</p>
                <p className="text-[11px] text-stone-400">{rev.date}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reply Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSendReply}
            className="bg-white rounded-2xl border border-[#EBE5DF] p-6 w-full max-w-md space-y-4"
          >
            <h3 className="text-base font-bold text-[#221C1A]">
              Reply to {replyTarget.customer}
            </h3>
            <p className="text-xs text-stone-500 bg-[#FAF7F2] p-3 rounded-xl border border-[#EBE5DF]">
              {replyTarget.message}
            </p>
            <textarea
              required
              rows={4}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your reply..."
              className="w-full px-3.5 py-2 rounded-xl border border-[#EBE5DF] text-xs focus:outline-none focus:ring-1 focus:ring-[#B86544]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#EBE5DF] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#B86544] text-white text-xs font-semibold"
              >
                Send Reply
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}

export default CustomerFeedback;
