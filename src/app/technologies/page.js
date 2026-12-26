import SiteContentPage from "@/components/SiteContentPage/SiteContentPage";

export const metadata = {
  title: "Technologies | NRMLSS",
  description: "The NRMLSS technology stack for continuous monitoring and health intelligence.",
};

export default function TechnologiesPage() {
  return (
    <SiteContentPage
      kicker="Platform"
      title="Technologies"
      lead="Wearables, labs, and AI coaching connected through one continuous health layer."
      sections={[
        {
          title: "Signal stack",
          body: "Always-on biometrics for sleep, strain, stress, heart, and recovery.",
          href: "/band",
          linkLabel: "Explore Band Ceramic",
        },
        {
          title: "Advanced Labs",
          body: "Clinical panels that ground wearable trends with biomarker truth.",
          href: "/nrmlss-lab",
          linkLabel: "Open Lab",
        },
        {
          title: "Coach layer",
          body: "Priorities and guidance generated from readiness and domain context.",
          href: "/app",
          linkLabel: "Open App",
        },
        {
          title: "Developer surface",
          body: "APIs and integrations for partners building on NRMLSS.",
          href: "/developers",
          linkLabel: "Developers",
        },
      ]}
    />
  );
}
