"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import BrandIcon from "@/components/BrandIcon/BrandIcon";
import NrmlWorkspace from "./NrmlWorkspace";
import Biomarkers from "./Biomarkers";
import { loadVisionHistory } from "@/app/app/actions";
import NrmlVision from "./NrmlVision";
import Wearable from "./Wearable";
import "./HealthOverview.css";
import ResearchHub from "./ResearchHub";
import { signOut } from "@/lib/auth-client";

const navItems = [
  { id: "nrml", label: "NRML" },
  { id: "labs", label: "Labs" },
  { id: "biomarkers", label: "Biomarkers" },
  { id: "wearable", label: "Wearable" },
  { id: "research", label: "Research" },
];

const dashboardTabs = new Set(["nrml", "labs", "biomarkers", "wearable", "research", "audio", "scholar", "atlas"]);
const legacyWearableTabs = new Set(["today", "recovery", "domains"]);

function resolveTab(tab) {
  if (tab === "cell" || tab === "visual") return "labs";
  if (tab === "audio" || tab === "scholar" || tab === "atlas") return "nrml";
  if (legacyWearableTabs.has(tab)) return "wearable";
  return dashboardTabs.has(tab) ? tab : "nrml";
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "NR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function AppShell({ user, data, reviewer = false, preview = false, initialTab = "nrml", localVision = false }) {
  const router = useRouter();


  const [tab, setTab] = useState(resolveTab(initialTab));
  const [model, setModel] = useState(["audio", "scholar", "atlas"].includes(initialTab) ? initialTab : "one");
  const workspace = tab === "labs" ? "vision" : tab === "nrml" ? model : undefined;
  const [askTurns, setAskTurns] = useState(preview ? [] : data.askTurns || []);
  const [askApproved, setAskApproved] = useState(false);
  const [reports, setReports] = useState(preview ? [] : null);
  const [historyError, setHistoryError] = useState("");
  const [view, setView] = useState(["cell", "visual"].includes(initialTab) ? initialTab : "upload");
  const [selected, setSelected] = useState("");
  const [askTopic, setAskTopic] = useState("");
  useEffect(() => {
    if (reports !== null || !["labs", "biomarkers"].includes(tab)) return;
    let live = true;
    setHistoryError("");
    loadVisionHistory().then(result => {
      if (!live) return;
      if (result.error) setHistoryError(result.error);
      else setReports(result.reports);
    }).catch(() => { if (live) setHistoryError("Couldn’t load history. Refresh to try again."); });
    return () => { live = false; };
  }, [tab, reports]);
  const [labContext, setLabContext] = useState(null);
  const week = data.week;

  function navigate(id) {
    if (id !== "nrml") { setLabContext(null); setAskTopic(""); }
    setTab(resolveTab(id));
    window.scrollTo(0, 0);
  }

  const displayName = user?.name || "Member";
  const initials = getInitials(displayName);
  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="nrmlss-app" data-dev={process.env.NODE_ENV === "development" || undefined} data-nrml={workspace} data-page={tab}>
      <aside className="app-sidebar">
        <div className="app-sidebar-top">
          <Link href="/" className="app-brand" aria-label="NRMLSS home">
            <span className="app-brand-mark">
              <BrandIcon fill="#ffffff" width={22} height={21} />
            </span>
            <span className="app-brand-name">NRMLSS</span>
          </Link>
          <p className="app-sidebar-eyebrow">Models and research</p>
        </div>

        <nav className="app-sidebar-nav" aria-label="App">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tab === item.id ? "is-active" : ""}
              aria-current={tab === item.id ? "page" : undefined}
              onClick={() => navigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="app-sidebar-foot">
          <div className="app-user-chip">
            <span className="app-user-avatar">{initials}</span>
            <div>
              <strong>{displayName}</strong>
              <span>{data?.deviceName || user?.email}</span>
            </div>
          </div>
          {!preview && (
            <button className="app-sidebar-link" onClick={handleSignOut}>Sign out</button>
          )}
          {reviewer && <Link href="/app/access" className="app-sidebar-link">Access requests</Link>}
          <Link href="/nrml" className="app-sidebar-link">Model family</Link>
          <Link href="/research" className="app-sidebar-link">Research journal</Link>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div>
            {!workspace && tab !== "wearable" && <p className="app-topbar-kicker">{data?.dateLabel || "Today"}</p>}
            <h1>
              {tab === "wearable" && "Wearable"}
              {tab === "biomarkers" && "Biomarkers"}
              {tab === "labs" && (["cell", "visual"].includes(view) ? "Labs" : "NRML Vision")}
              {tab === "research" && "Research"}
              {tab === "nrml" && (model === "one" ? "Ask NRML" : model === "audio" ? "NRML Audio" : model === "scholar" ? "NRML Scholar" : model === "atlas" ? "NRML Atlas" : "NRML")}
            </h1>
            {workspace && !(tab === "labs" && ["cell", "visual"].includes(view)) && (
              <p className="nrml-context">
                {preview ? "Sample data" : data.dateLabel || "Today"} · {data.syncedLabel}
              </p>
            )}
          </div>
          <div className="app-topbar-meta">
            {!workspace && tab !== "wearable" && <span className="app-pill">{data.syncedLabel}</span>}
            {!preview && <button className="mobile-signout" onClick={handleSignOut}>Sign out</button>}
          </div>
        </header>

        <div className="app-content">
          {tab === "wearable" && (
            <Wearable
              openLabs={() => navigate("labs")}
              openBiomarkers={() => navigate("biomarkers")}
            />
          )}

          {tab === "research" && <ResearchHub openCell={() => { setView("cell"); navigate("labs"); }} />}

          {historyError && ["labs","biomarkers"].includes(tab) && <p role="alert">{historyError}</p>}
          <div hidden={tab !== "biomarkers"}>
            {reports ? <Biomarkers reports={reports} week={week} preview={preview}
              weeklyChat={data.enabledModels.includes("one")}
              openReport={id => {
                setView(id ? "history" : "upload");
                setSelected(id || "");
                navigate("labs");
              }}
              ask={(topic, context) => {
                setAskTopic(topic);
                setLabContext(context);
                setModel("one");
                navigate("nrml");
              }} /> : !historyError && <p role="status">Loading biomarkers…</p>}
          </div>
          <div hidden={tab !== "labs"}>
            <NrmlVision onBiomarkers={() => navigate("biomarkers")} reports={reports} setReports={setReports} selected={selected} setSelected={setSelected}
              view={view} setView={setView} active={tab === "labs"} preview={preview} userName={user?.name} localVision={localVision} onAsk={context => {
              setLabContext(context);
              setModel("one");
              navigate("nrml");
            }} />
          </div>

          <div hidden={tab !== "nrml"}>
            <NrmlWorkspace active={tab === "nrml"} audioEnabled={localVision} askTopic={askTopic} preview={preview} week={week} enabledModels={data.enabledModels}
              model={model} setModel={setModel} askTurns={askTurns} setAskTurns={setAskTurns} askApproved={askApproved}
              setAskApproved={setAskApproved} userName={user?.name} labContext={labContext}
              onLeaveReport={() => { setLabContext(null); setAskTopic(""); }} onBackToLabs={() => navigate("labs")} />
          </div>
        </div>
      </div>

      <nav className="app-bottom-nav" aria-label="Mobile">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? "is-active" : ""}
            aria-current={tab === item.id ? "page" : undefined}
            onClick={() => navigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
