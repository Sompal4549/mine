import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import galleryData from "@/data/gallery.json";

type ProductMedia = {
  modelImage?: string;
  standImage?: string;
};

const categoryLabels = new Map(galleryData.categories.map((category) => [category.id, category.label]));

export function generateStaticParams() {
  return galleryData.items.map((item) => ({ id: item.id }));
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = galleryData.items.find((entry) => entry.id === id);
  if (!item) notFound();

  const media = item as typeof item & ProductMedia;
  const modelImage = media.modelImage ?? item.image;
  const standImage = media.standImage;
  const discussionUrl = "https://wa.me/918595355297?text=" + encodeURIComponent("Hello, I would like to discuss this style: " + item.title);

  return (
    <main className="min-h-screen bg-[#fbf6ee] px-4 py-10 text-[#544038] sm:px-8 lg:py-16">
      <div className="mx-auto max-w-6xl">
        <Link href="/gallery" className="text-sm font-semibold text-[#986530] hover:underline">← Back to gallery</Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_.8fr] lg:items-start">
          <div className={`grid gap-4 ${standImage ? "sm:grid-cols-2" : "max-w-2xl"}`}>
            <figure className="overflow-hidden rounded-2xl border border-[#e1cda9] bg-white shadow-sm">
              <div className="relative aspect-[4/5]">
                <Image src={modelImage} alt={`${item.title} worn by model`} fill unoptimized className="object-cover" priority />
              </div>
              <figcaption className="border-t border-[#eadbc5] px-4 py-3 text-xs font-semibold uppercase tracking-[.14em] text-[#986530]">On model</figcaption>
            </figure>

            {standImage && (
              <figure className="overflow-hidden rounded-2xl border border-[#e1cda9] bg-white shadow-sm">
                <div className="relative aspect-[4/5]">
                  <Image src={standImage} alt={`${item.title} on velvet display stand`} fill unoptimized className="object-cover" />
                </div>
                <figcaption className="border-t border-[#eadbc5] px-4 py-3 text-xs font-semibold uppercase tracking-[.14em] text-[#986530]">Display stand</figcaption>
              </figure>
            )}
          </div>

          <section className="lg:sticky lg:top-8">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#986530]">{categoryLabels.get(item.category) ?? "Jewellery"}</p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-[#590f1e]">{item.title}</h1>
            <p className="mt-5 text-base leading-7 text-[#765548]">{item.description}</p>
            <a href={discussionUrl} className="mt-8 inline-flex min-h-12 items-center justify-center rounded-md bg-[#650D1B] px-6 text-sm font-semibold text-white hover:bg-[#4d0914]">
              Discuss this design on WhatsApp
            </a>
          </section>
        </div>
      </div>
    </main>
  );
}
