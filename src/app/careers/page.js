import SiteContentPage from "@/components/SiteContentPage/SiteContentPage";

export const metadata = {
  title: "Careers | NRMLSS",
  description: "Careers at NRMLSS — building continuous health intelligence.",
};

export default function CareersPage() {
  return (
    <SiteContentPage
      kicker="Company"
      title="Careers"
      lead="We’re building the continuous health layer for individuals, clinics, and performance teams."
      sections={[
        {
          title: "Open roles",
          body: "Roles will post here as the team expands across product, clinical, and platform.",
        },
        {
          title: "How we work",
          body: "Design and engineering stay close to real health workflows — clarity over clutter.",
        },
        {
          title: "Not seeing a fit?",
          body: "Send a note with what you’d build at NRMLSS.",
          href: "/touchpoint?topic=careers",
          linkLabel: "Get in touch",
        },
      ]}
    />
  );
}
