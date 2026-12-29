import SiteContentPage from "@/components/SiteContentPage/SiteContentPage";

export const metadata = {
  title: "Press | NRMLSS",
  description: "Press and media resources for NRMLSS.",
};

export default function PressPage() {
  return (
    <SiteContentPage
      kicker="Connect"
      title="Press"
      lead="Media inquiries, brand assets, and product announcements for NRMLSS."
      sections={[
        {
          title: "Media contact",
          body: "For interviews and press kits, reach the NRMLSS team through Touchpoint.",
          href: "/touchpoint?topic=press",
          linkLabel: "Contact",
        },
        {
          title: "Product narrative",
          body: "NRMLSS connects continuous wearable signals, Advanced Labs, and coaching into one health intelligence layer.",
        },
        {
          title: "Brand",
          body: "Use NRMLSS in all caps. Avoid altering the logomark without approval.",
        },
      ]}
    />
  );
}
