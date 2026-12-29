import SiteContentPage from "@/components/SiteContentPage/SiteContentPage";

export const metadata = {
  title: "For Organizations | NRMLSS",
  description: "NRMLSS for clinics, performance teams, and organizations that need continuous health context.",
};

export default function OrganizationsPage() {
  return (
    <SiteContentPage
      kicker="Platform"
      title="For organizations"
      lead="Bring continuous monitoring, labs, and care-ready summaries into clinic and team workflows."
      sections={[
        {
          title: "Clinic workflows",
          body: "Domain views and lab context designed for care teams, not consumer dashboards alone.",
        },
        {
          title: "Performance teams",
          body: "Readiness and recovery signals across athletes or high-load cohorts.",
        },
        {
          title: "Care share",
          body: "Opt-in summaries patients can send to clinicians when they choose.",
        },
        {
          title: "Partner with us",
          body: "Pilot access opens through touchpoint conversations.",
          href: "/touchpoint?topic=research",
          linkLabel: "Talk to NRMLSS",
        },
      ]}
    />
  );
}
