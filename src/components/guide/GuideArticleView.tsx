import Link from "next/link";
import { ArrowRight, User, CalendarCheck } from "lucide-react";
import { OrnamentalDivider } from "@/components/common/Ornaments";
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
    <div className="space-y-6 sm:space-y-8 pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />

      {/* Hero */}
      <section className="relative w-full pt-5 sm:pt-7 pb-6 sm:pb-8 px-4 sm:px-8 bg-gradient-to-b from-[#ffffff] via-[#fafaf9] to-[#fafaf9] border-b border-[#e7e5e4]/40">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl space-y-4 text-left">
            <div className="inline-flex items-center gap-2 text-[12px] font-bold tracking-[0.2em] uppercase text-[#650D1B]">
              <span className="w-6 h-[1px] bg-[#C18A32]" />
              <span>Jewellery Guide</span>
              <span className="w-6 h-[1px] bg-[#C18A32]" />
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#650D1B] leading-tight">
              {article.title}
            </h1>

            <p className="mt-4 text-sm sm:text-base text-[#241B19] leading-relaxed">
              {article.introduction}
            </p>

            <OrnamentalDivider className="justify-start my-4" />

            {/* Author & reviewed date */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] sm:text-xs text-[#65564E]">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#C18A32]" />
                {article.author}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarCheck className="w-3.5 h-3.5 text-[#C18A32]" />
                Last reviewed: {formatDate(article.reviewedDate)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Article body */}
          <article className="lg:col-span-8 space-y-8">
            {article.sections.map((section, index) => (
              <div key={section.heading} id={`section-${index}`} className="scroll-mt-24">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#650D1B] mb-3">
                  {section.heading}
                </h2>
                <div className="space-y-3">
                  {section.paragraphs.map((paragraph, pIndex) => (
                    <p key={pIndex} className="text-sm sm:text-[15px] text-[#241B19] leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
                {section.list && (
                  <ul className="mt-3 space-y-2">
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
                  <div className="mt-4 overflow-x-auto border border-[#C18A32]/30 rounded-xl">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-[#650D1B] text-[#ffffff]">
                        <tr>
                          {section.table.headers.map((header) => (
                            <th key={header} className="px-3 sm:px-4 py-2.5 font-semibold whitespace-nowrap">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-[#ffffff] text-[#241B19]">
                        {section.table.rows.map((row, rIndex) => (
                          <tr key={rIndex} className="border-t border-[#e7e5e4]">
                            {row.map((cell, cIndex) => (
                              <td key={cIndex} className="px-3 sm:px-4 py-2.5">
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
              <div className="scroll-mt-24" id="faq">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#650D1B] mb-4">
                  Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                  {article.faq.map((faq) => (
                    <details
                      key={faq.question}
                      className="group bg-[#ffffff] border border-[#C18A32]/30 rounded-xl overflow-hidden"
                    >
                      <summary className="cursor-pointer list-none px-4 sm:px-5 py-3.5 text-sm sm:text-[15px] font-semibold text-[#650D1B] flex items-center justify-between gap-3">
                        <span>{faq.question}</span>
                        <ArrowRight className="w-4 h-4 flex-shrink-0 text-[#C18A32] transition-transform group-open:rotate-90" />
                      </summary>
                      <p className="px-4 sm:px-5 pb-4 text-sm text-[#241B19] leading-relaxed">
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
            <nav aria-label="On this page" className="bg-[#ffffff] border border-[#C18A32]/30 rounded-2xl p-4 sm:p-5 sticky top-24">
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#C18A32] mb-3">
                On this page
              </p>
              <ul className="space-y-2">
                {article.sections.map((section, index) => (
                  <li key={section.heading}>
                    <a
                      href={`#section-${index}`}
                      className="text-xs sm:text-sm text-[#65564E] hover:text-[#650D1B] font-medium transition-colors leading-snug block"
                    >
                      {section.heading}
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

            <div className="bg-[#ffffff] border border-[#C18A32]/30 rounded-2xl p-4 sm:p-5">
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

            <div className="bg-[#4A101B] border border-[#C18A32]/40 rounded-2xl p-4 sm:p-5">
              <p className="font-serif text-lg font-bold text-[#D8A84E] mb-2">
                Have a Question?
              </p>
              <p className="text-xs text-[#f4f4f5]/85 leading-relaxed mb-3">
                Our team is happy to explain anything about purity, hallmarking or pricing before you buy.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#241B19] bg-[#C18A32] hover:bg-[#D8A84E] px-4 py-2 rounded-full transition-colors"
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