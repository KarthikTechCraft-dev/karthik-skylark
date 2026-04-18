# 6:10 Assistant

Ridgeway Site overnight intelligence workspace for the Skylark Drones founding full-stack engineer assignment.

The product is built around Maya, the operations lead who walks in at 6:10 AM and needs to turn a messy night of signals into a briefing she can trust by 8:00 AM. The intent is not to show another dashboard. The app demonstrates an AI-first review workflow where the system investigates through tools, surfaces uncertainty, proposes a drone follow-up, and keeps the human operator in control.

## What is included

- A single-screen morning review workspace for Ridgeway Site.
- Seeded operational data for fence alerts, access logs, vehicle movement, site zones, and drone patrols.
- A simple agent runner that calls tools in sequence and records why each tool was used.
- MCP-style tool endpoints for listing and calling tools.
- A spatial site map that connects Gate 3, restricted yard R7, Access Point B, the vehicle track, the drone patrol, and the proposed follow-up mission.
- Evidence-backed findings with confidence, uncertainty, recommended action, and review controls.
- A generated morning briefing draft that is derived from investigation output.

## Product approach

The assignment asks for software that helps a decision-maker form judgment under uncertainty. I treated the seeded data as the simulated world, then built the intelligence layer around it instead of hardcoding a final narrative into the UI.

The app opens directly into the operational moment:

- Maya sees the review window and the time pressure.
- The assistant has already gathered events, access logs, vehicle tracks, drone patrol observations, and zone metadata.
- Tool calls are visible in the agent trace so the operator can inspect the evidence path.
- Findings are separated from the briefing so Maya can accept, escalate, or mark items harmless before trusting the handoff.

## Agent design

The current agent is deterministic by design. For a take-home assignment, that makes the behavior easy to review and avoids hiding product logic behind a black-box response. The agent does meaningful work:

1. Loads site zones before interpreting the map.
2. Retrieves overnight events for the review window.
3. Pulls access-control activity.
4. Pulls vehicle movement tracks.
5. Pulls drone patrol routes and observations.
6. Correlates signals by time, space, and shared identifiers.
7. Creates a follow-up drone mission for unresolved questions.
8. Produces findings and a morning briefing from those outputs.

The key file is:

```txt
src/lib/investigation.ts
```

The UI renders the `InvestigationResult` rather than static copy.

## MCP-style tool design

The tool layer lives in:

```txt
src/lib/tools.ts
```

Available tools:

- `get_site_zones`
- `get_overnight_events`
- `get_access_logs`
- `get_vehicle_tracks`
- `get_drone_patrols`
- `correlate_signals`
- `create_follow_up_mission`

MCP-style endpoints:

```txt
GET  /api/mcp/tools/list
POST /api/mcp/tools/call
GET  /api/investigation
```

The endpoints intentionally use a simple JSON-RPC shape for tool calling. In a production version, this could be replaced with a full MCP server without changing the core product model very much.

## Data model

The app uses seeded TypeScript data:

```txt
src/lib/seed-data.ts
```

This includes the simulated Ridgeway Site layout and overnight activity. A database is not required for this assignment because the brief explicitly allows seeded or simulated data. The code is still structured so data access can later move behind a real persistence layer.

## Tradeoffs

- I used seeded data instead of a database to keep the submission focused on the product workflow and AI/tool layer.
- I used a deterministic agent instead of a live LLM call so the reviewer can reliably reproduce the same investigation and inspect the tool trace.
- I kept the drone simulation lightweight: route, waypoints, checks, and estimated duration. The assignment excludes physics-heavy flight simulation and real drone integration.
- I avoided ornamental AI UI patterns. The design is deliberately operational: map, evidence, trace, findings, review, briefing.

## How I used AI tools

I used Codex as a development partner to interpret the assignment, shape the product plan, scaffold the Next.js app, implement the typed investigation/tooling layer, and refine the UI into a focused operator workflow. The important constraint was to make the AI behavior visible in the product itself: tool calls, evidence, uncertainty, and human review are all first-class parts of the interface.

## Running locally

```bash
npm install
npm run dev
```

Open:

```txt
http://localhost:3000
```

Build check:

```bash
npm run build
```

## Demo path

For a short walkthrough:

1. Start on the 6:10 AM review page.
2. Point out the investigation status and review deadline.
3. Walk through the map correlation between Gate 3, R7, Access Point B, vehicle movement, and drone route.
4. Open the agent trace to show real tool calls and outputs.
5. Review the findings, especially the difference between likely harmless, escalation, and follow-up.
6. Show the proposed drone mission.
7. End on the morning briefing draft.
