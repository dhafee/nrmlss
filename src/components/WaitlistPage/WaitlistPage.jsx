"use client";
import "@/app/waitlist/waitlist.css";
import Link from "next/link";
import { useSignup } from "./useSignup";
import { useState } from "react";

import Copy from "@/components/Copy/Copy";
import {
  getWaitlistProductHref,
  waitlistProducts,
} from "@/data/waitlistProducts";

export default function WaitlistPage({ product, initialMode = "waitlist" }) {
  const [email, setEmail] = useState("");
  const [accessMode, setAccessMode] = useState(initialMode);
  const { submitted, pending, error, handleSubmit } = useSignup(accessMode, product.id);

  const otherProduct = waitlistProducts.find((item) => item.id !== product.id);
  const isPreorder = accessMode === "preorder";

  return (
    <main className="waitlist-page">
      <section className="waitlist-hero">
        <div className="container">
          <Copy animateOnScroll={false} delay={0.2}>
            <p className="waitlist-eyebrow">NRMLSS Waitlist</p>
            <h1>Join the waitlist for {product.name}.</h1>
          </Copy>
          <Copy animateOnScroll={false} delay={0.35}>
            <p className="bodyCopy waitlist-hero-copy">
              Get launch updates for {product.name} or request information about priority preorders.
            </p>
          </Copy>
        </div>
      </section>

      <section className="waitlist-product-shell">
        <div className="container waitlist-product-grid">
          <div className="waitlist-showcase">
            <div className="waitlist-showcase-frame">
              <img src={product.image} alt={product.name} />
              <div className="waitlist-showcase-meta">
                <p>{product.name}</p>
                <p>{product.price}</p>
              </div>
            </div>

            <div className="waitlist-showcase-copy">
              <p className="waitlist-kicker">NRMLSS hardware</p>
              <h2>{product.name}</h2>
              <p className="waitlist-lead">{product.description}</p>

              <div className="waitlist-feature-cards">
                {product.features.map((feature) => (
                  <div key={feature.title}>
                    <p className="waitlist-access-title">{feature.title}</p>
                    <p>{feature.copy}</p>
                  </div>
                ))}
              </div>

              {otherProduct ? (
                <Link
                  href={getWaitlistProductHref(otherProduct.id)}
                  className="waitlist-switch"
                >
                  View {otherProduct.name}
                </Link>
              ) : null}
            </div>
          </div>

          <aside className="waitlist-signup">
            {submitted ? (
              <div className="waitlist-success" role="status">
                <p className="waitlist-kicker light">Confirmed</p>
                <h2>
                  {isPreorder
                    ? "Preorder interest received."
                    : "You're on the list."}
                </h2>
                <p>
                  {isPreorder
                    ? `We'll follow up with next steps for your ${product.name} preorder. No payment has been taken and no device has been reserved.`
                    : `We'll email you when ${product.name} opens for early access.`}
                </p>
                <Link href="/" className="waitlist-secondary-btn">
                  Back to home
                </Link>
              </div>
            ) : (
              <form className="waitlist-form" method="post" onSubmit={handleSubmit} aria-busy={pending}>
                <input hidden name="website" tabIndex={-1} autoComplete="off" />
                <p className="waitlist-kicker light">Access options</p>
                <h2>
                  {isPreorder ? "Priority preorder" : "Join the waitlist"}
                </h2>

                <div className="waitlist-mode-toggle" role="group" aria-label="Access options">
                  <button
                    type="button"
                    disabled={pending}
                    aria-pressed={!isPreorder}
                    className={!isPreorder ? "active" : ""}
                    onClick={() => setAccessMode("waitlist")}
                  >
                    Waitlist
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    aria-pressed={isPreorder}
                    className={isPreorder ? "active" : ""}
                    onClick={() => setAccessMode("preorder")}
                  >
                    Priority preorder
                  </button>
                </div>

                <p className="waitlist-form-intro">
                  {isPreorder ? (
                    <>
                      Request preorder updates for <strong>{product.name}</strong>. No payment or reservation is made here.
                    </>
                  ) : (
                    <>
                      Enter your email to secure a free waitlist spot for{" "}
                      <strong>{product.name}</strong>.
                    </>
                  )}
                </p>

                <label className="waitlist-field">
                  <span>Email address</span>
                  <input
                    type="email"
                    name="email" disabled={pending} autoComplete="email" maxLength={254}
                    placeholder="you@email.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </label>

                {error && <p role="alert">{error}</p>}
                <button type="submit" className="waitlist-submit" disabled={pending}>
                  {pending ? "Saving…" : isPreorder ? "Request preorder updates" : "Join waitlist"}
                </button>

                <p className="waitlist-disclaimer">
                  Product updates only. <Link href="/privacy">Privacy policy</Link>
                </p>
              </form>
            )}
          </aside>
        </div>
      </section>

    </main>
  );
}
