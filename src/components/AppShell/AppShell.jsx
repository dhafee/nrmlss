"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import BrandIcon from "@/components/BrandIcon/BrandIcon";
import NrmlWorkspace from "./NrmlWorkspace";
import Biomarkers from "./Biomarkers";
import { loadVisionHistory } from "@/app/app/actions";
import NrmlVision from "./NrmlVision";
import { CheckIn, HealthOverview } from "./HealthOverview";
import { signOut } from "@/lib/auth-client";

const navItems = [
  { id: "today", label: "Today" },
  { id: "recovery", label: "Recovery" },
  { id: "domains", label: "Domains" },
  { id: "biomarkers", label: "Biomarkers" },
  { id: "labs", label: "Labs" },
  { id: "nrml", label: "NRML" },
];

function statusTone(status) {
  const map = {
    "No data": "unknown",
    Ready: "good",
    Good: "good",
    Steady: "steady",
    Watch: "watch",
    Caution: "caution",
    Available: "good",
    Waitlist: "watch",
    "Coming soon": "watch",
  };
  return map[status] || "steady";
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "NR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatNumber(value, fallback = "—") {
  if (value == null || Number.isNaN(Number(value))) return fallback;
  const num = Number(value);
  return Number.isInteger(num) ? String(num) : num.toFixed(1);
}

function priorityLabel(priority) {
  if (priority === "high") return "High";
  if (priority === "low") return "Low";
  return "Medium";
}

export default function AppShell({ user, data, preview = false, initialTab = "today", localVision = false }) {
  const router = useRouter();
  const domains = data?.domains || [];
  const today = data?.today;
  const insights = data?.insights || [];
  const timeline = data?.timeline || [];
  const labPanels = data?.labPanels || [];

  const [tab, setTab] = useState(initialTab === "audio" ? "nrml" : initialTab);
  const [activeDomain, setActiveDomain] = useState(domains[0]?.id || "");
  const [model, setModel] = useState(initialTab === "audio" ? "audio" : "one");
  const workspace = tab === "labs" ? "vision" : tab === "nrml" ? model : undefined;
  const [sampleWeek, setSampleWeek] = useState(preview ? data.week : null);
  const [askTurns, setAskTurns] = useState(preview ? [] : data.askTurns || []);
  const [askApproved, setAskApproved] = useState(false);
  const [reports, setReports] = useState(preview ? [] : null);
  const [historyError, setHistoryError] = useState("");
  const [view, setView] = useState("upload");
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
  const week = preview ? sampleWeek : data.week;
  const day = week.at(-1);
  const hasRecovery = today?.recoveryPercent != null ||
    today?.sleepDebtMinutes != null || Boolean(today?.stressLevel);

  function navigate(id) {
    if (id !== "nrml") { setLabContext(null); setAskTopic(""); }
    setTab(id);
    window.scrollTo(0, 0);
  }

  const domain =
    domains.find((item) => item.id === activeDomain) || domains[0] || null;
  const displayName = user?.name || "Member";
  const initials = getInitials(displayName);
  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="nrmlss-app" data-dev={process.env.NODE_ENV === "development" || undefined} data-nrml={workspace}>
      <aside className="app-sidebar">
        <div className="app-sidebar-top">
          <Link href="/" className="app-brand" aria-label="NRMLSS home">
            <span className="app-brand-mark">
              <BrandIcon fill="#ffffff" width={22} height={21} />
            </span>
            <span className="app-brand-name">NRMLSS</span>
          </Link>
          <p className="app-sidebar-eyebrow">Personal health</p>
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
          <Link href="/nrml" className="app-sidebar-link">Model family</Link>
          <Link href="/nrmlss-lab" className="app-sidebar-link">
            About Lab
          </Link>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div>
            {!workspace && <p className="app-topbar-kicker">{data?.dateLabel || "Today"}</p>}
            <h1>
              {tab === "today" && "Today"}
              {tab === "recovery" && "Recovery"}
              {tab === "domains" && "Domains"}
              {tab === "biomarkers" && "Biomarkers"}
              {tab === "labs" && "NRML Vision"}
              {tab === "nrml" && (model === "one" ? "Ask NRML" : model === "audio" ? "NRML Audio" : "NRML")}
            </h1>
            {workspace && (
              <p className="nrml-context">
                {preview ? "Sample data" : data.dateLabel || "Today"} · {data.syncedLabel}
              </p>
            )}
          </div>
          <div className="app-topbar-meta">
            {!workspace && <span className="app-pill">{data.syncedLabel}</span>}
            <CheckIn key={day.date} day={day}
              onPreviewSave={preview ? values => setSampleWeek([
                ...week.slice(0, -1), { date: day.date, values },
              ]) : undefined}
            />
            {!preview && <button className="mobile-signout" onClick={handleSignOut}>Sign out</button>}
          </div>
        </header>

        <div className="app-content">
          {tab === "today" && (
            <section className="app-view app-today">
              <HealthOverview week={week} openModel={id => {
                setModel(id);
                navigate("nrml");
              }} />
              {preview && <p className="preview-note">Sample dashboard · Changes last until you reload. Only the original sample week can be used for a local demo.</p>}
              {today?.summary && <article className="health-card">
                <h2>{today.primaryActionTitle}</h2>
                <p>{today.summary}</p>
              </article>}
              {insights.length > 0 && (
                <article className="health-card">
                  <h2>Today’s priorities</h2>
                  {insights.map(item => (
                    <details key={item.id}>
                      <summary>{item.title} · {priorityLabel(item.priority)} priority</summary>
                      <p>{item.body}</p>
                    </details>
                  ))}
                </article>
              )}
              {today?.stressLevel && <p>Stress · {today.stressLevel}</p>}
            </section>
          )}

          {tab === "recovery" && (
            <section className="app-view app-recovery">
              <article className="health-card">
                <h2>Sleep and energy</h2>
                <p>Today’s check-in · {day.values.sleepHours == null ? "Sleep not recorded" : `${day.values.sleepHours} hours of sleep`} · {day.values.energy == null ? "Energy not recorded" : `Energy ${day.values.energy}/10`}</p>
                <button className="app-btn" onClick={() => {
                  setModel("pulse");
                  navigate("nrml");
                }}>Review sleep with NRML Pulse</button>
              </article>
              {hasRecovery && <div className="app-grid-3">
                <article className="app-stat-card">
                  <p className="app-label">Overnight recovery</p>
                  <strong>
                    {today?.recoveryPercent != null
                      ? `${formatNumber(today.recoveryPercent)}%`
                      : "—"}
                  </strong>
                  <span>From last night’s recovery load</span>
                </article>
                <article className="app-stat-card">
                  <p className="app-label">Sleep debt</p>
                  <strong>
                    {today?.sleepDebtMinutes != null
                      ? `${today.sleepDebtMinutes}m`
                      : "—"}
                  </strong>
                  <span>Rolling recovery balance</span>
                </article>
                <article className="app-stat-card">
                  <p className="app-label">Stress level</p>
                  <strong>{today?.stressLevel || "—"}</strong>
                  <span>Latest stress stream reading</span>
                </article>
              </div>}

              <article className="app-panel app-timeline-panel">
                <div className="app-panel-head">
                  <h2>Last 24 hours</h2>
                  <span className="app-chip">UTC</span>
                </div>
                <div className="app-timeline">
                  {timeline.length ? (
                    timeline.map((event) => (
                      <div className="app-timeline-row" key={event.id}>
                        <span>{event.time}</span>
                        <div>
                          <strong>{event.title}</strong>
                          <p>{event.body}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="app-timeline-row">
                      <span>—</span>
                      <div>
                        <strong>No timeline yet</strong>
                        <p>No events recorded in the last 24 hours.</p>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            </section>
          )}

          {tab === "domains" && (
            <section className="app-view app-domains">
              <div className="app-domains-layout">
                <aside className="app-domains-rail" aria-label="Health domains">
                  <p className="app-label">All domains</p>
                  <div className="app-domains-rail-list">
                    {domains.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={
                          activeDomain === item.id
                            ? "app-domain-rail-item is-active"
                            : "app-domain-rail-item"
                        }
                        onClick={() => setActiveDomain(item.id)}
                      >
                        <span
                          className={`app-dot app-dot--${statusTone(item.status)}`}
                        />
                        <span className="app-domain-rail-copy">
                          <strong>{item.title}</strong>
                          <span>{item.status}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </aside>

                {domain ? (
                  <article className="app-domain-stage">
                    <div className="app-domain-stage-top">
                      <div>
                        <p className="app-label">Selected domain</p>
                        <h2>{domain.title}</h2>
                      </div>
                      <span
                        className={`app-chip app-chip--${statusTone(domain.status)}`}
                      >
                        {domain.status}
                      </span>
                    </div>

                    <p className="app-domain-summary">{domain.summary}</p>

                    <div className="app-domain-markers">
                      <div className="app-domain-markers-head">
                        <p className="app-label">Key biomarkers</p>
                        <span>{domain.markers.length} tracked</span>
                      </div>
                      <ul className="app-domain-marker-list">
                        {domain.markers.map((marker, index) => (
                          <li key={marker}>
                            <span className="app-domain-marker-index">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <strong>{marker}</strong>
                            <span className="app-domain-marker-meta">
                              In domain
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="app-domain-actions">
                      <button
                        type="button"
                        className="app-btn"
                        onClick={() => navigate("labs")}
                      >
                        View related labs
                      </button>
                      <button
                        type="button"
                        className="app-btn-ghost"
                        onClick={() => {
                          setModel(domain.id === "sleep" || domain.id === "heart" ? "pulse" :
                            domain.id === "fitness" ? "motion" : "one");
                          navigate("nrml");
                        }}
                      >
                        Explore NRML
                      </button>
                    </div>
                  </article>
                ) : (
                  <article className="app-domain-stage">
                    <p className="app-domain-summary">
                      No domains available yet.
                    </p>
                  </article>
                )}
              </div>
            </section>
          )}

          {historyError && ["labs","biomarkers"].includes(tab) && <p role="alert">{historyError}</p>}
          <div hidden={tab !== "biomarkers"}>
            {reports ? <Biomarkers reports={reports} week={week} preview={preview}
              weeklyChat={data.enabledModels.includes("one") && (!preview || sampleWeek === data.week)}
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
            }}>
              <section className="app-view app-labs">
              <article className="app-panel app-labs-hero">
                <div className="app-panel-head">
                  <h2>Advanced Labs</h2>
                </div>
                <p>Browse available panels and the biomarkers they cover.</p>
                <div className="app-domain-actions">
                  <Link href="/nrmlss-lab" className="app-btn">Explore NRMLSS Lab</Link>
                </div>
              </article>

              <div className="app-labs-grid">
                {labPanels.map((panel) => (
                  <article className="app-panel" key={panel.id}>
                    <div className="app-panel-head">
                      <h3>{panel.title}</h3>
                      <span
                        className={`app-chip app-chip--${statusTone(panel.status)}`}
                      >
                        {panel.status}
                      </span>
                    </div>
                    <p className="app-labs-count">
                      <span aria-hidden="true">✦</span>
                      {panel.count} biomarkers
                    </p>
                    <p>
                      {panel.description ||
                        "Results sync into Domains once collected. Typical return: a few business days."}
                    </p>
                  </article>
                ))}
              </div>
              </section>
            </NrmlVision>
          </div>

          <div hidden={tab !== "nrml"}>
            <NrmlWorkspace active={tab === "nrml"} audioEnabled={localVision} askTopic={askTopic} preview={preview} week={week} enabledModels={preview && sampleWeek !== data.week ? [] : data.enabledModels}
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
