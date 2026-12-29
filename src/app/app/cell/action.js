"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { cellExample } from "@/lib/cell-examples.mjs";
import { requestCellDemo, cellFailure } from "@/lib/cell-demo.mjs";

let pending;
let pendingExample;

export async function runCellDemo(preview, example) {
  const h = await headers();
  const host = h.get("host");
  if (process.env.NODE_ENV !== "development" || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
      h.get("origin") !== "http://" + host) return { error: "Open the local NRMLSS dashboard to run this example." };
  if (preview !== true && !(await auth.api.getSession({ headers: h }))) return { error: "Sign in again to run this example." };
  const id = cellExample(example);
  if (!id) return { error: cellFailure(new Error("Unknown example")) };
  if (pending && pendingExample !== id) return { error: cellFailure(new Error("Busy")) };
  try {
    pendingExample = id;
    pending ??= requestCellDemo(fetch, id).finally(() => { pending = undefined; pendingExample = undefined; });
    const counts = await pending;
    return { ...counts, completedAt: Date.now() };
  } catch (error) {
    if (error.message === "Quota") return { error: cellFailure(error), retryAt: error.retryAt };
    return { error: cellFailure(error) };
  }
}
