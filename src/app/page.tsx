"use client";

import { useMemo, useState } from "react";
import { runMorningInvestigation } from "@/lib/investigation";
import type {
  Confidence,
  Finding,
  InvestigationResult,
  Point,
  Severity,
} from "@/lib/types";

type ReviewDecision = "pending" | "accepted" | "escalated" | "harmless";

const decisionCopy: Record<ReviewDecision, string> = {
  pending: "Awaiting review",
  accepted: "Accepted by Maya",
  escalated: "Escalated",
  harmless: "Marked harmless",
};

const severityClass: Record<Severity, string> = {
  low: "border-emerald-300 bg-emerald-50 text-emerald-900",
  medium: "border-amber-300 bg-amber-50 text-amber-950",
  high: "border-red-300 bg-red-50 text-red-950",
};

const confidenceCopy: Record<Confidence, string> = {
  low: "low confidence",
  medium: "medium confidence",
  high: "high confidence",
};

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
}

function pathFromPoints(points: Point[]) {
  return points.map((point) => `${point.x},${point.y}`).join(" ");
}

function SiteMap({ result }: { result: InvestigationResult }) {
  const vehicle = result.vehicleTracks[0];
  const patrol = result.dronePatrols[0];

  return (
    <section className="map-panel" aria-label="Ridgeway site map">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Spatial Review</p>
          <h2>Gate 3 to R7 corridor</h2>
        </div>
        <span className="quiet-label">not to scale</span>
      </div>

      <svg viewBox="0 0 100 100" role="img" aria-label="Site map">
        <rect x="5" y="7" width="90" height="82" rx="3" className="map-boundary" />
        <polyline points="8,15 92,15" className="perimeter-line" />
        <polyline points="14,34 38,42 56,42 72,51" className="service-road" />

        {result.zones
          .filter((zone) => zone.polygon)
          .map((zone) => (
            <polygon
              key={zone.id}
              points={pathFromPoints(zone.polygon ?? [])}
              className={`zone-fill zone-${zone.risk}`}
            />
          ))}

        <polyline
          points={pathFromPoints(vehicle.points)}
          className="vehicle-track"
        />
        <polyline points={pathFromPoints(patrol.route)} className="drone-route" />
        <polyline points={pathFromPoints(result.mission.waypoints)} className="mission-route" />

        {result.zones.map((zone) => (
          <g key={zone.id}>
            <circle
              cx={zone.position.x}
              cy={zone.position.y}
              r={zone.risk === "high" ? 2.4 : 1.9}
              className={`zone-dot dot-${zone.risk}`}
            />
            <text x={zone.position.x + 2.8} y={zone.position.y + 1.5}>
              {zone.name}
            </text>
          </g>
        ))}
      </svg>

      <div className="map-legend">
        <span><b className="legend vehicle" />Vehicle track</span>
        <span><b className="legend drone" />Drone patrol</span>
        <span><b className="legend mission" />Follow-up</span>
      </div>
    </section>
  );
}

function FindingRow({
  finding,
  decision,
  onDecision,
}: {
  finding: Finding;
  decision: ReviewDecision;
  onDecision: (decision: ReviewDecision) => void;
}) {
  return (
    <article className={`finding-row decision-${decision}`}>
      <div className="finding-topline">
        <div>
          <span className={`pill ${severityClass[finding.severity]}`}>
            {finding.severity} risk
          </span>
          <span className="confidence">{confidenceCopy[finding.confidence]}</span>
        </div>
        <span className="decision">{decisionCopy[decision]}</span>
      </div>
      <h3>{finding.title}</h3>
      <p>{finding.summary}</p>
      <dl>
        <div>
          <dt>Uncertainty</dt>
          <dd>{finding.uncertainty}</dd>
        </div>
        <div>
          <dt>Recommended action</dt>
          <dd>{finding.recommendation}</dd>
        </div>
      </dl>
      <div className="review-actions" aria-label={`Review ${finding.title}`}>
        <button
          className={decision === "accepted" ? "is-active" : ""}
          onClick={() => onDecision("accepted")}
        >
          Accept
        </button>
        <button
          className={decision === "escalated" ? "is-active danger" : ""}
          onClick={() => onDecision("escalated")}
        >
          Escalate
        </button>
        <button
          className={decision === "harmless" ? "is-active" : ""}
          onClick={() => onDecision("harmless")}
        >
          Mark harmless
        </button>
      </div>
      {decision !== "pending" ? (
        <p className="action-confirmation">{decisionCopy[decision]}</p>
      ) : null}
    </article>
  );
}

function Briefing({
  result,
  approved,
  onApprove,
}: {
  result: InvestigationResult;
  approved: boolean;
  onApprove: () => void;
}) {
  const sections = [
    ["What happened", result.briefing.happened],
    ["Likely harmless", result.briefing.harmless],
    ["Escalate", result.briefing.escalation],
    ["Drone checked", result.briefing.droneChecked],
    ["Follow-up", result.briefing.followUp],
  ] as const;

  return (
    <section className="briefing-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Morning Briefing</p>
          <h2>Draft for Nisha</h2>
        </div>
        <button className="primary-action" onClick={onApprove}>
          {approved ? "Draft approved" : "Approve draft"}
        </button>
      </div>
      {approved ? (
        <p className="panel-confirmation">Morning briefing marked ready for handoff.</p>
      ) : null}
      <p className="briefing-headline">{result.briefing.headline}</p>
      <div className="briefing-sections">
        {sections.map(([title, rows]) => (
          <div key={title}>
            <h3>{title}</h3>
            <ul>
              {rows.map((row) => (
                <li key={row}>{row}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const result = useMemo(() => runMorningInvestigation(), []);
  const [missionQueued, setMissionQueued] = useState(false);
  const [briefingApproved, setBriefingApproved] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, ReviewDecision>>(
    () =>
      Object.fromEntries(
        result.findings.map((finding) => [finding.id, "pending" as ReviewDecision]),
      ),
  );

  const reviewedCount = Object.values(decisions).filter(
    (decision) => decision !== "pending",
  ).length;

  return (
    <main className="ops-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Ridgeway Site</p>
          <h1>6:10 AM overnight review</h1>
          <p className="subhead">
            The assistant investigated the night through tools and prepared a
            briefing for the 8:00 AM review.
          </p>
        </div>
        <div className="review-meter">
          <span>{reviewedCount} of {result.findings.length} reviewed</span>
          <strong>Briefing due in 1h 50m</strong>
        </div>
      </header>

      <section className="status-strip" aria-label="Investigation status">
        <div>
          <span>Signals reviewed</span>
          <strong>{result.events.length}</strong>
        </div>
        <div>
          <span>Tools called</span>
          <strong>{result.trace.length}</strong>
        </div>
        <div>
          <span>Open follow-up</span>
          <strong>{result.mission.estimatedMinutes} min</strong>
        </div>
        <div>
          <span>Window</span>
          <strong>{formatTime(result.window.start)}-{formatTime(result.window.end)}</strong>
        </div>
      </section>

      <div className="workspace-grid">
        <SiteMap result={result} />

        <section className="timeline-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Evidence</p>
              <h2>Overnight timeline</h2>
            </div>
          </div>
          <ol className="timeline">
            {result.events.map((event) => (
              <li key={event.id}>
                <time>{formatTime(event.time)}</time>
                <div>
                  <strong>{event.label}</strong>
                  <p>{event.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="trace-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Agent Trace</p>
              <h2>Tool use</h2>
            </div>
          </div>
          <div className="trace-list">
            {result.trace.map((trace) => (
              <details key={trace.id}>
                <summary>
                  <span>{trace.toolName}</span>
                  <small>{trace.reason}</small>
                </summary>
                <pre>{JSON.stringify(trace.output, null, 2)}</pre>
              </details>
            ))}
          </div>
        </section>
      </div>

      <section className="review-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Human Review</p>
            <h2>Findings that need Maya&apos;s judgment</h2>
          </div>
          <span className="quiet-label">Evidence-backed, editable decisions</span>
        </div>
        <div className="findings-grid">
          {result.findings.map((finding) => (
            <FindingRow
              key={finding.id}
              finding={finding}
              decision={decisions[finding.id]}
              onDecision={(decision) =>
                setDecisions((current) => ({
                  ...current,
                  [finding.id]: decision,
                }))
              }
            />
          ))}
        </div>
      </section>

      <div className="bottom-grid">
        <section className="mission-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Drone Follow-up</p>
              <h2>Mission proposal</h2>
            </div>
            <span className={`pill ${severityClass[result.mission.priority]}`}>
              {result.mission.priority} priority
            </span>
          </div>
          <p>{result.mission.objective}</p>
          <ul>
            {result.mission.checks.map((check) => (
              <li key={check}>{check}</li>
            ))}
          </ul>
          <button
            className="secondary-action"
            onClick={() => setMissionQueued(true)}
          >
            {missionQueued ? "Queued for patrol" : "Send to patrol queue"}
          </button>
          {missionQueued ? (
            <p className="panel-confirmation">
              Mission added to the patrol queue for pre-brief verification.
            </p>
          ) : null}
        </section>

        <Briefing
          result={result}
          approved={briefingApproved}
          onApprove={() => setBriefingApproved(true)}
        />
      </div>
    </main>
  );
}
