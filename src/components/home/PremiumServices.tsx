import Image from "next/image";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import home from "@/data/home.json";

const services = [
  {
    title: "Your Design, Our Craftsmanship",
    label: "Custom Jewellery",
    description: "Share a photo of old jewellery, a hand-drawn sketch or a design screenshot. We will discuss the design and its details with you.",
    image: "sketch",
    href: home.customDesignSection.href,
    action: "Share on WhatsApp",
    icon: MessageCircle,
    details: "/services/custom-jewellery-design",
  },
  {
    title: home.servicesSection.urgentRepairBanner.title,
    label: "Doorstep Repair",
    description: "Has a chain clasp broken or does a ring need resizing? Share your location and repair details. Same-day assessment depends on location and availability.",
    image: "workshop",
    href: home.servicesSection.urgentRepairBanner.href,
    action: "Call for Repair",
    icon: Phone,
    details: "/services/jewellery-repair",
  },
];

export default function PremiumServices() {
  return (
    <section aria-label="Jewellery services" className="bg-white py-14 lg:py-20">
      <div className="mx-auto max-w-[1440px] space-y-14 px-3 sm:px-8 xl:px-14 lg:space-y-20">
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
