import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function PremiumCollections() {
  return (
    <section className="bg-[#f9f3eb] px-5 py-12 text-[#590f1e] lg:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-serif text-4xl font-semibold lg:text-5xl">Signature Collections</h2>
          <Link className="inline-flex items-center gap-2 border-b border-current pb-1 text-sm" href="/collections">
            All Collections <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          {[
            ["Bridal Jewellery", "polki", "/gallery?cat=bridal"],
            ["Traditional & Regional Designs", "temple", "/gallery?cat=traditional"],
          ].map(([title, photo, href]) => (
            <Link key={photo} href={href} className="group">
              <div className="overflow-hidden">
                <Image src={`/images/home/${photo}.webp`} width={758} height={502} unoptimized alt="" className="w-full motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
              </div>
              <h3 className="mt-4 flex items-center justify-between gap-3 font-serif text-2xl font-semibold lg:text-3xl">
                {title}<ArrowRight size={22} className="shrink-0" />
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
