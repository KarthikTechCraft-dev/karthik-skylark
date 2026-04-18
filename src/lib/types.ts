export type Severity = "low" | "medium" | "high";
export type Confidence = "low" | "medium" | "high";

export type Point = {
  x: number;
  y: number;
};

export type SiteZone = {
  id: string;
  name: string;
  kind: "gate" | "yard" | "access" | "work-zone" | "perimeter" | "road";
  risk: Severity;
  position: Point;
  polygon?: Point[];
};

export type OvernightEvent = {
  id: string;
  time: string;
  label: string;
  source: "fence" | "access" | "vehicle" | "drone" | "supervisor" | "shift";
  zoneId: string;
  severity: Severity;
  summary: string;
};

export type AccessLog = {
  id: string;
  time: string;
  accessPointId: string;
  badgeId: string;
  workerName: string;
  result: "granted" | "failed";
  reason?: string;
};

export type VehicleTrack = {
  id: string;
  vehicleId: string;
  driver?: string;
  classification: "contractor" | "unknown" | "operations";
  points: Array<Point & { time: string }>;
  notes: string;
};

export type DronePatrol = {
  id: string;
  name: string;
  startedAt: string;
  endedAt: string;
  route: Array<Point & { time: string }>;
  observations: Array<{
    time: string;
    zoneId: string;
    summary: string;
    confidence: Confidence;
  }>;
};

export type ToolCallTrace = {
  id: string;
  toolName: string;
  reason: string;
  input: unknown;
  output: unknown;
};

export type Finding = {
  id: string;
  title: string;
  severity: Severity;
  confidence: Confidence;
  status: "needs-review" | "likely-harmless" | "escalate" | "follow-up";
  summary: string;
  evidenceIds: string[];
  uncertainty: string;
  recommendation: string;
};

export type FollowUpMission = {
  id: string;
  objective: string;
  priority: Severity;
  estimatedMinutes: number;
  waypoints: Point[];
  checks: string[];
};

export type MorningBriefing = {
  headline: string;
  happened: string[];
  harmless: string[];
  escalation: string[];
  droneChecked: string[];
  followUp: string[];
};

export type InvestigationResult = {
  generatedAt: string;
  window: {
    start: string;
    end: string;
  };
  events: OvernightEvent[];
  zones: SiteZone[];
  vehicleTracks: VehicleTrack[];
  dronePatrols: DronePatrol[];
  trace: ToolCallTrace[];
  findings: Finding[];
  mission: FollowUpMission;
  briefing: MorningBriefing;
};
