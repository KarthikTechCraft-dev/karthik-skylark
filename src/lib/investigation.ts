import { traceToolCall } from "./tools";
import type {
  AccessLog,
  DronePatrol,
  Finding,
  FollowUpMission,
  InvestigationResult,
  MorningBriefing,
  OvernightEvent,
  SiteZone,
  ToolCallTrace,
  VehicleTrack,
} from "./types";

const REVIEW_WINDOW = {
  start: "2026-04-17T20:00:00+05:30",
  end: "2026-04-18T06:10:00+05:30",
};

function buildFindings(
  events: OvernightEvent[],
  access: AccessLog[],
  drones: DronePatrol[],
): Finding[] {
  const failedSwipes = access.filter((log) => log.result === "failed");
  const gateObservation = drones
    .flatMap((patrol) => patrol.observations)
    .find((observation) => observation.zoneId === "gate-3");
  const yardObservation = drones
    .flatMap((patrol) => patrol.observations)
    .find((observation) => observation.zoneId === "yard-r7");

  return [
    {
      id: "finding-r7-corridor",
      title: "R7 corridor activity is related enough to review together",
      severity: "medium",
      confidence: "medium",
      status: "needs-review",
      evidenceIds: [
        "evt-0118-fence",
        "evt-0133-vehicle",
        "evt-0205-drone",
        "veh-track-77",
      ],
      summary:
        "The fence alert, unconfirmed vehicle path, and drone route all touch the Gate 3 to R7 corridor. The timing suggests a shared operational story, but the plate was not confirmed.",
      uncertainty:
        "The vehicle identity is not proven. The fence signal may still be wind noise.",
      recommendation:
        "Review as one corridor incident and ask the contractor desk to confirm whether Dev Patel used this route.",
    },
    {
      id: "finding-gate-3",
      title: "Gate 3 fence alert is likely harmless",
      severity: "low",
      confidence: gateObservation?.confidence ?? "medium",
      status: "likely-harmless",
      evidenceIds: ["evt-0118-fence", "evt-0205-drone"],
      summary:
        "The vibration burst was short and later drone coverage found Gate 3 closed with no visible breach.",
      uncertainty:
        "Drone coverage happened after the alert, so it reduces concern but does not prove what caused the original vibration.",
      recommendation:
        "Do not escalate the fence alert by itself. Keep it attached to the R7 corridor review.",
    },
    {
      id: "finding-badge-c184",
      title: "Badge C-184 needs access-team follow-up",
      severity: "high",
      confidence: failedSwipes.length >= 3 ? "high" : "medium",
      status: "escalate",
      evidenceIds: failedSwipes.map((log) => log.id),
      summary:
        "The same contractor badge failed three times at Access Point B, including one attempt after the vehicle path had ended.",
      uncertainty:
        "This may be a bad access group assignment, but repeated attempts outside the expected window make it worth checking before the morning review.",
      recommendation:
        "Escalate to access control and confirm the contractor schedule, badge entitlements, and supervisor intent.",
    },
    {
      id: "finding-drone-coverage",
      title: "Drone patrol reduced perimeter risk but left one open question",
      severity: "medium",
      confidence: yardObservation?.confidence ?? "medium",
      status: "follow-up",
      evidenceIds: ["drone-d12", "evt-0205-drone"],
      summary:
        "D-12 verified Gate 3 and crossed R7. It found no person in the yard, but saw a fading heat trace near the service road.",
      uncertainty:
        "The drone did not dwell long enough to verify whether the vehicle stopped or only passed by.",
      recommendation:
        "Run a short follow-up route across Gate 3, R7, and Access Point B before 8:00 AM.",
    },
  ];
}

function buildBriefing(findings: Finding[], mission: FollowUpMission): MorningBriefing {
  return {
    headline:
      "No confirmed breach overnight, but the R7 corridor and repeated badge failures need review before the 8:00 AM briefing.",
    happened: [
      "A short fence alert occurred near Gate 3 at 01:18.",
      "An unconfirmed vehicle moved along the service road beside restricted yard R7 around 01:33.",
      "Badge C-184 failed three times at Access Point B between 01:26 and 03:12.",
    ],
    harmless: [
      "Gate 3 is likely not a standalone security incident because D-12 later observed the gate closed with no visible breach.",
    ],
    escalation: findings
      .filter((finding) => finding.status === "escalate")
      .map((finding) => finding.recommendation),
    droneChecked: [
      "D-12 crossed Gate 3 and R7 after the alerts.",
      "The drone saw no person in R7 and no open gate, but it did observe a fading heat trace near the service road.",
    ],
    followUp: [
      mission.objective,
      "Ask the contractor desk whether Dev Patel was expected near Access Point B during the failed attempts.",
    ],
  };
}

export function runMorningInvestigation(): InvestigationResult {
  const trace: ToolCallTrace[] = [];
  const window = REVIEW_WINDOW;

  const siteZones = traceToolCall(
    trace,
    "get_site_zones",
    "Load the site layout before interpreting spatial signals.",
    { siteId: "ridgeway" },
  ) as SiteZone[];

  const events = traceToolCall(
    trace,
    "get_overnight_events",
    "Find raw overnight signals that Maya needs to triage.",
    window,
  ) as OvernightEvent[];

  const access = traceToolCall(
    trace,
    "get_access_logs",
    "Check whether access-control activity explains or contradicts the alerts.",
    window,
  ) as AccessLog[];

  const vehicles = traceToolCall(
    trace,
    "get_vehicle_tracks",
    "Look for movement near restricted zones.",
    window,
  ) as VehicleTrack[];

  const drones = traceToolCall(
    trace,
    "get_drone_patrols",
    "Check what the scheduled patrol actually verified.",
    window,
  ) as DronePatrol[];

  traceToolCall(
    trace,
    "correlate_signals",
    "Group signals by time, space, and shared identifiers before drafting conclusions.",
    {
      eventIds: events.map((event) => event.id),
      accessLogIds: access.map((log) => log.id),
      vehicleTrackIds: vehicles.map((track) => track.id),
      dronePatrolIds: drones.map((patrol) => patrol.id),
    },
  );

  const mission = traceToolCall(
    trace,
    "create_follow_up_mission",
    "Create a short mission only for unresolved questions, not for already-closed issues.",
    {
      targetZoneIds: ["gate-3", "yard-r7", "access-b"],
      objective: "Verify the R7 corridor before the 8:00 AM review.",
    },
  ) as FollowUpMission;

  const findings = buildFindings(events, access, drones);

  return {
    generatedAt: "2026-04-18T06:10:00+05:30",
    window,
    events,
    zones: siteZones,
    vehicleTracks: vehicles,
    dronePatrols: drones,
    trace,
    findings,
    mission,
    briefing: buildBriefing(findings, mission),
  };
}
