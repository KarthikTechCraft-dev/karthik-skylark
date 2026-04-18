import type {
  AccessLog,
  DronePatrol,
  OvernightEvent,
  SiteZone,
  VehicleTrack,
} from "./types";

export const zones: SiteZone[] = [
  {
    id: "perimeter-north",
    name: "North perimeter fence",
    kind: "perimeter",
    risk: "medium",
    position: { x: 15, y: 16 },
    polygon: [
      { x: 8, y: 10 },
      { x: 92, y: 10 },
      { x: 92, y: 15 },
      { x: 8, y: 15 },
    ],
  },
  {
    id: "gate-3",
    name: "Gate 3",
    kind: "gate",
    risk: "medium",
    position: { x: 18, y: 32 },
  },
  {
    id: "yard-r7",
    name: "Restricted storage yard R7",
    kind: "yard",
    risk: "high",
    position: { x: 64, y: 36 },
    polygon: [
      { x: 54, y: 22 },
      { x: 82, y: 24 },
      { x: 80, y: 48 },
      { x: 55, y: 50 },
    ],
  },
  {
    id: "access-b",
    name: "Access Point B",
    kind: "access",
    risk: "high",
    position: { x: 44, y: 58 },
  },
  {
    id: "work-zone-c",
    name: "Active work zone C",
    kind: "work-zone",
    risk: "medium",
    position: { x: 70, y: 70 },
    polygon: [
      { x: 58, y: 62 },
      { x: 84, y: 60 },
      { x: 86, y: 82 },
      { x: 60, y: 84 },
    ],
  },
  {
    id: "service-road",
    name: "Service road",
    kind: "road",
    risk: "low",
    position: { x: 35, y: 42 },
  },
];

export const overnightEvents: OvernightEvent[] = [
  {
    id: "evt-0118-fence",
    time: "2026-04-18T01:18:00+05:30",
    label: "Fence vibration near Gate 3",
    source: "fence",
    zoneId: "gate-3",
    severity: "medium",
    summary:
      "Short vibration burst on the north-west fence line. Weather station shows gusts in the same period.",
  },
  {
    id: "evt-0126-access",
    time: "2026-04-18T01:26:00+05:30",
    label: "Failed badge swipe",
    source: "access",
    zoneId: "access-b",
    severity: "medium",
    summary:
      "Badge C-184 failed at Access Point B outside the approved contractor window.",
  },
  {
    id: "evt-0133-vehicle",
    time: "2026-04-18T01:33:00+05:30",
    label: "Vehicle near restricted yard",
    source: "vehicle",
    zoneId: "yard-r7",
    severity: "high",
    summary:
      "Camera LPR could not confirm the plate. Track crossed the service road beside R7.",
  },
  {
    id: "evt-0141-access",
    time: "2026-04-18T01:41:00+05:30",
    label: "Second failed badge swipe",
    source: "access",
    zoneId: "access-b",
    severity: "medium",
    summary:
      "Same badge failed again. Door controller reports valid credential but wrong access group.",
  },
  {
    id: "evt-0205-drone",
    time: "2026-04-18T02:05:00+05:30",
    label: "Drone patrol crossed Gate 3 and R7",
    source: "drone",
    zoneId: "yard-r7",
    severity: "low",
    summary:
      "Patrol D-12 passed Gate 3 and R7 after the alerts. No open gate or fence breach observed.",
  },
  {
    id: "evt-0312-access",
    time: "2026-04-18T03:12:00+05:30",
    label: "Third failed badge swipe",
    source: "access",
    zoneId: "access-b",
    severity: "high",
    summary:
      "A third attempt with the same badge happened after the vehicle had left the R7 area.",
  },
  {
    id: "evt-0520-supervisor",
    time: "2026-04-18T05:20:00+05:30",
    label: "Supervisor note left incomplete",
    source: "supervisor",
    zoneId: "access-b",
    severity: "medium",
    summary:
      "Raghav noted 'contractor badge issue maybe linked to yard route' but did not finish the handoff.",
  },
];

export const accessLogs: AccessLog[] = [
  {
    id: "acc-0126",
    time: "2026-04-18T01:26:00+05:30",
    accessPointId: "access-b",
    badgeId: "C-184",
    workerName: "Dev Patel",
    result: "failed",
    reason: "Wrong access group",
  },
  {
    id: "acc-0141",
    time: "2026-04-18T01:41:00+05:30",
    accessPointId: "access-b",
    badgeId: "C-184",
    workerName: "Dev Patel",
    result: "failed",
    reason: "Wrong access group",
  },
  {
    id: "acc-0312",
    time: "2026-04-18T03:12:00+05:30",
    accessPointId: "access-b",
    badgeId: "C-184",
    workerName: "Dev Patel",
    result: "failed",
    reason: "Outside approved window",
  },
  {
    id: "acc-0448",
    time: "2026-04-18T04:48:00+05:30",
    accessPointId: "gate-3",
    badgeId: "S-033",
    workerName: "Nisha Rao",
    result: "granted",
  },
];

export const vehicleTracks: VehicleTrack[] = [
  {
    id: "veh-track-77",
    vehicleId: "unconfirmed-77",
    driver: "Likely Dev Patel",
    classification: "unknown",
    notes:
      "Track resembles a contractor shortcut from Gate 3 to Access Point B, but the plate was not confirmed.",
    points: [
      { time: "2026-04-18T01:30:00+05:30", x: 18, y: 32 },
      { time: "2026-04-18T01:33:00+05:30", x: 39, y: 42 },
      { time: "2026-04-18T01:36:00+05:30", x: 58, y: 42 },
      { time: "2026-04-18T01:39:00+05:30", x: 65, y: 50 },
      { time: "2026-04-18T01:44:00+05:30", x: 45, y: 58 },
    ],
  },
];

export const dronePatrols: DronePatrol[] = [
  {
    id: "drone-d12",
    name: "D-12 scheduled north patrol",
    startedAt: "2026-04-18T01:58:00+05:30",
    endedAt: "2026-04-18T02:18:00+05:30",
    route: [
      { time: "2026-04-18T01:58:00+05:30", x: 10, y: 18 },
      { time: "2026-04-18T02:03:00+05:30", x: 18, y: 32 },
      { time: "2026-04-18T02:07:00+05:30", x: 50, y: 33 },
      { time: "2026-04-18T02:09:00+05:30", x: 65, y: 38 },
      { time: "2026-04-18T02:14:00+05:30", x: 80, y: 66 },
    ],
    observations: [
      {
        time: "2026-04-18T02:03:00+05:30",
        zoneId: "gate-3",
        summary: "Gate 3 closed. No visible fence breach.",
        confidence: "high",
      },
      {
        time: "2026-04-18T02:09:00+05:30",
        zoneId: "yard-r7",
        summary:
          "No person visible in R7. Vehicle heat trace was fading on the service road edge.",
        confidence: "medium",
      },
    ],
  },
];
