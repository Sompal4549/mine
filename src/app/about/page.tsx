import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowRight, Award, Diamond, House, PencilRuler, Wrench } from "lucide-react";
import aboutData from "@/data/about.json";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Our 60-Year Legacy",
  description:
    "Discover the craftsmanship journey of Shri Swami Jewellers, founded in 1966 by Shri Swamy Nath Sah in Shitalpur, Ekma (Saran, Bihar). Three generations of trust.",
  path: "/about",
  image: "/images/og/og-about.jpg",
  imageAlt: "Shri Swami Jewellers 60-year jewellery craftsmanship legacy",
  keywords: [
    "Shri Swami Jewellers about",
    "Shri Swamy Nath Sah",
    "jeweller legacy 1966",
    "Saran Bihar goldsmith",
  ],
});

const eyebrow = "text-xs font-semibold uppercase tracking-[.2em] text-[#855725]";
const heading = "font-serif text-4xl lg:text-5xl font-semibold leading-tight text-[#590f1e]";
const icons = { award: Award, gem: Diamond, scissors: PencilRuler, wrench: Wrench, home: House };

export default function AboutPage() {
  const { hero, founder, journey, whatMakesUsDifferent, vision } = aboutData;

  return (
    <div className="bg-white text-[#544038]">
      <section className="relative bg-[#fcf1df] lg:flex lg:min-h-[34vw] lg:items-center">
        <div className="relative aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto">
          <Image src={hero.necklaceImage} priority unoptimized fill alt="Gold necklace on burgundy velvet beside a sketch of Shitalpur" className="object-cover object-right" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#fcf1df] via-transparent lg:bg-gradient-to-r lg:from-[#fcf1df] lg:via-[#fcf1df]/80 lg:to-transparent lg:w-[53%]" />
        </div>
        <div className="relative mx-auto w-full max-w-[1600px] px-5 pb-10 text-center lg:px-[6%] lg:py-16 lg:text-left">
          <p className={eyebrow}>{hero.sectionSubtitle} &middot; 1966</p>
          <h1 className="mx-auto mt-4 max-w-lg text-balance font-serif text-[2.6rem] font-semibold leading-[1.05] text-[#590f1e] lg:mx-0 lg:max-w-[44%] lg:text-[clamp(3rem,4.3vw,4.8rem)]">{hero.title}</h1>
          <a href="#founder" className="mt-6 inline-flex items-center gap-3 border-b border-[#986530] pb-2 text-sm font-semibold text-[#590f1e]">Meet Our Founder <ArrowDown size={16} /></a>
        </div>
      </section>

      <section id="founder" className="mx-auto grid max-w-6xl scroll-mt-24 items-center gap-12 px-6 py-14 md:grid-cols-2 lg:gap-20 lg:py-24">
        <figure className="grid grid-cols-[1fr_40%] items-center gap-x-4 gap-y-4">
          <Image src={hero.villageSketch} width={760} height={505} unoptimized alt="Illustration of the family roots in Shitalpur, Bihar" className="col-span-2 w-full" />
          <Image id="founder-portrait" src={founder.image} width={228} height={166} alt={founder.name} unoptimized className="col-start-2 row-start-2 w-full max-w-[175px] justify-self-end border-4 border-white shadow-md" />
          <figcaption className="col-start-1 row-start-2 font-serif text-lg italic text-[#795027]">Shitalpur, Saran, Bihar</figcaption>
        </figure>
        <div>
          <p className={eyebrow}>{founder.sectionSubtitle}</p>
          <h2 className={`mt-3 ${heading}`}>{founder.name}</h2>
          {founder.bioParagraphs.map(text => <p key={text} className="mt-4 text-[15px] leading-7">{text}</p>)}
          <blockquote className="mt-6 border-l-2 border-[#be904e] pl-5 font-serif text-2xl italic leading-snug text-[#641528]">&ldquo;{founder.quote}&rdquo;</blockquote>
        </div>
      </section>

      <section className="bg-[#460b18] px-6 py-14 text-white lg:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-center text-xs font-semibold uppercase tracking-[.2em] text-[#efd09a]">{journey.sectionSubtitle}</p>
          <h2 className="mt-4 text-balance text-center font-serif text-4xl font-medium lg:text-5xl">{journey.title}</h2>
          <ol className="mt-12 grid md:grid-cols-3">
            {journey.timeline.map(item => (
              <li key={item.period} className="relative border-l border-[#bc9059] pb-8 pl-7 last:pb-0 md:border-l-0 md:border-t md:px-6 md:pt-8 md:pb-0 md:text-center">
                <span className="absolute -left-[6px] top-3 h-[11px] w-[11px] rotate-45 bg-[#edca91] md:left-1/2 md:-top-[6px]" />
                <h3 className="font-serif text-3xl text-[#f5d69e] lg:text-4xl">{item.period}</h3>
                <p className="mt-3 text-sm font-semibold">{item.badge}</p>
                <p className="mt-2 text-sm leading-6 text-[#f6e4db]">{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 lg:py-20">
        <h2 className={`text-center ${heading}`}>{whatMakesUsDifferent.sectionSubtitle}</h2>
        <ul className="mt-10 grid gap-7 lg:grid-cols-5">
          {whatMakesUsDifferent.items.map(item => {
            const Icon = icons[item.icon as keyof typeof icons] ?? Diamond;
            return (
              <li key={item.title} className="flex gap-5 lg:flex-col lg:items-center lg:text-center">
                <Icon className="shrink-0 text-[#986530]" strokeWidth={1.35} size={32} />
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#590f1e]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6">{item.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="grid items-center bg-[#f9f2e7] md:grid-cols-2">
        <div className="relative aspect-[3/2] md:h-full md:aspect-auto">
          <Image src={vision.image} unoptimized fill alt="An artisan engraving a floral design on a gold kada" className="object-cover" />
        </div>
        <div className="max-w-2xl px-6 py-12 lg:p-20">
          <p className={eyebrow}>{vision.sectionSubtitle}</p>
          <h2 className={`my-5 ${heading}`}>{vision.title}</h2>
          <p className="text-[15px] leading-7">{vision.statement}</p>
          <Link href="/contact" className="mt-7 inline-flex items-center gap-4 bg-[#590f1e] px-6 py-4 text-sm font-semibold text-white hover:bg-[#780e26]">Talk to Our Team <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}
