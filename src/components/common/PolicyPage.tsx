import Link from "next/link"
import type { LucideIcon } from "lucide-react"

type Props = {
  title: string
  intro: string
  items: { icon: LucideIcon; title: string; body: string[] }[]
  compare?: boolean
  revision?: string
}

export default function PolicyPage({ title, intro, items, compare, revision }: Props) {
  return <main className="bg-[#fffaf2] text-[#482f2a] pb-16">
    <header className="bg-[#4a101b] text-[#fff8ed] py-12 sm:py-16">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 xl:px-14">
        <p className="text-sm tracking-widest uppercase text-[#ecc789]">Shri Swami Jewellers</p>
        <h1 className="font-serif text-4xl sm:text-6xl my-4">{title}</h1>
        <p className="max-w-2xl leading-7">{intro}</p>
        {revision && <p className="mt-5 text-sm text-[#ecc789]">Website copy revised on <time dateTime={revision}>24 December 2026</time></p>}
      </div>
    </header>
    <div className="max-w-[1440px] mx-auto px-3 sm:px-8 xl:px-14">
      {compare ? <div className="my-10 overflow-hidden rounded-2xl border border-[#e9d6bb] bg-white">
        <div className="hidden md:grid grid-cols-[1fr_1.4fr_2fr] gap-6 p-6 bg-[#f4e6cf] font-semibold">
          <span>Request</span><span>Eligibility</span><span>Conditions &amp; documents</span>
        </div>
        {items.map(({title,body,icon: Icon}) => <section key={title} className="grid md:grid-cols-[1fr_1.4fr_2fr] gap-4 md:gap-6 p-6 border-t leading-7">
          <h2 className="text-xl font-serif font-bold text-[#650d1b]"><Icon className="mb-2" />{title}</h2>
          <p><strong className="block md:hidden">Eligibility</strong>{body[0]}</p>
          <div><strong className="md:hidden">Conditions &amp; documents</strong><ul className="list-disc pl-5 space-y-2">{body.slice(1).map(line => <li key={line}>{line}</li>)}</ul></div>
        </section>)}
      </div> : <div className="grid md:grid-cols-[1fr_2.4fr] gap-6 md:gap-14 my-10">
        <nav aria-label="On this page" className="md:sticky md:top-36 self-start border-l-2 border-[#c18a32] pl-5">
          {items.map((item,i) => <a className="block py-3 hover:underline" key={item.title} href={`#topic-${i+1}`}>0{i+1} · {item.title}</a>)}
        </nav>
        <div className="divide-y divide-[#eadac2]">{items.map(({title,body,icon: Icon},i) =>
          <section key={title} id={`topic-${i+1}`} className="scroll-mt-40 py-7 first:pt-0 space-y-3 leading-7">
            <h2 className="flex items-center gap-3 font-serif font-bold text-2xl text-[#650d1b]"><Icon className="shrink-0" />{title}</h2>
            {body.map(line => <p key={line}>{line}</p>)}
          </section>)}</div>
      </div>}
      <nav aria-label="Customer support" className="flex flex-wrap gap-5 border-t pt-6 font-semibold underline underline-offset-4 text-[#650d1b]">
        <Link href="/contact">Contact us</Link>
        {!compare && <Link href="/refund-policy">Refunds &amp; exchanges</Link>}
        {!revision && <Link href="/privacy">Privacy</Link>}
        {(revision || compare) && <Link href="/terms">Terms &amp; conditions</Link>}
      </nav>
    </div>
  </main>
}
