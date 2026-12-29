"use client";
import Scramble from "@/components/Scramble/Scramble";
import "./Menu.css";
import Link from "next/link";
import BrandIcon from "@/components/BrandIcon/BrandIcon";
import { contactEmail } from "@/lib/inquiry.mjs";
import { FiArrowUpRight, FiChevronDown } from "react-icons/fi";
import { useRef, useState, useEffect } from "react";
import { usePathname } from "next/navigation";

import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

function BandLinks({ onClick }) {
  return (
    <>
      <a href="#features" onClick={onClick}><Scramble hover>Features</Scramble></a>
      <a href="#design" onClick={onClick}><Scramble hover>Design</Scramble></a>
      <a href="#faq" onClick={onClick}><Scramble hover>FAQ</Scramble></a>
    </>
  );
}

const Menu = () => {
  const pathname = usePathname();
  const isBand = pathname === "/band";
  const isResearch = pathname === "/research" || pathname?.startsWith("/research/");
  const isContact = pathname === "/touchpoint";
  const isDevelopers = pathname === "/developers" || pathname?.startsWith("/developers/");
  const showSiteNav = isDevelopers || isContact || pathname === "/" || isBand || isResearch || pathname === "/nrml" || pathname === "/privacy" || pathname === "/terms";
  const isGlassNav = pathname === "/nrmlss-lab";
  const isAppRoute =
    pathname === "/app" ||
    pathname?.startsWith("/app/") ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/content";
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const menuRef = useRef(null);
  const menuOverlayRef = useRef(null);
  const hamburgerRef = useRef(null);
  const splitTextsRef = useRef([]);
  const mainLinkSplitsRef = useRef([]);
  const lastScrollY = useRef(0);

  const scrambleText = (elements, duration = 0.4) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(elements, { opacity: 1 });
      return;
    }
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()";

    elements.forEach((char) => {
      const originalText = char.textContent;
      let iterations = 0;
      const maxIterations = Math.floor(Math.random() * 6) + 3;

      gsap.set(char, { opacity: 1 });

      const scrambleInterval = setInterval(() => {
        char.textContent = chars[Math.floor(Math.random() * chars.length)];
        iterations++;

        if (iterations >= maxIterations) {
          clearInterval(scrambleInterval);
          char.textContent = originalText;
        }
      }, 25);

      setTimeout(() => {
        clearInterval(scrambleInterval);
        char.textContent = originalText;
      }, duration * 1000);
    });
  };

  const openMenu = () => {
    setIsOpen(true);
    setIsAnimating(true);

    if (hamburgerRef.current) {
      hamburgerRef.current.classList.add("open");
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setIsAnimating(false);
      },
    });

    tl.to(menuOverlayRef.current, {
      duration: 0.75,
      scaleY: 1,
      ease: "power4.out",
    });

    const allWords = mainLinkSplitsRef.current.reduce((acc, split) => {
      return acc.concat(split.words);
    }, []);

    tl.to(
      allWords,
      {
        duration: 0.75,
        yPercent: 0,
        stagger: 0.1,
        ease: "power4.out",
      },
      "-=0.5"
    );

    const subCols = menuOverlayRef.current.querySelectorAll(
      ".menu-overlay-sub-col"
    );
    subCols.forEach((col) => {
      const links = col.querySelectorAll(".menu-sub-links a");
      tl.to(
        links,
        {
          duration: 0.75,
          y: 0,
          opacity: 1,
          stagger: 0.05,
          ease: "power4.out",
        },
        "<"
      );
    });

    tl.add(() => {
      splitTextsRef.current.forEach((split) => {
        split.chars.forEach((char, index) => {
          setTimeout(() => {
            scrambleText([char], 0.4);
          }, index * 30);
        });
      });
    }, "<");
  };

  const closeMenu = () => {
    setIsOpen(false);
    setIsAnimating(true);

    if (hamburgerRef.current) {
      hamburgerRef.current.classList.remove("open");
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setIsAnimating(false);
      },
    });

    tl.add(() => {
      const allChars = splitTextsRef.current.reduce((acc, split) => {
        return acc.concat(split.chars);
      }, []);
      gsap.to(allChars, { opacity: 0, duration: 0.2 });
    });

    const subCols = menuOverlayRef.current.querySelectorAll(
      ".menu-overlay-sub-col"
    );
    subCols.forEach((col) => {
      const links = col.querySelectorAll(".menu-sub-links a");
      tl.to(
        links,
        {
          duration: 0.3,
          y: 50,
          opacity: 0,
          stagger: -0.05,
          ease: "power3.in",
        },
        "<"
      );
    });

    const allWords = mainLinkSplitsRef.current.reduce((acc, split) => {
      return acc.concat(split.words);
    }, []);

    tl.to(
      allWords,
      {
        duration: 0.3,
        yPercent: 120,
        stagger: -0.05,
        ease: "power3.in",
      },
      "<"
    );

    tl.to(
      menuOverlayRef.current,
      {
        duration: 0.5,
        scaleY: 0,
        ease: "power3.inOut",
      },
      "-=0.1"
    );
  };

  const toggleMenu = () => {
    if (isAnimating) return;

    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  const handleLinkClick = () => {
    if (isOpen) {
      setTimeout(() => {
        closeMenu();
      }, 500);
    }
  };

  useEffect(() => {
    if (isAppRoute || !menuOverlayRef.current) return;

    gsap.set(menuOverlayRef.current, {
      scaleY: 0,
      transformOrigin: "top center",
    });

    const scrambleElements = menuOverlayRef.current.querySelectorAll(
      ".menu-items-header p, .menu-social a"
    );

    splitTextsRef.current = [];

    scrambleElements.forEach((element) => {
      const split = new SplitText(element, {
        type: "chars",
      });
      splitTextsRef.current.push(split);

      gsap.set(split.chars, {
        opacity: 0,
      });
    });

    const mainLinks =
      menuOverlayRef.current.querySelectorAll(".menu-main-link h4");
    mainLinkSplitsRef.current = [];

    mainLinks.forEach((element) => {
      const split = new SplitText(element, {
        type: "words",
        mask: "words",
      });
      mainLinkSplitsRef.current.push(split);

      gsap.set(split.words, {
        yPercent: 120,
      });
    });

    const subLinks =
      menuOverlayRef.current.querySelectorAll(".menu-sub-links a");
    gsap.set(subLinks, {
      y: 50,
      opacity: 0,
    });
  }, [isAppRoute]);

  useEffect(() => {
    if (isAppRoute) return;

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1000);
    };

    checkMobile();

    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, [isAppRoute]);

  useEffect(() => {
    if (isAppRoute) return;

    if (isMobile || isBand) {
      if (menuRef.current && !isMenuVisible) {
        menuRef.current.classList.remove("hidden");
        setIsMenuVisible(true);
      }
      return;
    }

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        if (isOpen) {
          closeMenu();
        }
        if (isMenuVisible) {
          menuRef.current.classList.add("hidden");
          setIsMenuVisible(false);
        }
      } else if (currentScrollY < lastScrollY.current) {
        if (!isMenuVisible) {
          menuRef.current.classList.remove("hidden");
          setIsMenuVisible(true);
        }
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isOpen, isMenuVisible, isMobile, isAppRoute, isBand]);

  if (isAppRoute) return null;

  return (
    <nav className={`menu${showSiteNav ? " menu--home" : ""}${isBand ? " menu--ceramic" : ""}${isGlassNav ? " menu--glass" : ""}`} ref={menuRef}>
      {showSiteNav ? (
        <div className="home-nav">
          <Link href="/" className="home-brand" onClick={handleLinkClick}>
            <BrandIcon fill="currentColor" /> NRMLSS
          </Link>
          <div className="home-links">
            {isBand ? (
              <BandLinks onClick={handleLinkClick} />
            ) : (
              <>
                <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={handleLinkClick}><Scramble hover>Home</Scramble></Link>
                <Link href="/research" aria-current={isResearch ? "page" : undefined} onClick={handleLinkClick}><Scramble hover>Research</Scramble></Link>
                <Link href="/technologies" onClick={handleLinkClick}><Scramble hover>Technologies</Scramble></Link>
                <Link href="/developers" aria-current={isDevelopers ? "page" : undefined} onClick={handleLinkClick}><Scramble hover>Developers</Scramble></Link>
              </>
            )}
            <button type="button" onClick={toggleMenu} aria-expanded={isOpen}>
              <Scramble hover>More</Scramble> <FiChevronDown aria-hidden="true" />
            </button>
          </div>
          {isBand ? (
            <a className="home-contact" href="#availability" onClick={handleLinkClick}>
              <Scramble hover>Availability</Scramble> <FiArrowUpRight aria-hidden="true" />
            </a>
          ) : isContact ? (
            <a className="home-contact" href={`mailto:${contactEmail}`} data-transition-ignore="true">
              <Scramble hover>Email us</Scramble> <FiArrowUpRight aria-hidden="true" />
            </a>
          ) : (
            <Link className="home-contact" href="/touchpoint" onClick={handleLinkClick}>
              <Scramble hover>Get in touch</Scramble> <FiArrowUpRight aria-hidden="true" />
            </Link>
          )}
        </div>
      ) : (
        <div className="menu-header" onClick={toggleMenu}>
          <h4 className="menu-logo">NRMLSS</h4>
          <button className="menu-toggle" aria-label="Toggle menu">
            <div className="menu-hamburger-icon" ref={hamburgerRef}>
              <span className="menu-item"></span>
              <span className="menu-item"></span>
            </div>
          </button>
        </div>
      )}

      <div className="menu-overlay" ref={menuOverlayRef} inert={showSiteNav && !isOpen}>
        {isBand && (
          <div className="band-shortcuts">
            <BandLinks onClick={closeMenu} />
          </div>
        )}
        <div className="menu-overlay-items">
          <div className="menu-overlay-col menu-overlay-col-sm">
            <div className="menu-items-header">
              <p>Root</p>
            </div>
            <div className="menu-main-links">
              <Link
                href="/"
                className="menu-main-link menu-main-link--soft"
                onClick={handleLinkClick}
              >
                <h4>home</h4>
              </Link>
              <Link
                href="/nrmlss-lab"
                className="menu-main-link menu-main-link--soft"
                onClick={handleLinkClick}
              >
                <h4>lab</h4>
              </Link>
              <Link
                href="/app"
                className="menu-main-link menu-main-link--soft"
                onClick={handleLinkClick}
              >
                <h4>app</h4>
              </Link>
            </div>
          </div>
          <div className="menu-overlay-col menu-overlay-col-lg">
            <div className="menu-overlay-sub-col">
              <div className="menu-items-header">
                <p>Platform</p>
              </div>
              <div className="menu-sub-links">
                <Link href="/band" onClick={handleLinkClick}>
                  <Scramble hover>Band Ceramic</Scramble>
                </Link>
                <Link href="/waitlist" onClick={handleLinkClick}>
                  <Scramble hover>Waitlist</Scramble>
                </Link>
                {showSiteNav && (
                  <Link href="/technologies" onClick={handleLinkClick}>
                    <Scramble hover>Technologies</Scramble>
                  </Link>
                )}
                <Link href="/developers" onClick={handleLinkClick}>
                  <Scramble hover>Developers</Scramble>
                </Link>
                <Link href="/research" onClick={handleLinkClick}>
                  <Scramble hover>Research</Scramble>
                </Link>
              </div>
            </div>
            <div className="menu-overlay-sub-col">
              <div className="menu-items-header">
                <p>Company</p>
              </div>
              <div className="menu-sub-links">
                <Link href="/careers" onClick={handleLinkClick}>
                  <Scramble hover>Careers</Scramble>
                </Link>
                <Link href="/press" onClick={handleLinkClick}>
                  <Scramble hover>Press</Scramble>
                </Link>
                <Link href="/pitch" onClick={handleLinkClick}>
                  <Scramble hover>Investor deck</Scramble>
                </Link>
                <Link href="/privacy" onClick={handleLinkClick}>
                  <Scramble hover>Privacy Policy</Scramble>
                </Link>
                <Link href="/terms" onClick={handleLinkClick}>
                  <Scramble hover>Terms of Service</Scramble>
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="menu-overlay-footer">
          <div className="menu-social">
            <span className="menu-social-label">Social</span>
            <a href="https://www.instagram.com/nrmlss1" onClick={handleLinkClick}>
              Instagram
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Menu;
