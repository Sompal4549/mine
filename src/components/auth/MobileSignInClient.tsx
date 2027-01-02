"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import { CheckCircle2, ArrowRight, AlertCircle } from "lucide-react";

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
            {initialUser.image ? (
              <div className="flex justify-center">
                <img
                  src={initialUser.image}
                  alt={initialUser.name}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 rounded-full object-cover ring-2 ring-[#C18A32] shadow-sm"
                />
              </div>
            ) : null}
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
              onClick={() => {
                if (window.confirm("Are you sure you want to logout?")) {
                  signOut();
                }
              }}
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
                className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#1a73e8] px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1765cc]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white">
                  <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                </span>
                <span>Continue with Google</span>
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
