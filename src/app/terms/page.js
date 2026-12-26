import Link from "next/link";
import LegalPage from "@/components/LegalPage/LegalPage";

export const metadata = {
  title: "Terms of Service | NRMLSS",
  description: "Rules for using NRMLSS websites, health tools and AI previews, including account security and limits on medical use.",
};

const sections = [
  {
    id: "access",
    title: "Using NRMLSS",
    body: <>
      <p>By using the NRMLSS website, dashboard or model previews, you agree to these terms. If you disagree, please do not use the services.</p>
      <p>You may use the services for lawful personal use or on behalf of an organization that has authorized you to do so. You must be able to enter into these terms for yourself or the organization you represent.</p>
    </>,
  },
  {
    id: "medical-use",
    title: "Limits on medical use",
    body: <>
      <p>NRMLSS tools are for learning about health data and exploring research. They do not provide medical advice, diagnosis, treatment or emergency monitoring. Do not use them to make clinical decisions or guide patient care.</p>
      <p>Discuss health concerns with a qualified healthcare professional. If you think you may be experiencing an emergency, contact local emergency services immediately.</p>
    </>,
  },
  {
    id: "accounts",
    title: "Account security",
    body: <>
      <p>Provide accurate account details and keep your email account secure. You are responsible for activity under your account. Keep passwords and one-time codes private and sign out on shared devices.</p>
      <p>If you suspect someone else has accessed your account, contact us promptly using the address below. Never send us a password or sign-in code.</p>
    </>,
  },
  {
    id: "uploads",
    title: "Your data and uploads",
    body: <>
      <p>Only submit information you have permission to use. Obtain permission before recording anyone. Remove unnecessary personal details from reports, images and audio before selecting them for processing.</p>
      <p>You retain your rights in the material you submit. You authorize NRMLSS to process it to provide the features you use. Our <Link href="/privacy">Privacy Policy</Link> explains what we process, what we save and how to request deletion.</p>
    </>,
  },
  {
    id: "models",
    title: "AI results and model rules",
    body: <>
      <p>AI can miss details, misread units or generate incorrect information. Check extracted values against the original report before saving and review transcripts against the recording. You are responsible for how you use and share results.</p>
      <p>Features that use MedGemma are subject to Google’s <a href="https://developers.google.com/health-ai-developer-foundations/terms">Health AI Developer Foundations Terms of Use</a>. Section 3.2 is incorporated into these terms and you must follow it, including the <a href="https://developers.google.com/health-ai-developer-foundations/prohibited-use-policy">Prohibited Use Policy</a>.</p>
      <p>You must comply with applicable laws and regulations and must not use these features in a way that could cause a regulator to classify Google as a medical device manufacturer.</p>
    </>,
  },
  {
    id: "conduct",
    title: "Acceptable use",
    body: <>
      <p>Do not access another person’s records without permission, bypass access controls, disrupt the service or upload harmful files. Do not present a generated answer as a verified clinical finding.</p>
      <p>We may restrict access to protect users or investigate misuse. If you believe your access was restricted in error, contact us for review.</p>
    </>,
  },
  {
    id: "availability",
    title: "Previews and availability",
    body: <>
      <p>Experimental features can change or become unavailable. Keep original reports and recordings you need. The dashboard is not a permanent archive.</p>
      <p>Product descriptions and proposed studies describe work in development. A waitlist or preorder preview does not confirm a purchase, reserve a device or guarantee access to a study.</p>
    </>,
  },
  {
    id: "contact",
    title: "Updates and contact",
    body: <>
      <p>When we revise these terms, we’ll post the changes here and update the date above. Nothing in these terms limits rights you have under applicable law that cannot be waived.</p>
      <p>For questions about these terms or your access, email <a href="mailto:dispatch@nrmlss.co?subject=Terms%20of%20Service">dispatch@nrmlss.co</a>. Please leave health records out of your message.</p>
    </>,
  },
];

export default function TermsPage() {
  return <LegalPage title="Terms of Service" updated="2026-12-26" sections={sections}
    summary="What to expect from NRMLSS and how to use our health tools, research previews and AI models responsibly." />;
}
