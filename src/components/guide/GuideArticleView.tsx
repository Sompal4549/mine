import GuideVisual from "./GuideVisual";
import Link from "next/link";
import { ArrowRight, User, CalendarCheck } from "lucide-react";
import { faqJsonLd } from "@/lib/structured-data";
import { SITE_URL } from "@/lib/seo";

export interface GuideArticle {
  title: string;
  metaDescription: string;
  keywords: string[];
  author: string;
  reviewedDate: string;
  introduction: string;
  sections: {
    heading: string;
    paragraphs: string[];
    list?: string[];
    table?: {
      headers: string[];
      rows: string[][];
    };
  }[];
  faq: { question: string; answer: string }[];
  related: { label: string; href: string }[];
}

function formatDate(iso: string): string {
  try {
    return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function GuideArticleView({
  article,
  path,
}: {
  article: GuideArticle;
  path: string;
}) {
  const faqLd = faqJsonLd(article.faq);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    author: { "@type": "Organization", name: article.author },
    publisher: { "@type": "Organization", name: "Shri Swami Jewellers" },
    dateModified: article.reviewedDate,
    mainEntityOfPage: `${SITE_URL}${path}`,
  };

  return (
    <div className="w-full bg-[#FAF4E8] text-[#241B19] pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />

      {/* Editorial Hero */}
      <section className="relative w-full pt-8 sm:pt-10 pb-7 sm:pb-9 bg-[#fcf1df] border-b border-[#e9dcc8]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 xl:px-14">
          <div className="max-w-3xl space-y-3 text-left">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">
              Jewellery Guide &middot; Knowledge Centre
            </p>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#590f1e] leading-[1.08]">
              {article.title}
            </h1>

            <p className="mt-3 text-[15px] text-[#58443b] leading-7">
              {article.introduction}
            </p>

            {/* Author & reviewed date */}
            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-[#65564E]">
              <span className="inline-flex items-center gap-1.5 bg-white/80 border border-[#e9dcc8] px-3 py-1">
                <User className="w-3.5 h-3.5 text-[#855725]" />
                {article.author}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/80 border border-[#e9dcc8] px-3 py-1">
                <CalendarCheck className="w-3.5 h-3.5 text-[#855725]" />
                Last reviewed: {formatDate(article.reviewedDate)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="mt-8">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 xl:px-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Article body */}
          <article className="lg:col-span-8 min-w-0 space-y-6">
            <details className="border-y border-[#ddc9a9] py-4 lg:hidden">
              <summary className="cursor-pointer font-semibold text-[#590f1e]">On this page</summary>
              {article.sections.map((section, i) => <a key={section.heading} className="block py-3 text-sm" href={"#section-" + i}>{section.heading}</a>)}
              <a href="#faq">FAQs</a>
            </details>
            <GuideVisual path={path} />
            {article.sections.map((section, index) => (
              <div
                key={section.heading}
                id={`section-${index}`}
                className="scroll-mt-28 border-b border-[#ddc9a9] pb-7"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="w-7 h-7 rounded-lg bg-[#650D1B] text-[#D8A84E] text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {index + 1}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#4A101B]">
                    {section.heading}
                  </h2>
                </div>
                <div className="space-y-3">
                  {section.paragraphs.map((paragraph, pIndex) => (
                    <p key={pIndex} className="text-sm sm:text-[15px] text-[#241B19] leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
                {section.list && (
                  <ul className="mt-4 space-y-2 bg-[#FAF4E8] rounded-xl p-4 border border-[#C18A32]/20">
                    {section.list.map((item, lIndex) => (
                      <li
                        key={lIndex}
                        className="flex items-start gap-2.5 text-sm sm:text-[15px] text-[#241B19] leading-relaxed"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C18A32] flex-shrink-0 mt-2" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.table && (
                  <div className="mt-4 border border-[#C18A32]/35 rounded-xl">
                    <div className="divide-y divide-[#dcc8a8] sm:hidden">
                      {section.table.rows.map(([purity, fineness, content, use]) => (
                        <div key={purity} className="bg-white p-4">
                          <h3 className="font-serif text-2xl font-semibold text-[#590f1e]">{purity} gold</h3>
                          <p className="my-2 text-sm font-semibold">{content} pure gold · {fineness} fineness</p>
                          <p className="text-sm leading-6">{use}</p>
                        </div>
                      ))}
                    </div>
                    <table className="hidden w-full text-left text-sm sm:table">
                      <thead className="bg-[#650D1B] text-[#FFF8ED]">
                        <tr>
                          {section.table.headers.map((header) => (
                            <th key={header} className="px-3 sm:px-4 py-3 font-semibold">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-[#FFF8ED] text-[#241B19]">
                        {section.table.rows.map((row, rIndex) => (
                          <tr key={rIndex} className="border-t border-[#C18A32]/20 even:bg-[#FAF4E8]">
                            {row.map((cell, cIndex) => (
                              <td key={cIndex} className="px-3 sm:px-4 py-3">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}

            {/* FAQ */}
            {article.faq.length > 0 && (
              <div className="scroll-mt-24 pt-2" id="faq">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#4A101B] mb-4">
                  Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                  {article.faq.map((faq) => (
                    <details
                      key={faq.question}
                      className="group bg-[#FFF8ED] border border-[#C18A32]/35 rounded-2xl overflow-hidden"
                    >
                      <summary className="cursor-pointer list-none px-4 sm:px-5 py-4 text-sm sm:text-[15px] font-semibold text-[#4A101B] flex items-center justify-between gap-3">
                        <span>{faq.question}</span>
                        <ArrowRight className="w-4 h-4 flex-shrink-0 text-[#C18A32] transition-transform group-open:rotate-90" />
                      </summary>
                      <p className="px-4 sm:px-5 pb-4 text-sm text-[#65564E] leading-relaxed border-t border-[#C18A32]/15 pt-3">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* Sidebar: TOC + related */}
          <aside className="lg:col-span-4 space-y-5">
            <nav aria-label="On this page" className="hidden lg:block bg-[#FFF8ED] border border-[#C18A32]/35 rounded-2xl p-4 sm:p-5 shadow-xs">
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#C18A32] mb-3">
                On this page
              </p>
              <ul className="space-y-2.5">
                {article.sections.map((section, index) => (
                  <li key={section.heading}>
                    <a
                      href={`#section-${index}`}
                      className="text-xs sm:text-sm text-[#65564E] hover:text-[#650D1B] font-medium transition-colors leading-snug block"
                    >
                      {index + 1}. {section.heading}
                    </a>
                  </li>
                ))}
                {article.faq.length > 0 && (
                  <li>
                    <a
                      href="#faq"
                      className="text-xs sm:text-sm text-[#65564E] hover:text-[#650D1B] font-medium transition-colors"
                    >
                      Frequently Asked Questions
                    </a>
                  </li>
                )}
              </ul>
            </nav>

            <div className="bg-[#FFF8ED] border border-[#C18A32]/35 rounded-2xl p-4 sm:p-5 shadow-xs">
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#C18A32] mb-3">
                Related Reading
              </p>
              <ul className="space-y-2.5">
                {article.related.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#650D1B] hover:text-[#4A101B] transition-colors"
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C18A32]" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-[#4A101B] to-[#650D1B] border border-[#C18A32]/50 rounded-2xl p-5 shadow-md">
              <p className="font-serif text-lg font-bold text-[#D8A84E] mb-2">
                Have a Question?
              </p>
              <p className="text-xs text-[#F5EBDD]/85 leading-relaxed mb-4">
                Our team is happy to explain anything about purity, hallmarking or pricing before you buy.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A101B] bg-[#D8A84E] hover:bg-[#E6BE75] px-4 py-2.5 rounded-full transition-colors"
              >
                Contact Us
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
