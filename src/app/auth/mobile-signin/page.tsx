import { getServerSession } from "next-auth";
import { authOptions, isGoogleAuthConfigured } from "@/lib/auth";
import MobileSignInClient from "@/components/auth/MobileSignInClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sign In — Shri Swami Jewellers",
  robots: { index: false, follow: false },
};

export default async function MobileSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ returnApp?: string }>;
}) {
  const sp = await searchParams;
  const session = await getServerSession(authOptions);
  const returnApp = sp.returnApp === "1";

  return (
    <MobileSignInClient
      googleConfigured={isGoogleAuthConfigured}
      returnApp={returnApp}
      initialUser={
        session?.user?.email
          ? {
              name: session.user.name || session.user.email.split("@")[0],
              email: session.user.email,
              image: session.user.image || "",
            }
          : null
      }
    />
  );
}
