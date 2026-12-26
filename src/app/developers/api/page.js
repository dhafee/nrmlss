import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";
import Scramble from "@/components/Scramble/Scramble";
import Examples from "../Examples";

export const metadata = {
  title: "API preview | NRMLSS Developers",
  description: "Explore the proposed NRMLSS API with sample requests and responses for health data integrations.",
};

const endpoints = [
  {
    name: "Daily snapshot", icon: "daily",
    description: "Read one day of sleep, energy and activity.",
    input: { method: "GET", path: "/v1/daily/2026-05-14" },
    output: { date: "2026-05-14", sleep_hours: 7, energy: 7, steps: 7200 },
  },
  {
    name: "Health domains", icon: "domains",
    description: "Find the signals available in each domain.",
    input: { method: "GET", path: "/v1/domains" },
    output: { sleep: ["sleep_hours"], heart: ["resting_heart_rate", "hrv"], activity: ["steps"] },
  },
  {
    name: "Lab orders", icon: "labs",
    description: "Request a lab panel and track its status.",
    input: { method: "POST", path: "/v1/lab-orders", body: { member_id: "sample_01", panel: "iron" } },
    output: { order_id: "order_01", panel: "iron", status: "pending" },
  },
  {
    name: "Care sharing", icon: "sharing",
    description: "Share selected readings with a care team.",
    input: { method: "POST", path: "/v1/care-shares", body: { team_id: "team_01", scope: "sleep", duration_days: 7 } },
    output: { share_id: "share_01", scope: "sleep", status: "pending_approval" },
  },
];

export default function DevelopersApiPage() {
  return (
    <>
      <section className="dev-section dev-api" aria-labelledby="api-heading">
        <Link className="dev-back" href="/developers"><FiArrowLeft aria-hidden="true" /> Developers</Link>
        <header>
          <div>
            <h1 id="api-heading"><Scramble>API preview</Scramble></h1>
            <p>These proposed endpoints use fictional data. The public API and sandbox keys are still in development.</p>
          </div>
          <Link className="dev-primary" href="/touchpoint?topic=developers">Request access <FiArrowUpRight aria-hidden="true" /></Link>
        </header>
        <Examples items={endpoints} api />
      </section>
      <section className="dev-resources" aria-label="Planned integrations">
        <article><h3>Device connections</h3><p>We plan to bring readings from different wearable devices into a common format.</p></article>
        <article><h3>Webhooks</h3><p>Planned events will tell your app when a device sync finishes or lab results arrive.</p></article>
        <article><h3>Sandbox access</h3><p>We’re planning sample profiles so you can test integrations without using personal health data.</p></article>
      </section>
    </>
  );
}
