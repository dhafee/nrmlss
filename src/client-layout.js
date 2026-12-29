"use client";
import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";

import { ReactLenis } from "lenis/react";

export default function ClientLayout({ children, menu, footer, cart }) {
  const pageRef = useRef();
  const pathname = usePathname();

  const isLegal = pathname === "/privacy" || pathname === "/terms";
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 1000);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if ((isLegal || pathname === "/") && window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, isLegal]);

  const showFooter =
    pathname !== "/lookbook" &&
    pathname !== "/app" &&
    !pathname?.startsWith("/app/") &&
    pathname !== "/login" &&
    pathname !== "/signup" &&
    pathname !== "/content";

  if (pathname === "/pitch") return children;

  const page = (
    <>
      <div className="page" ref={pageRef}>
        {menu}
        {children}
        {showFooter ? footer : null}
      </div>
      {cart}
    </>
  );

  // Native scroll on mobile — Lenis smoothTouch causes noticeable lag.
  if (isMobile || isLegal || pathname === "/nrml" || pathname === "/touchpoint") {
    return page;
  }

  return (
    <ReactLenis
      root
      options={{
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        smoothTouch: false,
        syncTouch: false,
        touchMultiplier: 2,
        wheelMultiplier: 1,
        lerp: 0.1,
      }}
    >
      {page}
    </ReactLenis>
  );
}
