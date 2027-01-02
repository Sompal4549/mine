"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import { CheckCircle2, ShieldCheck, ArrowRight, AlertCircle } from "lucide-react";

interface Props {
  googleConfigured: boolean;
  returnApp: boolean;
  initialUser: { name: string; email: string; image: string } | null;
}

export default function MobileSignInClient({ googleConfigured, returnApp, initialUser }: Props) {
  const router = useRouter();
  const appRedirectUrl = initialUser
    ? `shriswamijewellers://auth?name=${encodeURIComponent(initialUser.name)}&email=${encodeURIComponent(initialUser.email)}&avatar=${encodeURIComponent(initialUser.image)}`
    : "";

  useEffect(() => {
    if (initialUser) {
      router.refresh();
    }
    if (returnApp && initialUser && appRedirectUrl) {
      window.location.href = appRedirectUrl;
    }
  }, [returnApp, initialUser, appRedirectUrl, router]);

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#fbf6ee] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#e5d4ba] bg-white p-8 shadow-sm">
        <p className="text-center text-[11px] font-bold uppercase tracking-[.22em] text-[#986530]">
          Shri Swami Jewellers
        </p>
        <h1 className="mt-2 text-center font-serif text-3xl font-semibold text-[#590f1e]">
          {initialUser ? "Welcome Back" : "Sign In"}
        </h1>

        {initialUser ? (
          <div className="mt-6 space-y-4 text-center">
            <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
              <CheckCircle2 className="h-5 w-5" /> Signed in as {initialUser.name}
            </div>
            <p className="text-xs text-[#6e5245]">{initialUser.email}</p>
            {returnApp && (
              <a
                href={appRedirectUrl}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#590f1e] text-sm font-semibold text-white hover:bg-[#410a15]"
              >
                Open Shri Swami App <ArrowRight className="h-4 w-4" />
              </a>
            )}
            <Link
              href="/gallery"
              className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[#decbb0] text-sm font-semibold text-[#590f1e]"
            >
              Continue Shopping
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="text-xs font-semibold text-red-700 hover:underline"
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-center text-sm text-[#6e5245]">
              Sign in with Google to save your profile, receive personalized gold rate offers, and speed up estimates &amp; checkout.
            </p>
            {googleConfigured ? (
              <button
                type="button"
                onClick={() =>
                  signIn("google", {
                    callbackUrl: returnApp ? "/auth/mobile-signin?returnApp=1" : "/",
                  })
                }
                className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#590f1e] text-sm font-semibold text-white shadow-sm hover:bg-[#410a15]"
              >
                <ShieldCheck className="h-4 w-4 text-[#f5d69e]" /> Continue with Google
              </button>
            ) : (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
                <p className="flex items-center gap-1.5 font-bold">
                  <AlertCircle className="h-4 w-4 shrink-0" /> Google OAuth Keys Pending
                </p>
                <p className="mt-1">
                  Add <code>GOOGLE_CLIENT_ID</code>, <code>GOOGLE_CLIENT_SECRET</code>, and <code>NEXTAUTH_SECRET</code> to your environment variables (`.env` / Vercel) and redeploy to activate live Google Sign-In.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
