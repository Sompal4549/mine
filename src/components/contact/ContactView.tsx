"use client";

import React, { useState } from "react";
import Link from "next/link";
import { validatePhone } from "@/lib/validation";
import site from "@/data/site.json";
import EditorialHero from "@/components/common/EditorialHero";
import {
  Phone,
  MessageCircle,
  Mail,
  User,
  Send,
  CheckCircle2,
  Diamond,
  ShieldCheck,
  Handshake,
  LayoutGrid,
  Loader2,
  Upload,
  MessageSquare,
} from "lucide-react";
import contactData from "@/data/contact.json";

export default function ContactView() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: contactData.form.services[0],
    message: "",
    imagePreview: null as string | null,
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [readingPhoto, setReadingPhoto] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      e.target.value = "";
      setFormData(prev => ({ ...prev, imagePreview: null }));
      if (file.size > 5 * 1024 * 1024) {
        setError("Please upload an image under 5MB");
        return;
      }
      if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
        setError("Please upload a PNG, JPEG or WebP image");
        return;
      }
      setReadingPhoto(true);
      const reader = new FileReader();
      reader.onloadend = () => setReadingPhoto(false);
      reader.onerror = () => setError("Could not read this photo. Please choose another file.");
      reader.onload = () => {
        setFormData(prev => ({ ...prev, imagePreview: reader.result as string }));
        setError("");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (readingPhoto || isSubmitting) return;
    if (!formData.name.trim() || !formData.phone.trim() || !formData.email.trim() || !formData.message.trim()) {
      setError("Please fill in your Name, Phone Number, Email, and Message.");
      return;
    }
    setError("");
    if (!validatePhone(formData.phone)) {
      setError("Please enter at least 8 digits, with an optional leading +.");
      document.getElementById("contact-phone")?.focus();
      return;
    }
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          service: formData.service,
          message: formData.message.trim(),
          imagePreview: formData.imagePreview,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send message. Please try again.");
      }

      setIsSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Failed to send message. Please try again or reach out on WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      service: contactData.form.services[0],
      message: "",
      imagePreview: null,
    });
    setIsSubmitted(false);
    setError("");
  };

  return (
    <div className="w-full text-[#544038] bg-[#fafaf9]">
      <EditorialHero image="/images/gallery/real-gold-choker.jpg" eyebrow={contactData.hero.sectionSubtitle} title={contactData.hero.title} description={contactData.hero.description}>
        <a href="#contact-form" className="bg-[#590f1e] px-5 py-4 text-sm font-semibold text-white">Send a message</a>
        <a href="#visit" className="py-3 font-semibold text-[#590f1e] underline">Plan a visit</a>
      </EditorialHero>
      <section className="bg-white px-5 py-12">
        <div className="mx-auto grid max-w-[1440px] px-3 sm:px-8 xl:px-14 items-start gap-10 lg:grid-cols-12">
          <div id="visit" className="scroll-mt-28 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#805321]">Delhi NCR &amp; Bihar</p>
            <h2 className="my-4 font-serif text-4xl font-semibold text-[#590f1e]">Plan your visit</h2>
            <p className="mb-5 leading-7">Call or request the current address and map pin before travelling. Please confirm opening hours with the team.</p>
            {site.regions.map(({ name }, i) => {
              const phone = site.phoneNumbers[i];
              return (
                <div key={name} className="border-t border-[#dfcfb8] py-5">
                  <h3 className="font-serif text-2xl font-semibold text-[#590f1e]">{name}</h3>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
                    <a href={"tel:" + phone.number} className="inline-flex min-h-11 items-center gap-2"><Phone size={16} />{phone.display}</a>
                    <a href={"https://wa.me/" + phone.number.slice(1) + "?text=" + encodeURIComponent("Please share the current address, hours and map pin for " + name + ".")} className="inline-flex min-h-11 items-center gap-2 text-[#590f1e] underline">
                      <MessageCircle size={16} /> Request directions
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
          <div id="contact-form" className="scroll-mt-24 lg:col-span-7 bg-[#ffffff] border border-[#ddc9a9] p-5 sm:p-7 text-left">
            <div className="text-left mb-6">
              <div className="inline-flex items-center gap-2 text-[12px] font-bold tracking-[0.2em] uppercase text-[#650D1B]">
                <span className="w-5 h-[1px] bg-[#C18A32]" />
                <span>{contactData.form.sectionSubtitle}</span>
                <span className="w-5 h-[1px] bg-[#C18A32]" />
              </div>
              <p className="text-xs sm:text-sm text-[#65564E] mt-1">
                {contactData.form.subtitle}
              </p>
            </div>

            {error && (
              <div role="alert" className="mb-4 p-3 bg-red-100 border border-red-300 rounded-xl text-xs text-red-700">
                {error}
              </div>
            )}

            {!isSubmitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2"><label htmlFor="contact-name" className="block text-sm font-semibold">Full name *</label>
                    <div className="relative">
                    <User className="w-4 h-4 text-[#C18A32] absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="text"
                      id="contact-name" name="name" autoComplete="name" maxLength={120}
                      placeholder="Your Name *"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#e7e5e4] bg-[#fafaf9] text-sm text-[#241B19] focus:outline-none focus:border-[#C18A32]"
                    />
                  </div></div>

                  <div className="space-y-2"><label htmlFor="contact-phone" className="block text-sm font-semibold">Phone number *</label>
                    <div className="relative">
                    <Phone className="w-4 h-4 text-[#C18A32] absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="tel"
                      id="contact-phone" name="phone" autoComplete="tel" maxLength={30}
                      placeholder="Your Phone Number *"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#e7e5e4] bg-[#fafaf9] text-sm text-[#241B19] focus:outline-none focus:border-[#C18A32]"
                    />
                  </div></div>
                </div>

                <label htmlFor="contact-email" className="block text-sm font-semibold">Email address *</label>
                <div className="relative">

                  <Mail aria-hidden="true" className="w-4 h-4 text-[#C18A32] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="Your Email Address *"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    maxLength={254}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#e7e5e4] bg-[#fafaf9] text-sm text-[#241B19] focus:border-[#C18A32]"
                  />
                </div>

                <label htmlFor="contact-service" className="block text-sm font-semibold">Service</label>
                <div className="relative">
                  <LayoutGrid className="w-4 h-4 text-[#C18A32] absolute left-3.5 top-3.5 pointer-events-none" />
                  <select
                    id="contact-service" name="service"
                    value={formData.service}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#e7e5e4] bg-[#fafaf9] text-sm text-[#241B19] focus:outline-none focus:border-[#C18A32]"
                  >
                    {contactData.form.services.map((srv) => (
                      <option key={srv} value={srv}>
                        {srv}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Optional Photo Upload */}
                <div>
                  <label className="block text-xs font-semibold text-[#241B19] mb-1">
                    Attach Photo or Sketch (Optional, up to 5MB)
                  </label>
                  <div className="border border-dashed border-[#C18A32] rounded-xl p-3 text-center bg-[#fafaf9]">
                    <label className="cursor-pointer focus-within:ring-2 flex flex-col items-center justify-center gap-1">
                      <Upload className="w-5 h-5 text-[#C18A32]" />
                      <span className="text-xs font-medium text-[#650D1B]">
                        {readingPhoto ? "Preparing photo…" : "Click to upload photo or sketch"}
                      </span>
                      <span className="text-[10px] text-[#65564E]">PNG, JPG, WebP up to 5 MB</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        disabled={readingPhoto || isSubmitting}
                        onChange={handleImageChange}
                        className="sr-only"
                      />
                    </label>
                    {formData.imagePreview && (
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <img
                            src={formData.imagePreview}
                            alt="Preview"
                            className="w-12 h-12 object-cover rounded-lg border border-[#C18A32]"
                          />
                          <span className="text-xs text-[#65564E] font-medium">Photo Attached</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, imagePreview: null })}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <label htmlFor="contact-message" className="block text-sm font-semibold">Message *</label>
                <div className="relative">
                  <MessageSquare className="w-4 h-4 text-[#C18A32] absolute left-3.5 top-3.5 pointer-events-none" />
                  <textarea
                    rows={3}
                    id="contact-message" name="message" required maxLength={2000}
                    placeholder="Tell us about your jewellery requirement..."
                    value={formData.message}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#e7e5e4] bg-[#fafaf9] text-sm text-[#241B19] focus:outline-none focus:border-[#C18A32]"
                  />
                </div>

                {/* WhatsApp Direct Option */}
                <div className="pt-2 border-t border-[#e7e5e4]/50">
                  <p className="text-xs text-[#65564E] mb-3">Prefer to message directly?</p>
                  <a
                    href={`https://wa.me/918595355297?text=${encodeURIComponent(
                      `Hello Shri Swami Jewellers, I have an enquiry regarding ${formData.service}. My name is ${formData.name || "a customer"}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 w-full justify-center bg-[#ffffff] hover:bg-[#f4f4f5] text-[#4A101B] border border-[#4A101B]/80 font-bold text-xs sm:text-sm px-6 py-3 rounded-full transition-all shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>Send WhatsApp Message Instead →</span>
                  </a>
                </div>

                <p className="text-sm leading-6">We use these details and any attached photo to respond to your enquiry. <Link href="/privacy" className="underline">Privacy policy</Link></p>
                <button
                  type="submit"
                  disabled={isSubmitting || readingPhoto}
                  className="w-full bg-[#650D1B] hover:bg-[#4A101B] disabled:opacity-75 disabled:cursor-not-allowed text-[#ffffff] py-3.5 rounded-full font-semibold text-sm sm:text-base transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 group active:scale-98"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#D8A84E]" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#D8A84E] transition-transform group-hover:translate-x-1" />
                      <span>{contactData.form.buttonText} →</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div role="status" className="text-center py-10 space-y-4">
                <CheckCircle2 className="w-16 h-16 text-[#C18A32] mx-auto animate-bounce" />
                <h3 className="font-serif text-2xl font-bold text-[#650D1B]">
                  Thank You, {formData.name}!
                </h3>
                <p className="text-sm text-[#65564E] max-w-md mx-auto leading-relaxed">
                  We have received your message regarding{" "}
                  <span className="font-semibold text-[#650D1B]">{formData.service}</span>. Our team will contact you shortly on {formData.phone}.
                </p>
                <div className="pt-2">
                  <button
                    onClick={handleReset}
                    className="bg-[#650D1B] text-[#ffffff] px-8 py-2.5 rounded-full text-xs font-semibold hover:bg-[#4A101B]"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. FIND US SECTION (VISIT OUR STORE SHOWCASE & LIVE INTERACTIVE MAP) */}
      {/* 4. BOTTOM 4 TRUST BADGES (FULL WIDTH) */}
      <section className="w-full bg-[#f4f4f5] border-t border-b border-[#e7e5e4] py-5 select-none">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-4 divide-y sm:divide-y-0 sm:divide-x divide-[#C18A32]/30 text-center">
            {contactData.trustBadges.map((badge, idx) => {
              const icons = [
                <Diamond key={1} className="w-6 h-6 text-[#C18A32]" />,
                <ShieldCheck key={2} className="w-6 h-6 text-[#C18A32]" />,
                <Handshake key={3} className="w-6 h-6 text-[#C18A32]" />,
                <Diamond key={4} className="w-6 h-6 text-[#C18A32]" />,
              ];

              return (
                <div key={badge.title} className="flex flex-col items-center pt-4 sm:pt-0 px-2 space-y-1.5">
                  <div className="w-11 h-11 rounded-full bg-[#ffffff] border border-[#C18A32] flex items-center justify-center">
                    {icons[idx]}
                  </div>
                  <h4 className="font-serif text-sm sm:text-base font-bold text-[#4A101B]">
                    {badge.title}
                  </h4>
                  <p className="text-xs text-[#65564E]">{badge.subtitle}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
