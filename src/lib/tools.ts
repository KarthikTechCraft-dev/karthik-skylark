import {
  accessLogs,
  dronePatrols,
  overnightEvents,
  vehicleTracks,
  zones,
} from "./seed-data";
import type {
  AccessLog,
  DronePatrol,
  FollowUpMission,
  OvernightEvent,
  SiteZone,
  ToolCallTrace,
  VehicleTrack,
} from "./types";

type ToolDefinition<Input, Output> = {
  name: string;
  description: string;
  inputSchema: Record<string, string>;
  run: (input: Input) => Output;
};

type RegisteredTool = ToolDefinition<unknown, unknown>;
type WindowInput = { start: string; end: string };

export type ToolName =
  | "get_site_zones"
  | "get_overnight_events"
  | "get_access_logs"
  | "get_vehicle_tracks"
  | "get_drone_patrols"
  | "correlate_signals"
  | "create_follow_up_mission";

export type CorrelationOutput = {
  clusters: Array<{
    id: string;
    title: string;
    eventIds: string[];
    zoneIds: string[];
    assessment: string;
    confidence: "low" | "medium" | "high";
  }>;
};

const withinWindow = <T extends { time: string }>(
  rows: T[],
  input: { start: string; end: string },
) => rows.filter((row) => row.time >= input.start && row.time <= input.end);

export const tools: Record<ToolName, RegisteredTool> = {
  get_site_zones: {
    name: "get_site_zones",
    description: "Return the site layout with zone risk metadata.",
    inputSchema: { siteId: "string" },
    run: (): SiteZone[] => zones,
  },
  get_overnight_events: {
    name: "get_overnight_events",
    description: "Return overnight alerts and supervisor signals.",
    inputSchema: { start: "ISO timestamp", end: "ISO timestamp" },
    run: (input: unknown): OvernightEvent[] =>
      withinWindow(overnightEvents, input as WindowInput),
  },
  get_access_logs: {
    name: "get_access_logs",
    description: "Return access-control activity for the review window.",
    inputSchema: { start: "ISO timestamp", end: "ISO timestamp" },
    run: (input: unknown): AccessLog[] =>
      withinWindow(accessLogs, input as WindowInput),
  },
  get_vehicle_tracks: {
    name: "get_vehicle_tracks",
    description: "Return vehicle movement tracks observed overnight.",
    inputSchema: { start: "ISO timestamp", end: "ISO timestamp" },
    run: (input: unknown): VehicleTrack[] => {
      const window = input as WindowInput;

      return vehicleTracks.filter((track) =>
        track.points.some(
          (point) => point.time >= window.start && point.time <= window.end,
        ),
      );
    },
  },
  get_drone_patrols: {
    name: "get_drone_patrols",
    description: "Return scheduled drone patrol routes and observations.",
    inputSchema: { start: "ISO timestamp", end: "ISO timestamp" },
    run: (input: unknown): DronePatrol[] => {
      const window = input as WindowInput;

      return dronePatrols.filter(
        (patrol) =>
          patrol.startedAt <= window.end && patrol.endedAt >= window.start,
      );
    },
  },
  correlate_signals: {
    name: "correlate_signals",
    description:
      "Group signals that are close in time or space and summarize uncertainty.",
    inputSchema: {
      eventIds: "string[]",
      accessLogIds: "string[]",
      vehicleTrackIds: "string[]",
      dronePatrolIds: "string[]",
    },
    run: (): CorrelationOutput => ({
      clusters: [
        {
          id: "cluster-gate-r7",
          title: "Gate 3, R7, and Access Point B activity cluster",
          eventIds: [
            "evt-0118-fence",
            "evt-0126-access",
            "evt-0133-vehicle",
            "evt-0141-access",
            "evt-0205-drone",
          ],
          zoneIds: ["gate-3", "yard-r7", "access-b"],
          assessment:
            "Fence vibration, vehicle movement, badge failures, and drone coverage sit in the same operating corridor within a 50 minute window.",
          confidence: "medium",
        },
        {
          id: "cluster-badge-repeat",
          title: "Repeated badge failures",
          eventIds: ["evt-0126-access", "evt-0141-access", "evt-0312-access"],
          zoneIds: ["access-b"],
          assessment:
            "The same contractor badge failed three times, including once after the vehicle activity had ended.",
          confidence: "high",
        },
      ],
    }),
  },
  create_follow_up_mission: {
    name: "create_follow_up_mission",
    description: "Create a lightweight drone follow-up route for unresolved areas.",
    inputSchema: {
      targetZoneIds: "string[]",
      objective: "string",
    },
    run: (): FollowUpMission => ({
      id: "mission-r7-access-b",
      objective:
        "Verify the service road edge of R7 and capture fresh context around Access Point B before the 8:00 AM review.",
      priority: "medium",
      estimatedMinutes: 14,
      waypoints: [
        { x: 18, y: 32 },
        { x: 42, y: 44 },
        { x: 64, y: 38 },
        { x: 48, y: 58 },
        { x: 28, y: 50 },
      ],
      checks: [
        "Confirm Gate 3 remains closed and undamaged.",
        "Look for parked vehicles or fresh tracks beside R7.",
        "Capture stills around Access Point B.",
        "Report whether contractor movement explains the shortcut.",
      ],
    }),
  },
};

export function listTools() {
  return Object.values(tools).map(({ name, description, inputSchema }) => ({
    name,
    description,
    inputSchema,
  }));
}

export function callTool(name: ToolName, input: unknown) {
  const tool = tools[name];

  if (!tool) {
    throw new Error(`Unknown tool: ${name}`);
  }

  return tool.run(input);
}

export function traceToolCall(
  trace: ToolCallTrace[],
  toolName: ToolName,
  reason: string,
  input: unknown,
) {
  const output = callTool(toolName, input);

  trace.push({
    id: `trace-${String(trace.length + 1).padStart(2, "0")}`,
    toolName,
    reason,
    input,
    output,
  });

  return output;
}
