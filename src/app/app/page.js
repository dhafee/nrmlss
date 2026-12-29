import { Instrument_Serif } from "next/font/google";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import AppShell from "@/components/AppShell/AppShell";
import { getAppDashboardData } from "@/lib/app-data";
import { auth } from "@/lib/auth";
import { localVisionEnabled } from "@/lib/nrml-gateway.mjs";
import "@/components/AppShell/AppShell.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});

export const metadata = {
  title: "NRMLSS App | Continuous Health Intelligence",
  description:
    "Explore NRML models, review lab results, and follow research from the NRMLSS dashboard.",
};

export default async function AppPage({ searchParams }) {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h });

  if (!session) {
    redirect("/login");
  }

  const { tab } = await searchParams;
  const data = await getAppDashboardData(session.user.id);

  return (
    <main className={instrumentSerif.variable}>
      <AppShell initialTab={tab === "cell" || (tab === "visual" && process.env.NODE_ENV === "development") ? tab : "nrml"} user={session.user} data={data} localVision={localVisionEnabled(h)} />
    </main>
  );
}
