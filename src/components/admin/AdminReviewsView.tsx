"use client";

import React, { useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import AdminAuthGate from "@/components/admin/AdminAuthGate";
import AdminNav from "@/components/admin/AdminNav";

interface ReviewRow {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

function ReviewsInner() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);

  const load = () => {
    fetch("/api/admin/reviews")
      .then((r) => r.json())
      .then((d) => setReviews(Array.isArray(d.reviews) ? d.reviews : []));
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id: string, status: ReviewRow["status"]) => {
    await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    load();
  };

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-8 text-[#241B19]">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <AdminNav active="reviews" />
        <h2 className="mb-4 font-serif text-3xl font-semibold text-[#590f1e]">Customer Reviews Moderation</h2>
        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-[#e5d4ba] bg-white p-10 text-center text-sm text-[#7a5b4e]">
            No reviews submitted yet.
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <article key={r.id} className="rounded-2xl border border-[#e5d4ba] bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-bold text-[#590f1e]">
                      <Star className="h-4 w-4 fill-[#C18A32] text-[#C18A32]" /> {r.rating}/5 · {r.title}
                    </p>
                    <p className="text-xs text-[#7a5b4e]">
                      {r.authorName} · Product: <span className="font-mono">{r.productId}</span> · {new Date(r.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setStatus(r.id, "approved")} className={`rounded px-2.5 py-1 text-[11px] font-bold ${r.status === "approved" ? "bg-emerald-700 text-white" : "bg-emerald-100 text-emerald-800"}`}>Approve</button>
                    <button type="button" onClick={() => setStatus(r.id, "rejected")} className={`rounded px-2.5 py-1 text-[11px] font-bold ${r.status === "rejected" ? "bg-amber-700 text-white" : "bg-amber-100 text-amber-800"}`}>Reject</button>
                    <button type="button" onClick={() => remove(r.id)} className="rounded p-1.5 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <p className="mt-2 text-sm text-[#58443b]">{r.comment}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function AdminReviewsView() {
  return (
    <AdminAuthGate>
      <ReviewsInner />
    </AdminAuthGate>
  );
}
