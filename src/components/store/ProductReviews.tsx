"use client";

import React, { useEffect, useState } from "react";
import { Star, CheckCircle2, AlertCircle, Loader2, MessageSquarePlus } from "lucide-react";

interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedOrder?: boolean;
  createdAt: string;
}

export default function ProductReviews({
  productId,
  productTitle,
}: {
  productId: string;
  productTitle: string;
}) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`)
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        setReviews(Array.isArray(d.reviews) ? d.reviews : []);
        setAvgRating(typeof d.averageRating === "number" ? d.averageRating : 0);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, authorName, rating, title, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit review.");
      setStatus({ type: "ok", text: data.message || "Review submitted for approval." });
      setAuthorName("");
      setTitle("");
      setComment("");
      setRating(5);
    } catch (err) {
      setStatus({ type: "err", text: err instanceof Error ? err.message : "Failed to submit review." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#e5d4ba] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f2e8d7] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#986530]">Verified Feedback</p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-[#590f1e]">Customer Reviews</h2>
          {reviews.length > 0 && (
            <div className="mt-1.5 flex items-center gap-2 text-sm text-[#58443b]">
              <span className="inline-flex items-center gap-0.5 text-[#C18A32]">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${s <= Math.round(avgRating) ? "fill-[#C18A32]" : "text-[#e5d4ba]"}`}
                  />
                ))}
              </span>
              <strong>{avgRating.toFixed(1)}</strong>
              <span>({reviews.length} {reviews.length === 1 ? "review" : "reviews"})</span>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-md border border-[#C18A32] bg-[#fffaf0] px-4 py-2 text-xs font-semibold text-[#590f1e] hover:bg-[#f6ebd4]"
        >
          <MessageSquarePlus className="h-4 w-4 text-[#986530]" />
          {showForm ? "Hide Review Form" : "Write a Review"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-5 rounded-xl border border-[#eadcc6] bg-[#fdfbf8] p-4 space-y-3">
          <p className="text-xs text-[#6e5245]">
            Share your experience with <strong>{productTitle}</strong>. Reviews appear after quick moderation by our team.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#590f1e]">
              Your Name *
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Priya Verma"
                className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-white px-3 text-sm font-normal focus:border-[#590f1e] focus:outline-none"
              />
            </label>
            <div className="text-xs font-semibold text-[#590f1e]">
              Rating *
              <div className="mt-2 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-label={`Rate ${s} stars`}
                    onClick={() => setRating(s)}
                    className="p-0.5"
                  >
                    <Star className={`h-6 w-6 ${s <= rating ? "fill-[#C18A32] text-[#C18A32]" : "text-[#d9c7aa]"}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <label className="block text-xs font-semibold text-[#590f1e]">
            Review Headline
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Fine hallmarking & finish"
              className="mt-1 h-10 w-full rounded border border-[#decbb0] bg-white px-3 text-sm font-normal focus:border-[#590f1e] focus:outline-none"
            />
          </label>
          <label className="block text-xs font-semibold text-[#590f1e]">
            Your Review *
            <textarea
              rows={3}
              required
              maxLength={800}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="How was the craftsmanship, weight accuracy, and packaging?"
              className="mt-1 w-full rounded border border-[#decbb0] bg-white px-3 py-2 text-sm font-normal focus:border-[#590f1e] focus:outline-none"
            />
          </label>
          {status && (
            <p
              className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                status.type === "ok"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-red-300 bg-red-50 text-red-900"
              }`}
            >
              {status.type === "ok" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
              <span>{status.text}</span>
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#650D1B] px-5 text-xs font-semibold text-white hover:bg-[#4b0914] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Submit Review
          </button>
        </form>
      )}

      <div className="mt-5">
        {loading ? (
          <p className="text-sm text-[#7a5b4e]">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#e5d4ba] bg-[#fbf6ee]/60 px-4 py-6 text-center text-sm text-[#7a5b4e]">
            No approved reviews for this piece yet. Be the first to share your feedback after visiting or ordering.
          </p>
        ) : (
          <div className="divide-y divide-[#f2e8d7]">
            {reviews.map((rev) => (
              <article key={rev.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${s <= rev.rating ? "fill-[#C18A32] text-[#C18A32]" : "text-[#e5d4ba]"}`}
                        />
                      ))}
                    </span>
                    <span className="text-sm font-semibold text-[#590f1e]">{rev.title}</span>
                  </div>
                  <span className="text-[11px] text-[#8a6c5d]">
                    {rev.authorName} · {new Date(rev.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-[#58443b]">{rev.comment}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
