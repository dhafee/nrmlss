import Link from "next/link";
import LegalPage from "@/components/LegalPage/LegalPage";

export const metadata = {
  title: "Privacy Policy | NRMLSS",
  description: "What NRMLSS processes when you sign in, track health data or use NRML, and how to manage your information.",
};

const sections = [
  {
    id: "account",
    title: "Your account",
    body: <>
      <p>You can browse our website without signing in. When you request app access, we store your name, verified email address, request status and review dates. Our team uses these details to review your request and manage dashboard access.</p>
      <p>We use session cookies to keep you signed in. Session records may include your IP address and browser details. If you use a password, we store a hash of it. We use Resend to deliver temporary sign-in codes and access decisions.</p>
    </>,
  },
  {
    id: "contact-form",
    title: "Contact and product updates",
    body: <><p>When you <Link href="/touchpoint">contact us</Link>, we store your name, email address, topic, message and any organization you provide so our team can respond. If email notifications are enabled, we also send these details to our team through Resend. Please leave personal health information out of your inquiry.</p>
      <p>When you subscribe, join a waitlist or request preorder updates, we store your email address, signup type and any selected product. We use these details to send requested updates and notify our team through Resend. To stop updates, email <a href="mailto:info@nrmlsss.com">info@nrmlsss.com</a>.</p></>,
  },
  {
    id: "health-data",
    title: "Health data",
    body: <>
      <p>When you save a check-in, we use entries such as sleep, steps and energy levels to show daily readings and changes over time. We store saved entries with your account so you can return to them.</p>
      <p>When you confirm a lab import, we save the selected biomarkers, values, units, test date and any reference ranges you enter. We may also save the source page number so you can check a result against your report.</p>
    </>,
  },
  {
    id: "uploads",
    title: "Files and recordings",
    body: <>
      <p><strong>Lab reports.</strong> Your browser reads the report to suggest values for review. If you request a second reading, the app sends the selected page or text excerpt to the model service. The saved lab record excludes the original file, filename and full extracted text.</p>
      <p><strong>Medical images.</strong> Selecting an image for analysis can start processing immediately. The app sends the image and any comparison image you select to the model service.</p>
      <p><strong>Audio.</strong> When you record or upload a clip, the browser measures pauses, pitch and timing on this device, and the model service can transcribe the recording in memory. The current audio preview does not save the clip or transcript to your account.</p>
      <p><strong>Scholar.</strong> A search sends topic keywords to Europe PMC to find published research. Keep personal and medical identifiers out of searches.</p>
      <p><strong>Atlas.</strong> Atlas requests weather and air-quality estimates from Open-Meteo using predefined city coordinates. These two previews can use local AI to rank sources. They do not save searches to your account.</p>
    </>,
  },
  {
    id: "nrml",
    title: "Questions you ask NRML",
    body: <>
      <p>Some answers come from calculations on your readings. For AI answers, the app can send your question and relevant health measurements to the configured model service. Lab questions may include the names of tests in your report.</p>
      <p>The signed-in weekly chat keeps the latest 20 exchanges, including references to readings. The separate report chat is temporary. Avoid putting names, contact details or other identifiers in questions unless needed.</p>
    </>,
  },
  {
    id: "sharing",
    title: "Sharing and research",
    body: <>
      <p>We do not sell personal health data. Service providers working under contract may process information to host the service, store records or deliver email. Model processing can happen outside your browser, even when the model runs on a local server.</p>
      <p>Using the app does not enroll you in a research study. If you are invited to participate, review the study information about what researchers would collect, who could access it and how to withdraw before deciding.</p>
    </>,
  },
  {
    id: "retention",
    title: "Storage and deletion",
    body: <>
      <p>The dashboard’s weekly view limits what you see. Older entries can remain in your account. You can edit today’s check-in, remove imported results from your lab history and clear your weekly conversation.</p>
      <p>Removing a result may leave references in past conversations. Clear the conversation separately and delete any copies you saved on your device. Contact us to request deletion of other records or your account.</p>
    </>,
  },
  {
    id: "rights",
    title: "Your rights and contact",
    body: <>
      <p>To request access, a correction or deletion, email <a href="mailto:info@nrmlsss.com?subject=Privacy%20request">info@nrmlsss.com</a> from your account address. Describe the request without attaching health records, passwords or sign-in codes. We may need to verify your identity.</p>
      <p>Your rights depend on the law that applies to you. You can raise a concern with your local data protection authority. In Ghana, contact the <a href="https://dataprotection.org.gh/">Data Protection Commission</a>.</p>
      <p>We’ll update the date above when this policy changes. For rules on using NRMLSS, read our <Link href="/terms">Terms of Service</Link>.</p>
    </>,
  },
];

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" updated="2026-12-26" sections={sections}
    summary="How NRMLSS handles your health information, what stays in your account and how you can manage it." />;
}
