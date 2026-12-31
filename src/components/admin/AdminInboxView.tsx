"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw, UserCheck } from "lucide-react";
import AdminAuthGate from "@/components/admin/AdminAuthGate";
import AdminNav from "@/components/admin/AdminNav";

interface LeadRow {
  id: string;
  name: string;
  email?: string | null;
  phone: string;
  service: string;
  message: string;
  imagePreview?: string | null;
  status: string;
  createdAt: string;
}

interface SignInLeadRow {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  locale?: string;
  avatarUrl?: string;
  provider: string;
  source: string;
  location?: string;
  signInCount: number;
  lastSignedInAt: string;
}

function InboxInner() {
  const [contacts, setContacts] = useState<LeadRow[]>([]);
  const [enquiries, setEnquiries] = useState<LeadRow[]>([]);
  const [leads, setLeads] = useState<SignInLeadRow[]>([]);
  const [tab, setTab] = useState<"leads" | "enquiries" | "contacts">("leads");

  const load = () => {
    fetch("/api/admin/inbox")
      .then((r) => r.json())
      .then((d) => {
        setContacts(Array.isArray(d.contacts) ? d.contacts : []);
        setEnquiries(Array.isArray(d.enquiries) ? d.enquiries : []);
        setLeads(Array.isArray(d.leads) ? d.leads : []);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (kind: "contact" | "enquiry", id: string, status: string) => {
    await fetch("/api/admin/inbox", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, status }),
    });
    load();
  };

  const list = tab === "enquiries" ? enquiries : contacts;
  const kind = tab === "enquiries" ? "enquiry" : "contact";

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-8 text-[#241B19]">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <AdminNav active="inbox" />
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setTab("leads")} className={`rounded-md px-4 py-2 text-xs font-semibold ${tab === "leads" ? "bg-[#590f1e] text-white" : "bg-white text-[#590f1e] border border-[#decbb0]"}`}>
              Sign-In Leads ({leads.length})
            </button>
            <button type="button" onClick={() => setTab("enquiries")} className={`rounded-md px-4 py-2 text-xs font-semibold ${tab === "enquiries" ? "bg-[#590f1e] text-white" : "bg-white text-[#590f1e] border border-[#decbb0]"}`}>
              Custom Designs / Enquiries ({enquiries.length})
            </button>
            <button type="button" onClick={() => setTab("contacts")} className={`rounded-md px-4 py-2 text-xs font-semibold ${tab === "contacts" ? "bg-[#590f1e] text-white" : "bg-white text-[#590f1e] border border-[#decbb0]"}`}>
              Contact Messages ({contacts.length})
            </button>
          </div>
          <button type="button" onClick={load} className="inline-flex items-center gap-1 rounded border border-[#decbb0] bg-white px-3 py-1.5 text-xs font-semibold text-[#590f1e]">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        {tab === "leads" ? (
          leads.length === 0 ? (
            <div className="rounded-2xl border border-[#e5d4ba] bg-white p-10 text-center text-sm text-[#7a5b4e]">
              No Google / app sign-in leads yet.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {leads.map((l) => (
                <article key={l.id} className="rounded-2xl border border-[#e5d4ba] bg-white p-5">
                  <div className="flex items-start gap-3">
                    {l.avatarUrl ? (
                      <img src={l.avatarUrl} alt={l.name} className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-[#e5d4ba]" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fff4e1] text-[#590f1e]">
                        <UserCheck className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-lg font-semibold text-[#590f1e]">{l.name}</p>
                      <p className="truncate text-xs text-[#6e5245]">
                        {l.email} {l.emailVerified ? "✓" : ""}
                      </p>
                      {l.phone ? (
                        <p className="text-xs font-semibold text-[#590f1e]">Phone: {l.phone}</p>
                      ) : (
                        <p className="text-[11px] text-[#9a866f]">Phone: Not shared by Google</p>
                      )}
                      {(l.address || l.location || l.city) && (
                        <p className="mt-0.5 text-[11px] text-[#6e5245]">
                          Location: {l.address || l.location || [l.city, l.state, l.postalCode, l.country].filter(Boolean).join(", ")}
                        </p>
                      )}
                      {l.locale && (
                        <p className="text-[10px] text-[#8a6c5d]">Locale: {l.locale}</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#f2e8d7] pt-2.5 text-[11px] text-[#7a5b4e]">
                    <span className="rounded-full bg-[#fbf6ee] px-2.5 py-0.5 font-semibold uppercase text-[#986530]">
                      {l.source.replace(/_/g, " ")}
                    </span>
                    <span>{l.signInCount}× sign-in · {new Date(l.lastSignedInAt).toLocaleDateString("en-IN")}</span>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : list.length === 0 ? (
          <div className="rounded-2xl border border-[#e5d4ba] bg-white p-10 text-center text-sm text-[#7a5b4e]">
            No {tab} yet.
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((row) => (
              <article key={row.id} className="rounded-2xl border border-[#e5d4ba] bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-lg font-semibold text-[#590f1e]">{row.name} · <span className="text-sm font-normal text-[#986530]">{row.service}</span></p>
                    <p className="text-xs text-[#6e5245]">{row.phone}{row.email ? ` · ${row.email}` : ""} · {new Date(row.createdAt).toLocaleString("en-IN")}</p>
                  </div>
                  <select
                    value={row.status}
                    onChange={(e) => updateStatus(kind, row.id, e.target.value)}
                    className="h-8 rounded border border-[#decbb0] bg-[#fdfbf8] px-2 text-xs font-semibold text-[#590f1e]"
                  >
                    {["new", "contacted", "quoted", "closed"].map((st) => (
                      <option key={st} value={st}>{st.toUpperCase()}</option>
                    ))}
                  </select>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-[#58443b]">{row.message}</p>
                {row.imagePreview && row.imagePreview.startsWith("data:image/") && (
                  <img src={row.imagePreview} alt="Customer reference" className="mt-3 max-h-40 rounded-lg border border-[#e5d4ba]" />
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function AdminInboxView() {
  return (
    <AdminAuthGate>
      <InboxInner />
    </AdminAuthGate>
  );
}
