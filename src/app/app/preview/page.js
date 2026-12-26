import { notFound } from "next/navigation";
import { headers } from "next/headers";
import AppShell from "@/components/AppShell/AppShell";
import { sampleWeek } from "@/lib/sample-week.mjs";
import { localDemoEnabled, localVisionEnabled } from "@/lib/nrml-gateway.mjs";
import "@/components/AppShell/AppShell.css";

export default async function DashboardPreview({ searchParams }) {
  if (process.env.NODE_ENV !== "development") notFound();
  const week = sampleWeek();
  const enabledModels = localDemoEnabled() ? ["one"] : [];
  const { tab } = await searchParams;
  return (
    <main>
      <AppShell preview localVision={localVisionEnabled(await headers())} initialTab={["nrml", "labs", "biomarkers", "audio"].includes(tab) ? tab : "today"} user={{ name: "Demo member" }} data={{
        week, enabledModels, dateLabel: "Preview · Sample data",
        deviceName: "Preview only", syncedLabel: "Manual check-ins",
        domains: [
          { id: "sleep", title: "Sleep", summary: "Sleep duration and timing.", status: "No data", markers: ["Sleep duration", "Sleep timing"] },
          { id: "heart", title: "Heart health", summary: "Heart rate and variability.", status: "No data", markers: ["Resting heart rate", "HRV"] },
        ],
        labPanels: [
          { id: "sample", title: "Sample panel", count: "3", status: "Preview", description: "Sample catalog entry. No lab results are attached to this preview." },
        ],
      }} />
    </main>
  );
}
