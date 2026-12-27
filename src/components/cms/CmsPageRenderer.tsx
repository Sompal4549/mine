import Image from "next/image";
import Link from "next/link";
import type { CmsDocument, CmsSection } from "@/lib/cms";

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function items(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    : [];
}

function ActionLink({ label, href }: { label: unknown; href: unknown }) {
  const buttonLabel = text(label);
  const link = text(href);
  if (!buttonLabel || !link) return null;
  return (
    <Link href={link} className="inline-flex items-center bg-[#590f1e] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#780e26]">
      {buttonLabel}
    </Link>
  );
}

function renderSection(section: CmsSection) {
  const data = section.data || {};
  if (section.enabled === false) return null;

  if (section.type === "hero") {
    const image = text(data.image);
    return (
      <section className="relative isolate overflow-hidden bg-[#fcf1df] py-20 md:h-[min(calc(100svh-7rem),760px)] md:min-h-[500px] md:max-h-[calc(100svh-7rem)] lg:py-28">
        {image && <Image src={image} alt={text(data.imageAlt, text(data.title, "Jewellery"))} fill unoptimized className="-z-20 object-cover" />}
        {image && <div className="absolute inset-0 -z-10 bg-[#fcf1df]/80" />}
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#855725]">{text(data.eyebrow)}</p>
          <h1 className="mt-3 max-w-3xl font-serif text-5xl font-semibold leading-tight text-[#590f1e] lg:text-7xl">{text(data.title, "Untitled Page")}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#58443b]">{text(data.description)}</p>
          <div className="mt-8"><ActionLink label={data.ctaLabel} href={data.ctaHref} /></div>
        </div>
      </section>
    );
  }

  if (section.type === "rich-text") {
    const body = Array.isArray(data.body) ? data.body.filter((value): value is string => typeof value === "string") : [text(data.body)];
    return (
      <section className="bg-white px-6 py-14 lg:px-16 lg:py-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="font-serif text-4xl font-semibold text-[#590f1e]">{text(data.heading)}</h2>
          <div className="mt-6 space-y-4 text-[15px] leading-8 text-[#58443b]">{body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        </div>
      </section>
    );
  }

  if (section.type === "feature-grid") {
    return (
      <section className="bg-[#fbf5ea] py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
          <h2 className="font-serif text-4xl font-semibold text-[#590f1e]">{text(data.heading)}</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items(data.items).map((item, index) => <article key={`${text(item.title)}-${index}`} className="border-t border-[#c49a59] bg-white p-6"><h3 className="font-serif text-2xl font-semibold text-[#590f1e]">{text(item.title)}</h3><p className="mt-3 text-sm leading-7 text-[#58443b]">{text(item.description)}</p></article>)}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === "image-text") {
    const image = text(data.image);
    return (
      <section className="grid items-center gap-0 bg-white lg:grid-cols-2">
        <div className="relative min-h-[320px] bg-[#f4e8d4]">{image && <Image src={image} alt={text(data.imageAlt, text(data.title, "Jewellery"))} fill unoptimized className="object-cover" />}</div>
        <div className="px-6 py-14 lg:px-16 lg:py-20"><h2 className="font-serif text-4xl font-semibold text-[#590f1e]">{text(data.title)}</h2><p className="mt-5 max-w-xl text-[15px] leading-8 text-[#58443b]">{text(data.description)}</p><div className="mt-7"><ActionLink label={data.ctaLabel} href={data.ctaHref} /></div></div>
      </section>
    );
  }

  if (section.type === "gallery") {
    return (
      <section className="bg-white py-14 lg:py-20"><div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14"><h2 className="font-serif text-4xl font-semibold text-[#590f1e]">{text(data.heading)}</h2><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{items(data.items).map((item, index) => { const image = text(item.image); return <article key={`${image}-${index}`} className="overflow-hidden border border-[#e9dcc8] bg-[#fbf5ea]"><div className="relative aspect-square">{image && <Image src={image} alt={text(item.alt, text(item.title, "Jewellery"))} fill unoptimized className="object-cover" />}</div><div className="p-4"><h3 className="font-serif text-xl font-semibold text-[#590f1e]">{text(item.title)}</h3><p className="mt-2 text-xs leading-5 text-[#58443b]">{text(item.description)}</p></div></article>; })}</div></div></section>
    );
  }

  if (section.type === "faq") {
    return <section className="bg-[#fbf5ea] px-6 py-14 lg:px-16 lg:py-20"><div className="mx-auto max-w-4xl"><h2 className="font-serif text-4xl font-semibold text-[#590f1e]">{text(data.heading)}</h2><div className="mt-7 space-y-3">{items(data.items).map((item, index) => <details key={`${text(item.question)}-${index}`} className="border border-[#e9dcc8] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#590f1e]">{text(item.question)}</summary><p className="mt-3 text-sm leading-7 text-[#58443b]">{text(item.answer)}</p></details>)}</div></div></section>;
  }

  return <section className="bg-[#590f1e] px-6 py-14 text-center text-white lg:px-16 lg:py-20"><h2 className="font-serif text-4xl font-semibold">{text(data.title)}</h2><p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#f6e4db]">{text(data.description)}</p><div className="mt-7"><ActionLink label={data.buttonText} href={data.href} /></div></section>;
}

export default function CmsPageRenderer({ document }: { document: CmsDocument }) {
  return <div>{document.sections.map((section) => <div key={section.id}>{renderSection(section)}</div>)}</div>;
}
