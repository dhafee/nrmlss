import SiteContentPage from "@/components/SiteContentPage/SiteContentPage";

export const metadata = {
  title: "Clinical Brief | NRMLSS",
  description: "A concise clinical framing of NRMLSS continuous health intelligence.",
};

export default function ClinicalBriefPage() {
  return (
    <SiteContentPage
      kicker="Company"
      title="Clinical Brief"
      lead="How NRMLSS frames continuous wearable signals and labs for earlier, clearer care decisions."
      sections={[
        {
          title: "Signal with context",
          body: "Daily readiness and domain status sit next to lab ground truth when available.",
        },
        {
          title: "Actionable summaries",
          body: "Outputs are written for care teams — short, ranked, and protocol-friendly.",
        },
        {
          title: "Research lens",
          body: "Ongoing work into biomarkers, recovery, and intervention timing.",
          href: "/research",
          linkLabel: "Visit Research",
        },
        {
          title: "Request a briefing",
          body: "Clinical partners can request a deeper walkthrough.",
          href: "/touchpoint?topic=clinical",
          linkLabel: "Contact",
        },
      ]}
    />
  );
}
