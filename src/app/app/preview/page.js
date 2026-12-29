import { requireAccess } from "@/lib/app-access";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import AppShell from "@/components/AppShell/AppShell";
import { sampleWeek } from "@/lib/sample-week.mjs";
import { localDemoEnabled, localVisionEnabled } from "@/lib/nrml-gateway.mjs";
import "@/components/AppShell/AppShell.css";

export default async function DashboardPreview({ searchParams }) {
  if (process.env.NODE_ENV !== "development") notFound();
  await requireAccess();
  const week = sampleWeek();
  const enabledModels = localDemoEnabled() ? ["one"] : [];
  const { tab } = await searchParams;
  return (
    <main>
      <AppShell preview localVision={localVisionEnabled(await headers())} initialTab={["nrml", "labs", "cell", "visual", "biomarkers", "wearable", "research", "audio", "scholar", "atlas", "today", "recovery", "domains"].includes(tab) ? tab : "nrml"} user={{ name: "Demo member" }} data={{
        week, enabledModels, dateLabel: "Preview · Sample data",
        deviceName: "Preview only", syncedLabel: "Manual check-ins",
        today: {
          recoveryPercent: 72,
          sleepDebtMinutes: 40,
          stressLevel: "Steady",
          summary: "Sample recovery preview. Full daily tracking is coming to the mobile apps.",
          primaryActionTitle: "Keep the week readable",
        },
        insights: [
          { id: "preview-sleep", title: "Review last night’s sleep", body: "Use Pulse to compare this sample week with the recorded nights.", priority: "medium" },
        ],
        timeline: [
          { id: "preview-checkin", time: "7:10 AM", title: "Morning check-in", body: "Sample energy and sleep entries for this preview." },
        ],
        domains: [
          { id: "sleep", title: "Sleep", summary: "Sleep duration and timing.", status: "Steady", markers: ["Sleep duration", "Sleep timing"] },
          { id: "heart", title: "Heart health", summary: "Heart rate and variability.", status: "No data", markers: ["Resting heart rate", "HRV"] },
          { id: "fitness", title: "Fitness", summary: "Activity and recovery across the week.", status: "No data", markers: ["Steps", "Active time"] },
          { id: "metabolic", title: "Metabolic health", summary: "Lab markers for energy and glucose patterns.", status: "No data", markers: ["Glucose", "HbA1c"] },
        ],
        labPanels: [
          { id: "sample", title: "Sample panel", count: "3", status: "Preview", description: "Sample catalog entry. No lab results are attached to this preview." },
        ],
      }} />
    </main>
  );
}
