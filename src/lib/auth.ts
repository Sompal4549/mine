import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { upsertLead } from "@/lib/ecommerce-store";

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";

export const isGoogleAuthConfigured = Boolean(googleClientId && googleClientSecret);

/** Whether to request sensitive Google People API scopes (phone numbers & addresses). */
export const requestGooglePeopleScopes = process.env.GOOGLE_REQUEST_PEOPLE_SCOPES === "true";

const nextAuthSecret = process.env.NEXTAUTH_SECRET?.trim();
if (!nextAuthSecret && process.env.NODE_ENV === "production") {
  // Fail closed in production: never fall back to ADMIN_API_TOKEN or a
  // hardcoded dev secret. NextAuth will refuse to start without a secret,
  // which is the intended secure behavior.
  console.error(
    "[auth] NEXTAUTH_SECRET is not set in production. Admin/customer sessions are disabled until NEXTAUTH_SECRET is configured."
  );
} else if (!nextAuthSecret) {
  console.warn(
    "[auth] NEXTAUTH_SECRET is not set. Using an ephemeral dev-only secret. NEVER deploy this to production."
  );
}

interface GoogleProfileExtra {
  sub?: string;
  given_name?: string;
  family_name?: string;
  email_verified?: boolean;
  locale?: string;
  picture?: string;
}

interface PeopleApiResponse {
  phoneNumbers?: Array<{ value?: string; canonicalForm?: string; metadata?: { primary?: boolean } }>;
  addresses?: Array<{
    formattedValue?: string;
    city?: string;
    region?: string;
    postalCode?: string;
    country?: string;
    metadata?: { primary?: boolean };
  }>;
  locales?: Array<{ value?: string }>;
}

async function fetchGooglePeopleDetails(accessToken: string): Promise<{
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  locale?: string;
}> {
  try {
    const res = await fetch(
      "https://people.googleapis.com/v1/people/me?personFields=phoneNumbers,addresses,locales",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return {};
    const data = (await res.json()) as PeopleApiResponse;

    const primaryPhone =
      data.phoneNumbers?.find((p) => p.metadata?.primary) ?? data.phoneNumbers?.[0];
    const primaryAddr =
      data.addresses?.find((a) => a.metadata?.primary) ?? data.addresses?.[0];

    return {
      phone: primaryPhone?.canonicalForm || primaryPhone?.value || undefined,
      address: primaryAddr?.formattedValue || undefined,
      city: primaryAddr?.city || undefined,
      state: primaryAddr?.region || undefined,
      postalCode: primaryAddr?.postalCode || undefined,
      country: primaryAddr?.country || undefined,
      locale: data.locales?.[0]?.value || undefined,
    };
  } catch {
    // People API is optional — fails gracefully if not enabled in Cloud Console yet
    return {};
  }
}

export const authOptions: NextAuthOptions = {
  secret:
    nextAuthSecret ||
    (process.env.NODE_ENV === "production"
      ? undefined
      : "ssj-dev-ephemeral-do-not-use-in-production"),
  session: {
    strategy: "jwt",
  },
  providers: isGoogleAuthConfigured
    ? [
        GoogleProvider({
          clientId: googleClientId,
          clientSecret: googleClientSecret,
          authorization: {
            params: {
              scope: [
                "openid",
                "email",
                "profile",
                ...(requestGooglePeopleScopes
                  ? [
                      "https://www.googleapis.com/auth/user.phonenumbers.read",
                      "https://www.googleapis.com/auth/user.addresses.read",
                    ]
                  : []),
              ].join(" "),
              ...(requestGooglePeopleScopes ? { prompt: "consent" } : {}),
            },
          },
        }),
      ]
    : [],
  pages: {
    signIn: "/auth/mobile-signin",
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (user?.email) {
        const gp = (profile || {}) as GoogleProfileExtra;
        const extra = requestGooglePeopleScopes && account?.access_token
          ? await fetchGooglePeopleDetails(account.access_token)
          : {};
        const locationParts = [extra.city, extra.state, extra.country].filter(Boolean);

        try {
          await upsertLead({
            name: user.name || user.email.split("@")[0],
            givenName: gp.given_name,
            familyName: gp.family_name,
            email: user.email,
            emailVerified: gp.email_verified,
            googleSub: gp.sub,
            phone: extra.phone,
            address: extra.address,
            city: extra.city,
            state: extra.state,
            postalCode: extra.postalCode,
            country: extra.country,
            locale: extra.locale || gp.locale,
            avatarUrl: user.image || gp.picture || undefined,
            location: locationParts.length > 0 ? locationParts.join(", ") : undefined,
            provider: account?.provider === "google" ? "google" : "email",
            source: "web_google_signin",
          });
        } catch (err) {
          console.error("[auth] Failed to record sign-in lead:", err);
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.name = user.name;
        token.email = user.email;
        token.picture = user.image;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.name = token.name || session.user.name;
        session.user.email = token.email || session.user.email;
        session.user.image = (token.picture as string | undefined) || session.user.image;
      }
      return session;
    },
  },
};
