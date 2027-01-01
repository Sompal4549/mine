import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { BrandLogo } from "@/components/common/Ornaments";
import fallbackSite from "@/data/site.json";
import fallbackNav from "@/data/navigation.json";

const legal = ["/privacy", "/terms", "/refund-policy"];
const guides = ["/trust-centre", "/jewellery-care", "/faqs", "/jewellery-guide"];

type FooterProps = {
  footerLinks?: typeof fallbackNav.footerLinks;
  site?: typeof fallbackSite;
};

export default function Footer({ footerLinks = fallbackNav.footerLinks, site = fallbackSite }: FooterProps) {
  const { quickLinks, services } = footerLinks;
  const isGuide = (href: string) => guides.some(path => href.startsWith(path));
  const groups = [
    { title: "Explore", links: quickLinks.filter(({ href }) => !legal.includes(href) && !isGuide(href)) },
    { title: "Services", links: services },
    {
      title: "Guides & Tools",
      links: [
        { label: "Virtual Try-On", href: "/try-on" },
        { label: "Sign In (Google)", href: "/auth/mobile-signin" },
        { label: "Track Your Order", href: "/track-order" },
        { label: "Live Metal Rates", href: "/live-metal-rates" },
        { label: "Price Calculators", href: "/calculators" },
        ...quickLinks.filter(({ href }) => isGuide(href)),
      ],
    },
  ];
  return (
    <footer className="border-t border-[#c49a59] bg-[#320911] text-[#f9eade]">
      <div className="mx-auto max-w-[1440px] px-3 py-10 sm:px-8 xl:px-14 lg:py-14">
        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#e7be82]/30 pb-8 md:flex-row md:items-center">
          <BrandLogo inverted />
          <p className="max-w-lg font-serif text-xl leading-snug text-[#f5d69e] md:text-right lg:text-2xl">
            Founded by {site.founder} in Shitalpur, Bihar. Three generations of jewellery craftsmanship since {site.foundingYear}.
          </p>
        </div>
        <div className="grid gap-8 py-9 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.25fr]">
          {groups.map(({ title, links }) => (
            <details key={title} className="group border-b border-white/20 pb-4 sm:border-0 sm:pb-0" open>
              <summary className="flex cursor-pointer list-none items-center justify-between font-serif text-2xl font-semibold text-[#f5d69e]">
                {title}
                <span aria-hidden className="text-lg group-open:hidden">+</span>
                <span aria-hidden className="hidden text-lg group-open:inline">−</span>
              </summary>
              <ul className="mt-4 space-y-2.5 text-sm leading-6">
                {links.map(link => (
                  <li key={link.href}><Link href={link.href} className="hover:text-[#f5d69e] hover:underline">{link.label}</Link></li>
                ))}
              </ul>
            </details>
          ))}
          <section className="min-w-0 text-sm">
            <h2 className="font-serif text-2xl font-semibold text-[#f5d69e]">Get in Touch</h2>
            <p className="my-4 leading-6">Delhi NCR · Chhapra · Siwan<br />{site.workingHours}</p>
            {site.phoneNumbers.map(({ display, number }) => (
              <div key={number} className="flex items-center justify-between gap-2 border-b border-white/15 py-2.5">
                <a className="flex items-center gap-2 hover:underline" href={`tel:${number}`}><Phone size={14} />{display}</a>
                <a className="flex items-center gap-1 text-xs text-[#f5d69e] hover:underline" href={`https://wa.me/${number.slice(1)}`} aria-label={`WhatsApp ${display}`}><MessageCircle size={14} />Chat</a>
              </div>
            ))}
            <Link href="/contact#visit" className="mt-4 block underline">Request store directions</Link>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-[#f5d69e]">
              {(["instagram", "facebook", "youtube"] as const).map(key => (
                <a key={key} href={site.socials[key]} className="capitalize hover:underline">{key}</a>
              ))}
            </div>
          </section>
        </div>
        <div className="flex flex-wrap justify-between gap-5 border-t border-[#e7be82]/30 pt-6 text-xs leading-5">
          <p>© {new Date().getFullYear()} {site.name} · Handcrafted in India</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {quickLinks.filter(link => legal.includes(link.href)).map(link => (
              <Link key={link.href} href={link.href} className="hover:underline">{link.label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
