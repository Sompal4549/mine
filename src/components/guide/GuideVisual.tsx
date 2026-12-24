import { Gem, Palette, Scale, Search } from "lucide-react";

export default function GuideVisual({ path }: { path: string }) {
  if (path.endsWith("/gold-hallmark-guide")) {
    return (
      <figure className="my-6 rounded-xl bg-[#460b18] p-5 text-[#fff4e0] sm:p-8">
        <figcaption className="mb-5 font-serif text-3xl">Inside a 22K ring</figcaption>
        <div className="grid grid-cols-3 gap-1 rounded-full border-y-4 border-[#bf883a] bg-gradient-to-b from-[#fff1be] via-[#dba656] to-[#ffe3a2] px-3 py-5 text-center font-mono text-sm font-bold text-[#48260c] sm:text-xl">
          <span>BIS mark</span><span>22K916</span><span>AB12CD</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3 text-center text-sm">
          <span>BIS logo</span><span>Purity and fineness</span><span>Six-character HUID</span>
        </div>
        <p className="mt-6 text-sm leading-6">Illustration only. The first label stands for the BIS logo. AB12CD is a sample code. In BIS Care, choose Verify HUID and enter the code stamped on your piece. Compare the returned purity with your invoice.</p>
        <a className="mt-4 inline-block text-sm text-[#f5d69e] underline" href="https://www.bis.gov.in/hallmarking-overview/hallmarking-faqs/hallmarking-faq/?lang=en">BIS hallmarking FAQs</a>
      </figure>
    );
  }

  if (!path.endsWith("/diamond-guide")) return null;
  return (
    <section className="mb-8 rounded-xl bg-[#460b18] p-5 text-white sm:p-7">
      <h2 className="font-serif text-3xl">Compare the four Cs</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[
          { title: "Carat", Icon: Scale, text: "Weight in carats. Compare the face-up dimensions too." },
          { title: "Colour", Icon: Palette, text: "Look for differences in tint under the same light." },
          { title: "Clarity", Icon: Search, text: "Check where inclusions sit and how visible they are." },
          { title: "Cut", Icon: Gem, text: "Watch how light returns as you tilt the stone." },
        ].map(({ title, Icon, text }, i) => (
          <a key={title} href={"#section-" + (i + 1)} className="flex gap-4 border border-white/25 p-4 hover:bg-white/10">
            <Icon className="mt-1 shrink-0 text-[#f5d69e]" />
            <div><h3 className="font-serif text-2xl">{title}</h3><p className="text-sm leading-6 text-[#fff2df]">{text}</p></div>
          </a>
        ))}
      </div>
      <a className="mt-5 inline-block text-sm text-[#f5d69e] underline" href="https://my.gia.edu/FAQ/gia-faq-analysis-grading-4cs">GIA guide to the 4Cs</a>
    </section>
  );
}
