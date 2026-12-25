import Image from "next/image";
import type { ReactNode } from "react";

interface EditorialHeroProps {
  image: string;
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export default function EditorialHero({ image, eyebrow, title, description, children }: EditorialHeroProps) {
  return (
    <section className="bg-[#fcf1df]">
      <div className="mx-auto grid max-w-[1500px] items-stretch md:h-[min(calc(100svh-7rem),760px)] md:min-h-[500px] md:max-h-[calc(100svh-7rem)] md:grid-cols-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden md:order-last md:h-full md:aspect-auto md:min-h-0">
          <Image
            src={image}
            alt=""
            fill
            priority
            unoptimized
            sizes="(max-width: 767px) 100vw, 50vw"
            className="object-cover object-center"
          />
        </div>
        <div className="flex min-h-[350px] flex-col items-center justify-center px-5 py-9 text-center md:h-full md:min-h-0 md:items-start md:px-8 md:py-12 md:text-left lg:px-14 xl:px-20">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-[#805321]">{eyebrow} · 1966</p>
          <h1 className="mt-4 text-balance font-serif text-[2.5rem] font-semibold leading-[1.06] text-[#590f1e] lg:text-[clamp(3rem,4vw,4rem)]">
            {title}
          </h1>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-7 text-[#58443b] md:mx-0">{description}</p>
          {children && <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 md:justify-start">
            {children}
          </div>}
        </div>
      </div>
    </section>
  );
}
