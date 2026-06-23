"use client";
import { useState } from "react";
import { Star, MessageSquare, ThumbsUp, ThumbsDown, Minus, Send, X } from "lucide-react";
import { reviews as initialReviews, type Review, vendor } from "@/lib/mock-data";
import { timeAgo } from "@/lib/utils";

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  const avg = (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1);
  const dist = [5,4,3,2,1].map(s => ({ star: s, count: reviews.filter(r => r.rating === s).length }));

  const filtered = reviews.filter(r => {
    if (filter === "positive") return r.sentiment === "positive";
    if (filter === "neutral")  return r.sentiment === "neutral";
    if (filter === "negative") return r.sentiment === "negative";
    if (filter === "pending")  return !r.reply;
    return true;
  });

  function submitReply(id: string) {
    const text = replyText[id]?.trim();
    if (!text) return;
    setReviews(p => p.map(r => r.id === id ? { ...r, reply: text } : r));
    setReplyText(p => ({ ...p, [id]: "" }));
    setReplyingTo(null);
  }

  const sentimentIcon = (s: string) => {
    if (s === "positive") return <ThumbsUp size={12} className="text-emerald-600" />;
    if (s === "negative") return <ThumbsDown size={12} className="text-red-500" />;
    return <Minus size={12} className="text-gray-400" />;
  };

  return (
    <div className="space-y-5 max-w-[1100px]">

      {/* Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Rating summary */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col items-center justify-center">
          <div className="text-6xl font-black text-gray-900">{avg}</div>
          <div className="flex gap-0.5 mt-2">
            {[1,2,3,4,5].map(i => (
              <span key={i} className={`text-2xl ${i <= Math.round(Number(avg)) ? "text-amber-400" : "text-gray-200"}`}>★</span>
            ))}
          </div>
          <div className="text-xs text-gray-400 mt-1">{reviews.length} reviews total</div>
        </div>

        {/* Star distribution */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="text-sm font-bold text-gray-900 mb-3">Rating Breakdown</div>
          <div className="space-y-2">
            {dist.map(d => (
              <div key={d.star} className="flex items-center gap-2">
                <span className="text-xs text-gray-500 w-3">{d.star}</span>
                <span className="text-amber-400 text-xs">★</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full transition-all"
                    style={{ width: `${reviews.length ? (d.count / reviews.length) * 100 : 0}%` }} />
                </div>
                <span className="text-xs text-gray-500 w-4 text-right">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sentiment */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="text-sm font-bold text-gray-900 mb-3">Sentiment Split</div>
          <div className="space-y-3">
            {[
              { label:"Positive", count:reviews.filter(r=>r.sentiment==="positive").length, color:"bg-emerald-500", bg:"bg-emerald-50", tc:"text-emerald-700" },
              { label:"Neutral",  count:reviews.filter(r=>r.sentiment==="neutral").length,  color:"bg-gray-400",   bg:"bg-gray-50",    tc:"text-gray-600"   },
              { label:"Negative", count:reviews.filter(r=>r.sentiment==="negative").length, color:"bg-red-500",    bg:"bg-red-50",     tc:"text-red-700"    },
            ].map(s => (
              <div key={s.label} className={`flex items-center justify-between ${s.bg} rounded-xl px-3 py-2`}>
                <span className={`text-xs font-bold ${s.tc}`}>{s.label}</span>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-20 bg-white/50 rounded-full overflow-hidden">
                    <div className={`h-full ${s.color} rounded-full`} style={{ width:`${(s.count/reviews.length)*100}%` }} />
                  </div>
                  <span className={`text-xs font-bold ${s.tc}`}>{s.count}</span>
                </div>
              </div>
            ))}
            <div className="text-xs text-amber-600 font-semibold bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 flex justify-between">
              <span>Pending Replies</span>
              <span>{reviews.filter(r=>!r.reply).length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {[
            { key:"all",      label:`All (${reviews.length})` },
            { key:"positive", label:`Positive (${reviews.filter(r=>r.sentiment==="positive").length})` },
            { key:"neutral",  label:`Neutral (${reviews.filter(r=>r.sentiment==="neutral").length})` },
            { key:"negative", label:`Negative (${reviews.filter(r=>r.sentiment==="negative").length})` },
            { key:"pending",  label:`Need Reply (${reviews.filter(r=>!r.reply).length})` },
          ].map(t => (
            <button key={t.key} onClick={() => setFilter(t.key)}
              className={`px-5 py-3.5 text-xs font-bold whitespace-nowrap border-b-2 transition-all ${
                filter === t.key ? "border-purple-600 text-purple-700 bg-purple-50/50" : "border-transparent text-gray-500 hover:text-gray-700"
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-gray-50">
          {filtered.map(r => (
            <div key={r.id} className="p-5 hover:bg-gray-50/30 transition-colors">
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {r.customer.split(" ").map(n=>n[0]).join("").slice(0,2)}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Header */}
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900">{r.customer}</span>
                      {sentimentIcon(r.sentiment)}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex">
                        {[1,2,3,4,5].map(i=>(
                          <span key={i} className={`text-base ${i<=r.rating?"text-amber-400":"text-gray-200"}`}>★</span>
                        ))}
                      </div>
                      <span className="text-xs text-gray-400">{timeAgo(r.createdAt)}</span>
                      <span className="text-xs text-gray-400">Order #{r.orderId}</span>
                    </div>
                  </div>

                  {/* Comment */}
                  <p className="text-sm text-gray-700 mt-2 leading-relaxed">{r.comment}</p>

                  {/* Existing reply */}
                  {r.reply && (
                    <div className="mt-3 ml-0 bg-purple-50 border border-purple-100 rounded-xl p-3.5">
                      <div className="flex items-center gap-2 mb-1">
                        <MessageSquare size={12} className="text-purple-600" />
                        <span className="text-xs font-bold text-purple-700">{vendor.name} (You)</span>
                      </div>
                      <p className="text-xs text-gray-700 leading-relaxed">{r.reply}</p>
                    </div>
                  )}

                  {/* Reply input */}
                  {replyingTo === r.id ? (
                    <div className="mt-3 flex gap-2">
                      <textarea
                        className="flex-1 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50 transition-all resize-none"
                        rows={2}
                        placeholder="Write a reply to this customer..."
                        value={replyText[r.id] ?? ""}
                        onChange={e => setReplyText(p => ({ ...p, [r.id]: e.target.value }))}
                      />
                      <div className="flex flex-col gap-1.5">
                        <button onClick={() => submitReply(r.id)}
                          className="bg-purple-700 hover:bg-purple-800 text-white px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-bold">
                          <Send size={12}/> Reply
                        </button>
                        <button onClick={() => setReplyingTo(null)}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 text-xs font-semibold">
                          <X size={12}/> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    !r.reply && (
                      <button onClick={() => setReplyingTo(r.id)}
                        className="mt-2 flex items-center gap-1.5 text-xs text-purple-600 font-semibold hover:underline">
                        <MessageSquare size={12}/> Reply to this review
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <div className="text-4xl mb-3">⭐</div>
              <div className="text-sm font-semibold text-gray-400">No reviews in this category</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
