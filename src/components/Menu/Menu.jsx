"use client";
import Scramble from "@/components/Scramble/Scramble";
import "./Menu.css";
import Image from "next/image";
import Link from "next/link";
import BrandIcon from "@/components/BrandIcon/BrandIcon";
import { contactEmail } from "@/lib/inquiry.mjs";
import { FiArrowUpRight, FiChevronDown, FiInstagram, FiMail } from "react-icons/fi";
import { useRef, useState, useEffect } from "react";
import { usePathname } from "next/navigation";

const groups = [
  ["Explore", [["Home", "/"], ["NRMLSS Lab", "/nrmlss-lab"], ["App access", "/app"]]],
  ["Platform", [["NRML Models", "/nrml"], ["Research", "/research"], ["Developers", "/developers"]]],
  ["Company", [["Careers", "/careers"], ["Get in touch", "/touchpoint"]]],
];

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
  const showSiteNav = pathname === "/careers" || isDevelopers || isContact || pathname === "/" || isBand || isResearch || pathname === "/nrml" || pathname === "/privacy" || pathname === "/terms";
  const isGlassNav = pathname === "/nrmlss-lab";
  const isAppRoute =
    pathname === "/app" ||
    pathname?.startsWith("/app/") ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/content";
  const [isOpen, setIsOpen] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const menuRef = useRef(null);
  const toggleRef = useRef(null);
  const lastScrollY = useRef(0);
  const toggleMenu = () => setIsOpen(open => !open);
  const closeMenu = () => setIsOpen(false);
  const handleLinkClick = closeMenu;

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen || !menuRef.current) return;
    menuRef.current.querySelector("#site-directory").scrollTop = 0;
    const dismissOutside = event => {
      if (!menuRef.current?.contains(event.target)) closeMenu();
    };
    const escape = event => {
      if (event.key === "Escape") {
        closeMenu();
        toggleRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [isOpen]);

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
                <Link href="/band" onClick={handleLinkClick}><Scramble hover>NRMLSS Smart Band</Scramble></Link>
                <Link href="/developers" aria-current={isDevelopers ? "page" : undefined} onClick={handleLinkClick}><Scramble hover>Developers</Scramble></Link>
              </>
            )}
            <button type="button" ref={toggleRef} aria-controls="site-directory" onClick={toggleMenu} aria-expanded={isOpen}>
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
            <Link className="home-contact" href={pathname === "/careers" ? "/touchpoint?topic=careers" : "/touchpoint"} onClick={handleLinkClick}>
              <Scramble hover>Get in touch</Scramble> <FiArrowUpRight aria-hidden="true" />
            </Link>
          )}
        </div>
      ) : (
        <div className="menu-header" onClick={toggleMenu}>
          <h4 className="menu-logo">NRMLSS</h4>
          <button type="button" ref={toggleRef} className="menu-toggle" aria-label="Toggle menu" aria-controls="site-directory" aria-expanded={isOpen}>
            <div className={`menu-hamburger-icon${isOpen ? " open" : ""}`}>
              <span className="menu-item"></span>
              <span className="menu-item"></span>
            </div>
          </button>
        </div>
      )}

      <div id="site-directory" className="menu-overlay" inert={!isOpen} data-lenis-prevent="">
        {isBand && (
          <div className="band-shortcuts">
            <BandLinks onClick={closeMenu} />
          </div>
        )}
        <div className="directory-grid">
          {groups.map(([heading, links]) => (
            <section key={heading} aria-label={heading}>
              <p>{heading}</p>
              {links.map(([label, href]) => (
                <Link key={href} href={href} onClick={closeMenu}
                  aria-current={pathname === href ? "page" : undefined}>
                  {label}
                  {href === "/app" && <FiArrowUpRight aria-hidden="true" />}
                </Link>
              ))}
            </section>
          ))}
          <Link className="directory-band" href="/band" onClick={closeMenu}
            aria-current={isBand ? "page" : undefined}>
            <Image src="/band/hero.webp" fill sizes="(max-width: 760px) 94vw, 32vw" alt="" />
            <span>NRMLSS<br />Smart Band</span>
            <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <div className="directory-footer">
          <a href={`mailto:${contactEmail}`} data-transition-ignore="true" onClick={closeMenu}>
            <FiMail aria-hidden="true" />{contactEmail}
          </a>
          <a href="https://www.instagram.com/nrmlss1" onClick={closeMenu}>
            <FiInstagram aria-hidden="true" />Instagram
          </a>
          <Link href="/privacy" onClick={closeMenu}>Privacy policy</Link>
          <Link href="/terms" onClick={closeMenu}>Terms of service</Link>
        </div>
      </div>
    </nav>
  );
};

export default Menu;
