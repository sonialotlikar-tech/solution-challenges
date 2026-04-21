import { randomUUID } from "node:crypto";

export type Accessibility = {
  deaf: boolean;
  wheelchair: boolean;
  visuallyImpaired: boolean;
  nonVerbal: boolean;
  cognitive: boolean;
};

export type Guest = {
  id: string;
  name: string;
  room: string;
  floor: number;
  language: string;
  accessibility: Accessibility;
  checkedInAt: string;
};

export type StaffMember = {
  id: string;
  name: string;
  role: string;
  status: "available" | "dispatched" | "busy";
  floor: number;
  x: number;
  y: number;
  assignedIncidentId: string | null;
};

export type IncidentLogEntry = { timestamp: string; message: string };
export type CoachMessage = {
  role: "guest" | "ai";
  text: string;
  timestamp: string;
};

export type Incident = {
  id: string;
  type: "Fire" | "Medical" | "Security" | "Other";
  room: string;
  floor: number;
  x: number;
  y: number;
  status: "active" | "accepted" | "resolved";
  createdAt: string;
  resolvedAt: string | null;
  guestId: string | null;
  guestName: string | null;
  accessibility: Accessibility | null;
  assignedStaffId: string | null;
  assignedStaffName: string | null;
  assignedRole: string | null;
  description: string | null;
  aiSummary: string | null;
  log: IncidentLogEntry[];
  coachMessages: CoachMessage[];
};

export type ActivityItem = {
  id: string;
  timestamp: string;
  kind: string;
  message: string;
};

const blankAccess = (): Accessibility => ({
  deaf: false,
  wheelchair: false,
  visuallyImpaired: false,
  nonVerbal: false,
  cognitive: false,
});

function roomCoords(room: string, floor: number): { x: number; y: number } {
  const n = parseInt(room.replace(/\D/g, ""), 10) || 0;
  const x = ((n % 10) / 10) * 100;
  const y = ((floor - 1) * 25) % 100;
  return { x: Math.max(5, Math.min(95, x + 5)), y: Math.max(5, Math.min(95, y + 5)) };
}

class Store {
  guests: Guest[] = [];
  staff: StaffMember[] = [];
  incidents: Incident[] = [];
  activity: ActivityItem[] = [];

  constructor() {
    this.seed();
  }

  private seed() {
    this.guests = [
      {
        id: "g_demo_1",
        name: "Amelia Chen",
        room: "412",
        floor: 4,
        language: "en",
        accessibility: { ...blankAccess(), wheelchair: true },
        checkedInAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      },
      {
        id: "g_demo_2",
        name: "Marcus Lange",
        room: "308",
        floor: 3,
        language: "de",
        accessibility: { ...blankAccess(), visuallyImpaired: true },
        checkedInAt: new Date(Date.now() - 1000 * 60 * 200).toISOString(),
      },
      {
        id: "g_demo_3",
        name: "Yuki Tanaka",
        room: "215",
        floor: 2,
        language: "ja",
        accessibility: { ...blankAccess(), deaf: true },
        checkedInAt: new Date(Date.now() - 1000 * 60 * 320).toISOString(),
      },
      {
        id: "g_demo_4",
        name: "Sofia Rivera",
        room: "521",
        floor: 5,
        language: "es",
        accessibility: { ...blankAccess(), nonVerbal: true },
        checkedInAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      },
    ];

    this.staff = [
      { id: "s1", name: "Jordan Pierce", role: "First Responder", status: "available", floor: 4, x: 30, y: 60, assignedIncidentId: null },
      { id: "s2", name: "Priya Natarajan", role: "Escort", status: "available", floor: 3, x: 70, y: 40, assignedIncidentId: null },
      { id: "s3", name: "Ahmed Khoury", role: "Coordinator", status: "available", floor: 1, x: 50, y: 20, assignedIncidentId: null },
      { id: "s4", name: "Linh Tran", role: "First Responder", status: "available", floor: 2, x: 20, y: 80, assignedIncidentId: null },
      { id: "s5", name: "Devon Walsh", role: "Security", status: "available", floor: 5, x: 60, y: 50, assignedIncidentId: null },
    ];

    this.activity = [
      {
        id: randomUUID(),
        timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
        kind: "checkin",
        message: "Sofia Rivera checked in (Room 521, non-verbal)",
      },
      {
        id: randomUUID(),
        timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
        kind: "system",
        message: "Camera anomaly scan completed — all clear",
      },
    ];
  }

  addActivity(kind: string, message: string) {
    this.activity.unshift({
      id: randomUUID(),
      timestamp: new Date().toISOString(),
      kind,
      message,
    });
    this.activity = this.activity.slice(0, 50);
  }

  createGuest(input: {
    name: string;
    room: string;
    language: string;
    accessibility: Accessibility;
  }): Guest {
    const floor = parseInt(input.room.replace(/\D/g, "").slice(0, 1), 10) || 1;
    const guest: Guest = {
      id: `g_${randomUUID()}`,
      name: input.name,
      room: input.room,
      floor,
      language: input.language,
      accessibility: input.accessibility,
      checkedInAt: new Date().toISOString(),
    };
    this.guests.unshift(guest);
    this.addActivity("checkin", `${guest.name} checked in (Room ${guest.room})`);
    return guest;
  }

  createIncident(input: {
    type: Incident["type"];
    room: string;
    floor: number;
    guestId?: string | null;
    description?: string | null;
  }): Incident {
    const guest = input.guestId
      ? this.guests.find((g) => g.id === input.guestId) ?? null
      : null;
    const coords = roomCoords(input.room, input.floor);
    const incident: Incident = {
      id: `i_${randomUUID()}`,
      type: input.type,
      room: input.room,
      floor: input.floor,
      x: coords.x,
      y: coords.y,
      status: "active",
      createdAt: new Date().toISOString(),
      resolvedAt: null,
      guestId: guest?.id ?? null,
      guestName: guest?.name ?? null,
      accessibility: guest?.accessibility ?? null,
      assignedStaffId: null,
      assignedStaffName: null,
      assignedRole: null,
      description: input.description ?? null,
      aiSummary: null,
      log: [
        {
          timestamp: new Date().toISOString(),
          message: `SOS triggered — ${input.type} reported at room ${input.room}`,
        },
      ],
      coachMessages: [],
    };

    // Auto-dispatch nearest available staff
    const nearest = this.staff
      .filter((s) => s.status === "available")
      .map((s) => ({
        s,
        d: Math.hypot(s.floor - input.floor, (s.x - coords.x) / 10),
      }))
      .sort((a, b) => a.d - b.d)[0];

    if (nearest) {
      const role = guest?.accessibility?.wheelchair
        ? "Escort (Wheelchair)"
        : input.type === "Security"
          ? "Security"
          : nearest.s.role;
      nearest.s.status = "dispatched";
      nearest.s.assignedIncidentId = incident.id;
      incident.assignedStaffId = nearest.s.id;
      incident.assignedStaffName = nearest.s.name;
      incident.assignedRole = role;
      incident.log.push({
        timestamp: new Date().toISOString(),
        message: `${nearest.s.name} dispatched as ${role}`,
      });
    }

    this.incidents.unshift(incident);
    this.addActivity(
      "incident",
      `${input.type} alert — Room ${input.room}${guest ? ` (${guest.name})` : ""}`,
    );
    return incident;
  }

  updateIncidentStatus(
    id: string,
    status: Incident["status"],
  ): Incident | null {
    const inc = this.incidents.find((i) => i.id === id);
    if (!inc) return null;
    inc.status = status;
    inc.log.push({
      timestamp: new Date().toISOString(),
      message: `Status changed to ${status}`,
    });
    if (status === "resolved") {
      inc.resolvedAt = new Date().toISOString();
      const staff = this.staff.find((s) => s.id === inc.assignedStaffId);
      if (staff) {
        staff.status = "available";
        staff.assignedIncidentId = null;
      }
      this.addActivity("resolved", `Incident at Room ${inc.room} resolved`);
    } else if (status === "accepted") {
      this.addActivity("accepted", `Incident at Room ${inc.room} accepted by ${inc.assignedStaffName ?? "staff"}`);
    }
    return inc;
  }

  appendCoach(id: string, role: "guest" | "ai", text: string) {
    const inc = this.incidents.find((i) => i.id === id);
    if (!inc) return null;
    inc.coachMessages.push({
      role,
      text,
      timestamp: new Date().toISOString(),
    });
    return inc;
  }

  setAiSummary(id: string, summary: string) {
    const inc = this.incidents.find((i) => i.id === id);
    if (inc) inc.aiSummary = summary;
  }
}

export const store = new Store();
