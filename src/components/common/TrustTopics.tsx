"use client"

import { useEffect } from "react"

export default function TrustTopics({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    function reveal() {
      const topic = document.getElementById(location.hash.slice(1))
      if (topic instanceof HTMLDetailsElement) {
        topic.open = true
        topic.scrollIntoView()
      }
    }
    reveal()
    window.addEventListener("hashchange", reveal)
    return () => window.removeEventListener("hashchange", reveal)
  }, [])
  return <section className="max-w-4xl mx-auto px-4 my-8 divide-y divide-[#e9dcc8]">{children}</section>
}
