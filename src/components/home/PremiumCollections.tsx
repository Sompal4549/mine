import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function PremiumCollections() {
  return (
    <section className="bg-[#fbf6ee] py-12 text-center lg:py-16">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
      <h2 className="font-serif text-4xl font-semibold text-[#590f1e] lg:text-5xl">Explore by Category</h2>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#765548]">
        From bridal jewellery to daily wear, explore designs by category and find what suits you.
      </p>
      <div className="mt-8 grid grid-cols-3 gap-x-3 gap-y-8 sm:grid-cols-4 md:grid-cols-6 md:gap-6">
        {[
          ["bridal", "Bridal Sets", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378565/shri-swami-jewellers/gallery/real-gold-choker.webp"],
          ["necklaces", "Necklace Sets", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378515/shri-swami-jewellers/gallery/real-rani-haar.webp"],
          ["earrings", "Jhumkas & Earrings", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378575/shri-swami-jewellers/gallery/real-gold-earrings.webp"],
          ["bangles", "Bangles & Kadas", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378894/shri-swami-jewellers/gallery/real-silver-kada.webp"],
          ["rings", "Rings", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378591/shri-swami-jewellers/gallery/real-gold-ring.webp"],
          ["pendants", "Pendants & Lockets", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378586/shri-swami-jewellers/gallery/real-gold-pendant.webp"],
          ["mangalsutra", "Mangalsutra", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378595/shri-swami-jewellers/gallery/real-mangalsutra-fan.webp"],
          ["bridal-accessories", "Maang Tikka & Nath", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378544/shri-swami-jewellers/gallery/real-tikka-crescent-star.webp"],
          ["nosepins", "Nose Pins", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378542/shri-swami-jewellers/gallery/real-nath-peacock.webp"],
          ["chains", "Gold Chains", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378515/shri-swami-jewellers/gallery/real-rani-haar.webp"],
          ["silver", "Silver & Payal", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378547/shri-swami-jewellers/gallery/real-silver-payal-campaign.webp"],
          ["mens", "Men's Jewellery", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378862/shri-swami-jewellers/collection-heroes/mens-model-hero.webp"],
          ["girls", "Girls' Jewellery", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378892/shri-swami-jewellers/collection-heroes/girls-model-hero.webp"],
          ["children", "Children's Jewellery", "https://res.cloudinary.com/fjs7srkz/image/upload/v1798378865/shri-swami-jewellers/collection-heroes/children-model-hero.webp"],
        ].map(([id, label, photo]) => {
          const isAudienceTile = id === "mens" || id === "girls" || id === "children";
          const href =
            id === "mens"
              ? "/collections/men/all"
              : id === "girls"
                ? "/collections/girls/all"
                : id === "children"
                  ? "/collections/children/all"
                  : `/collections/women/${id}`;
          return (
          <Link key={id} href={href} className="group text-[#590f1e]" data-audience={isAudienceTile ? id : undefined}>
            <div className="relative mb-3 aspect-square overflow-hidden rounded-full ring-1 ring-[#d4b583] ring-offset-4 ring-offset-[#fbf6ee]">
              <Image src={photo} alt="" fill unoptimized sizes="(max-width:768px) 32vw, 180px" className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105" />
            </div>
            <span className="font-serif text-lg font-semibold md:text-xl">{label}</span>
          </Link>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-1 border-t border-[#e6d5bb] pt-4 text-sm font-semibold text-[#590f1e]">
        <Link href="/gallery?cat=traditional" className="inline-flex min-h-11 items-center gap-2 hover:underline">
          Traditional &amp; Regional Designs <ArrowRight size={16} aria-hidden />
        </Link>
        <Link href="/collections" className="inline-flex min-h-11 items-center gap-2 hover:underline">
          All Collections <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      </div>
    </section>
  );
}
