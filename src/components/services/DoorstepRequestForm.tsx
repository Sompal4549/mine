"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, MapPin, MessageSquare, Phone, Send, User } from "lucide-react";
import { validatePhone } from "@/lib/validation";

const SERVICES = [
  "Try at Home / Live Preview",
  "Chain / Clasp Repair",
  "Earring or Nose Pin Repair",
  "Ring Sizing",
  "Cleaning & Inspection",
  "Other Jewellery Repair",
];

export default function DoorstepRequestForm() {
  const searchParams = useSearchParams();
  const prefillTitle = searchParams.get("title") || "";
  const prefillSku = searchParams.get("sku") || "";

  const [form, setForm] = useState({
    name: "",
    phone: "",
    city: "Delhi NCR",
    pincode: "",
    locality: "",
    service: SERVICES[1],
    urgency: "Flexible",
    preferredTime: "Any time during working hours",
    message: "",
  });

  useEffect(() => {
    if (!prefillTitle && !prefillSku) return;
    setForm((prev) => ({
      ...prev,
      service: "Try at Home / Live Preview",
      message:
        prev.message ||
        `Interested in Try-at-Home preview for: ${prefillTitle}${prefillSku ? ` (${prefillSku})` : ""}.`,
    }));
  }, [prefillTitle, prefillSku]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const update = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!form.name.trim() || !form.phone.trim() || !form.pincode.trim() || !form.locality.trim()) {
      setError("Name, phone, pincode and locality are required.");
      return;
    }
    if (!validatePhone(form.phone)) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      setError("Please enter a valid 6-digit pincode.");
      return;
    }

    setSubmitting(true);
    try {
      const details = [
        `Doorstep request location: ${form.city}, ${form.locality}, PIN ${form.pincode}`,
        `Urgency: ${form.urgency}`,
        `Preferred time: ${form.preferredTime}`,
        `Customer request: ${form.message.trim() || "No additional notes"}`,
      ].join("\n");
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          service: `Doorstep Service — ${form.service}`,
          message: details,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We could not send your request.");
      setSubmitted(true);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "We could not send your request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div role="status" className="border border-[#d8b778] bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-[#b37b24]" />
        <h3 className="mt-4 font-serif text-3xl font-semibold text-[#590f1e]">Request received</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#58443b]">
          Our team will check availability for your pincode and contact you by phone or WhatsApp.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="border border-[#d8b778] bg-white p-5 sm:p-7">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
          {prefillSku || prefillTitle ? "Book Try-at-Home / Preview" : "Book an eligible doorstep assessment"}
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-[#590f1e]">Tell us where you are and what you need</h2>
        <p className="mt-2 text-sm leading-6 text-[#58443b]">Our team checks the item and service area before confirming a visit.</p>
        {(prefillTitle || prefillSku) && (
          <p className="mt-3 rounded border border-[#e0cbb0] bg-[#fffaf0] px-3 py-2 text-xs font-semibold text-[#590f1e]">
            Selected Design: {prefillTitle}{prefillSku ? ` · ${prefillSku}` : ""}
          </p>
        )}
      </div>

      {error && <p role="alert" className="mb-4 border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-[#241b19]">Name *
          <span className="relative mt-1 block"><User className="absolute left-3 top-3 h-4 w-4 text-[#c18a32]" /><input name="name" value={form.name} onChange={update} autoComplete="name" className="w-full border border-[#e7e5e4] bg-[#fafaf9] py-3 pl-9 pr-3 text-sm" placeholder="Your name" /></span>
        </label>
        <label className="text-sm font-semibold text-[#241b19]">Phone / WhatsApp *
          <span className="relative mt-1 block"><Phone className="absolute left-3 top-3 h-4 w-4 text-[#c18a32]" /><input name="phone" value={form.phone} onChange={update} autoComplete="tel" className="w-full border border-[#e7e5e4] bg-[#fafaf9] py-3 pl-9 pr-3 text-sm" placeholder="+91..." /></span>
        </label>
        <label className="text-sm font-semibold text-[#241b19]">City / service area *
          <span className="relative mt-1 block"><MapPin className="absolute left-3 top-3 h-4 w-4 text-[#c18a32]" /><select name="city" value={form.city} onChange={update} className="w-full border border-[#e7e5e4] bg-[#fafaf9] py-3 pl-9 pr-3 text-sm"><option>Delhi NCR</option><option>Chhapra</option><option>Siwan</option><option>Other Bihar / Delhi area</option></select></span>
        </label>
        <label className="text-sm font-semibold text-[#241b19]">Pincode *
          <input name="pincode" value={form.pincode} onChange={update} inputMode="numeric" maxLength={6} className="mt-1 w-full border border-[#e7e5e4] bg-[#fafaf9] px-3 py-3 text-sm" placeholder="6-digit pincode" />
        </label>
      </div>

      <label className="mt-4 block text-sm font-semibold text-[#241b19]">Locality / landmark *
        <input name="locality" value={form.locality} onChange={update} autoComplete="street-address" className="mt-1 w-full border border-[#e7e5e4] bg-[#fafaf9] px-3 py-3 text-sm" placeholder="Area, colony or nearby landmark" />
      </label>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-semibold text-[#241b19]">Service
          <select name="service" value={form.service} onChange={update} className="mt-1 w-full border border-[#e7e5e4] bg-[#fafaf9] px-3 py-3 text-sm">{SERVICES.map((service) => <option key={service}>{service}</option>)}</select>
        </label>
        <label className="text-sm font-semibold text-[#241b19]">Urgency
          <select name="urgency" value={form.urgency} onChange={update} className="mt-1 w-full border border-[#e7e5e4] bg-[#fafaf9] px-3 py-3 text-sm"><option>Today</option><option>This week</option><option>Flexible</option></select>
        </label>
        <label className="text-sm font-semibold text-[#241b19]">Preferred time
          <select name="preferredTime" value={form.preferredTime} onChange={update} className="mt-1 w-full border border-[#e7e5e4] bg-[#fafaf9] px-3 py-3 text-sm"><option>Any time during working hours</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select>
        </label>
      </div>

      <label className="mt-4 block text-sm font-semibold text-[#241b19]">Additional details
        <span className="relative mt-1 block"><MessageSquare className="absolute left-3 top-3 h-4 w-4 text-[#c18a32]" /><textarea name="message" value={form.message} onChange={update} rows={3} maxLength={1200} className="w-full border border-[#e7e5e4] bg-[#fafaf9] py-3 pl-9 pr-3 text-sm" placeholder="What is the issue? You can send a photo on WhatsApp later." /></span>
      </label>

      <p className="mt-4 text-xs leading-5 text-[#65564e]">Final eligibility, estimate and visit confirmation happen after inspection. High-value or major restoration work may be handled at a verified workshop or partner location.</p>
      <button type="submit" disabled={submitting} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[#590f1e] px-5 text-sm font-semibold text-white hover:bg-[#780e26] disabled:opacity-60">
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {submitting ? "Sending..." : "Request eligible doorstep service"}
      </button>
    </form>
  );
}
