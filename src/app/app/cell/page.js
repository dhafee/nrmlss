import { redirect } from "next/navigation";

export default async function CellPage({ searchParams }) {
  const preview = process.env.NODE_ENV === "development" && (await searchParams).preview === "1";
  redirect(preview ? "/app/preview?tab=cell" : "/app?tab=cell");
}
