import { and, asc, between, desc, eq, gte, lte } from "drizzle-orm";

import { buildWeek, weekDates } from "./health-signals.mjs";
import { gatewayConfig } from "./nrml-gateway.mjs";
import { db } from "@/db";
import {
  biomarker,
  dailySnapshot,
  device,
  domain,
  domainBiomarker,
  domainStatus,
  insight,
  labPanel,
  nrmlConversation,
  timelineEvent,
} from "@/db/schema";

function titleCaseStatus(status) {
  if (!status) return "Steady";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function availabilityLabel(value) {
  if (value === "available") return "Available";
  if (value === "waitlist") return "Waitlist";
  return "Coming soon";
}

function formatTimelineTime(date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

function formatTopbarDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatSyncedLabel(lastSyncedAt) {
  if (!lastSyncedAt) return "Band not synced";
  const minutes = Math.max(
    0,
    Math.round((Date.now() - new Date(lastSyncedAt).getTime()) / 60000),
  );
  if (minutes <= 1) return "Band synced just now";
  if (minutes < 60) return `Band synced ${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return `Band synced ${hours}h ago`;
}

export function getWeeklySnapshots(userId, date) {
  return db.select().from(dailySnapshot).where(and(
    eq(dailySnapshot.userId, userId),
    between(dailySnapshot.date, weekDates(date)[0], date),
  )).orderBy(asc(dailySnapshot.date));
}

export async function getAskTurns(userId) {
  const [row] = await db.select().from(nrmlConversation)
    .where(eq(nrmlConversation.userId, userId))
    .orderBy(desc(nrmlConversation.updatedAt))
    .limit(1);
  return Array.isArray(row?.turns) ? row.turns : [];
}

export async function saveAskTurn(userId, turn) {
  const [row] = await db.select().from(nrmlConversation)
    .where(eq(nrmlConversation.userId, userId))
    .orderBy(desc(nrmlConversation.updatedAt))
    .limit(1);
  const turns = [...(Array.isArray(row?.turns) ? row.turns : []), turn].slice(-20);
  if (row) {
    await db.update(nrmlConversation).set({ turns, updatedAt: new Date() })
      .where(eq(nrmlConversation.id, row.id));
  } else {
    await db.insert(nrmlConversation).values({
      id: crypto.randomUUID(), userId, turns,
    });
  }
  return turns;
}

export async function clearAskTurns(userId) {
  await db.delete(nrmlConversation).where(eq(nrmlConversation.userId, userId));
}

export async function getAppDashboardData(userId) {
  const today = new Date().toISOString().slice(0, 10);

  const [
    devices,
    snapshots,
    domainRows,
    domainStatusRows,
    domainMarkerRows,
    insights,
    timeline,
    panels,
  ] = await Promise.all([
    db.select().from(device).where(eq(device.userId, userId)).limit(1),
    getWeeklySnapshots(userId, today),
    db.select().from(domain).where(eq(domain.isActive, true)).orderBy(asc(domain.sortOrder)),
    db
      .select()
      .from(domainStatus)
      .where(and(eq(domainStatus.userId, userId), eq(domainStatus.date, today))),
    db
      .select({
        domainId: domainBiomarker.domainId,
        biomarkerId: domainBiomarker.biomarkerId,
        sortOrder: domainBiomarker.sortOrder,
        name: biomarker.name,
        shortName: biomarker.shortName,
      })
      .from(domainBiomarker)
      .innerJoin(biomarker, eq(domainBiomarker.biomarkerId, biomarker.id))
      .orderBy(asc(domainBiomarker.sortOrder)),
    db
      .select()
      .from(insight)
      .where(
        and(
          eq(insight.userId, userId),
          eq(insight.activeOn, today),
          eq(insight.isDismissed, false),
        ),
      )
      .orderBy(asc(insight.createdAt)),
    db
      .select()
      .from(timelineEvent)
      .where(and(
        eq(timelineEvent.userId, userId),
        gte(timelineEvent.occurredAt, new Date(Date.now() - 86400000)),
        lte(timelineEvent.occurredAt, new Date()),
      ))
      .orderBy(desc(timelineEvent.occurredAt))
      .limit(12),
    db
      .select()
      .from(labPanel)
      .where(eq(labPanel.isActive, true))
      .orderBy(asc(labPanel.sortOrder)),
  ]);

  const snapshot = snapshots.find(row => row.date === today);
  const pairedDevice = devices[0] || null;
  const statusByDomain = Object.fromEntries(
    domainStatusRows.map((row) => [row.domainId, row]),
  );
  const markersByDomain = domainMarkerRows.reduce((acc, row) => {
    if (!acc[row.domainId]) acc[row.domainId] = [];
    acc[row.domainId].push(row.shortName || row.name);
    return acc;
  }, {});

  const domains = domainRows.map((row) => {
    const statusRow = statusByDomain[row.id];
    return {
      id: row.id,
      title: row.title,
      summary: statusRow?.summary || row.description || "",
      status: statusRow?.status ? titleCaseStatus(statusRow.status) : "No data",
      markers: markersByDomain[row.id] || [],
    };
  });

  return {
    dateLabel: formatTopbarDate(new Date(today)),
    week: buildWeek(snapshots, today),
    enabledModels: gatewayConfig()?.models ?? [],
    askTurns: await getAskTurns(userId),
    syncedLabel: pairedDevice ? formatSyncedLabel(pairedDevice.lastSyncedAt) : "Manual check-ins",
    deviceName: pairedDevice?.name || "No band paired",
    today: snapshot
      ? {
          recoveryPercent: snapshot.recoveryPercent,
          sleepDebtMinutes: snapshot.sleepDebtMinutes,
          stressLevel: snapshot.stressLevel,
          summary: snapshot.summary || snapshot.primaryActionBody,
          primaryActionTitle: snapshot.primaryActionTitle || "Daily summary",
        }
      : null,
    domains,
    timeline: timeline.map((event) => ({
      id: event.id,
      time: formatTimelineTime(event.occurredAt),
      title: event.title,
      body: event.body || "",
    })),
    insights: [...insights]
      .sort((a, b) => {
        const rank = { high: 0, medium: 1, low: 2 };
        return (rank[a.priority] ?? 9) - (rank[b.priority] ?? 9);
      })
      .map((item) => ({
        id: item.id,
        title: item.title,
        body: item.body,
        tag: item.tag || titleCaseStatus(item.kind),
        kind: item.kind,
        priority: item.priority || "medium",
        domainId: item.domainId || null,
      })),
    labPanels: panels.map((panel) => ({
      id: panel.id,
      title: panel.title,
      count: String(panel.biomarkerCount),
      status: availabilityLabel(panel.availability),
      description: panel.description,
    })),
  };
}
