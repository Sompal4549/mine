import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function PremiumCollections() {
  return (
    <section className="bg-[#fbf6ee] px-4 py-12 text-center lg:py-16">
      <h2 className="font-serif text-4xl font-semibold text-[#590f1e] lg:text-5xl">Explore by Category</h2>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#765548]">
        From bridal jewellery to daily wear, explore designs by category and find what suits you.
      </p>
      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-3 gap-x-3 gap-y-8 sm:grid-cols-4 md:grid-cols-6 md:gap-6">
        {[
          ["bridal", "Bridal Sets", "/images/gallery/real-gold-choker.jpg"],
          ["necklaces", "Necklace Sets", "/images/gallery/real-rani-haar.jpg"],
          ["earrings", "Jhumkas & Earrings", "/images/gallery/real-gold-earrings.jpg"],
          ["bangles", "Bangles & Kadas", "/images/gallery/real-silver-kada.jpg"],
          ["rings", "Rings", "/images/gallery/real-gold-ring.jpg"],
          ["pendants", "Pendants & Lockets", "/images/gallery/real-gold-pendant.jpg"],
          ["mangalsutra", "Mangalsutra", "/images/gallery/real-mangalsutra-fan.jpg"],
          ["bridal-accessories", "Maang Tikka & Nath", "/images/gallery/real-tikka-crescent-star.jpg"],
          ["nosepins", "Nose Pins", "/images/gallery/real-nath-peacock.jpg"],
          ["chains", "Gold Chains", "/images/gallery/real-rani-haar.jpg"],
          ["silver", "Silver & Payal", "/images/gallery/real-silver-payal-campaign.jpg"],
          ["mens", "Men's Jewellery", "/images/collection-heroes/mens-model-hero.png"],
          ["girls", "Girls' Jewellery", "/images/collection-heroes/girls-model-hero.png"],
          ["children", "Children's Jewellery", "/images/collection-heroes/children-model-hero.png"],
        ].map(([id, label, photo]) => (
          <Link key={id} href={`/collections/${id === "mens" ? "men" : id === "kids" || id === "children" ? "children" : id === "girls" ? "girls" : "women"}/${id}`} className="group text-[#590f1e]">
            <div className="relative mb-3 aspect-square overflow-hidden rounded-full ring-1 ring-[#d4b583] ring-offset-4 ring-offset-[#fbf6ee]">
              <Image src={photo} alt="" fill unoptimized sizes="(max-width:768px) 32vw, 180px" className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105" />
            </div>
            <span className="font-serif text-lg font-semibold md:text-xl">{label}</span>
          </Link>
        ))}
      </div>
      <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-1 border-t border-[#e6d5bb] pt-4 text-sm font-semibold text-[#590f1e]">
        <Link href="/gallery?cat=traditional" className="inline-flex min-h-11 items-center gap-2 hover:underline">
          Traditional &amp; Regional Designs <ArrowRight size={16} aria-hidden />
        </Link>
        <Link href="/collections" className="inline-flex min-h-11 items-center gap-2 hover:underline">
          All Collections <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
