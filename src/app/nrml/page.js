import { headers } from "next/headers";
import { localVisionEnabled } from "@/lib/nrml-gateway.mjs";
import ModelExplorer from "./ModelExplorer";
import "./playground.css";

export const metadata = {
  title: "NRML Model Family | NRMLSS",
  description: "Explore the capabilities of ten NRML models in development and discover use cases across health, performance and research.",
};

export default async function NrmlPage() {
  const local = process.env.NODE_ENV === "development" && localVisionEnabled(await headers());
  return <ModelExplorer local={local} />;
}
