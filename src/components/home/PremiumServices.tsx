import Image from "next/image";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import home from "@/data/home.json";

const services = [
  {
    title: "Aapka Design, Hamari Karigari",
    label: "Custom Jewellery",
    description: "Purane gahne ki photo, haath se bana sketch ya pasandida design ka screenshot bhejein. Hum aapke saath milkar design aur uski bareekiyan tay karenge.",
    image: "sketch",
    href: home.customDesignSection.href,
    action: "Share on WhatsApp",
    icon: MessageCircle,
    details: "/services/custom-jewellery-design",
  },
  {
    title: home.servicesSection.urgentRepairBanner.title,
    label: "Doorstep Repair",
    description: "Chain ka clasp toot gaya ya ring ki fitting badalwani hai? Apni location aur repair ki details batayein. Same-day service location aur availability par depend karti hai.",
    image: "workshop",
    href: home.servicesSection.urgentRepairBanner.href,
    action: "Call for Repair",
    icon: Phone,
    details: "/services/jewellery-repair",
  },
];

export default function PremiumServices() {
  return (
    <section aria-label="Jewellery services" className="bg-white px-5 py-14 lg:py-20">
      <div className="mx-auto max-w-6xl space-y-14 lg:space-y-20">
        {services.map(({ title, label, description, image, href, action, icon: Icon, details }, index) => (
          <article key={image} className="grid items-center gap-6 md:grid-cols-2 md:gap-10 lg:gap-16">
            <Image src={`/images/home/${image}.webp`} width={758} height={502} unoptimized alt="" className={index ? "w-full md:order-last" : "w-full"} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#815623]">{label}</p>
              <h2 className="my-4 font-serif text-4xl font-semibold text-[#590f1e] lg:text-5xl">{title}</h2>
              <p className="text-[15px] leading-7 text-[#58443b]">{description}</p>
              <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-semibold">
                <a href={href} className="inline-flex items-center gap-2 bg-[#590f1e] px-5 py-4 text-white hover:bg-[#780e26]">
                  <Icon size={17} />{action}
                </a>
                <Link href={details} className="border-b border-current py-1 text-[#590f1e]">View Details</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
