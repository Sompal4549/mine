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
          ["bridal", "Bridal Sets", "bridal"],
          ["necklaces", "Necklace Sets", "necklace"],
          ["earrings", "Jhumkas & Earrings", "jhumkas"],
          ["bangles", "Bangles & Kadas", "bangles"],
          ["rings", "Rings", "ring"],
          ["pendants", "Pendants & Lockets", "polki"],
          ["mangalsutra", "Mangalsutra", "necklace"],
          ["bridal-accessories", "Maang Tikka & Nath", "bridal"],
          ["nosepins", "Nose Pins", "ring"],
          ["chains", "Gold Chains", "necklace"],
          ["silver", "Silver & Payal", "payal"],
          ["mens", "Men's Jewellery", "bangles"],
        ].map(([id, label, photo]) => (
          <Link key={id} href={`/collections/women/${id}`} className="group text-[#590f1e]">
            <div className="relative mb-3 aspect-square overflow-hidden rounded-full ring-1 ring-[#d4b583] ring-offset-4 ring-offset-[#fbf6ee]">
              <Image src={`/images/home/${photo}.webp`} alt="" fill quality={92} sizes="(max-width:768px) 32vw, 180px" className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105" />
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
