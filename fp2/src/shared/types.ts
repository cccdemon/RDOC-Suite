// Types shared by server and web. Type-only on the web side, so nothing here
// may have runtime dependencies.

export type ServerRole = "eventadmin" | "eventhelper" | "teilnehmer";
export type EffectiveRole = "plattformadmin" | ServerRole | "gast";

export type SignupStatus =
  | "angemeldet"
  | "vorlaeufig"
  | "bestaetigt"
  | "ersatz"
  | "abgelehnt"
  | "abgemeldet";

export type EventStatus = "entwurf" | "offen" | "geschlossen" | "laeuft" | "beendet" | "abgesagt";
export type NodeStatus = "geplant" | "angeboten" | "bestaetigt";

/**
 * The one coverage calculation (concept 4.4). All numbers count places.
 * `unvollstaendig` = confirmed nodes whose required slot (pilot) is empty; they
 * do not count as filled and are part of `offen`.
 */
export type Coverage = {
  soll: number;
  besetzt: number;
  angefragt: number;
  offen: number;
  ueber: number;
  unvollstaendig: number;
};

export type Hint = { text: string; nodeId?: string };

// ── game pack, public part ──────────────────────────────────────────

export type NeedKindDef = {
  key: string;
  label: string;
  /** "slot": the need counts slots. "node": it counts nodes whose required slot is filled. */
  unit: "slot" | "node";
  /** What one unit is called in the count ("Jägerplätze", "Heiler"). */
  placeLabel: string;
  perNode: null | { label: string; default: number; min: number; max: number };
  typeOptions: null | Array<{ key: string; label: string }>;
  help: string;
};

export type Preset = {
  key: string;
  label: string;
  needs: Array<{ kind: string; typeKey?: string; count: number; perNode?: number }>;
};

export type CatalogEntry = { key: string; name: string; klass: string; klassLabel: string; seats: number };

export type ProfileField =
  | { key: string; label: string; type: "text"; required: boolean }
  | { key: string; label: string; type: "number"; required: boolean }
  | { key: string; label: string; type: "select"; required: boolean; options: Array<{ key: string; label: string }> }
  /** Options depend on the value of another field (e.g. a specialization depends on the class). */
  | {
      key: string;
      label: string;
      type: "dependent";
      required: boolean;
      dependsOn: string;
      options: Record<string, Array<{ key: string; label: string }>>;
    };

export type PackPublic = {
  id: string;
  version: string;
  name: string;
  nodeTypes: Record<string, { label: string; contains: string[]; requiredSlotKind: string | null }>;
  slotKinds: Record<string, { label: string }>;
  needKinds: NeedKindDef[];
  presets: Preset[];
  catalog: CatalogEntry[];
  /** Classes a custom offered node can have (SC: ship classes). Empty = no custom nodes. */
  klasses: Array<{ key: string; label: string }>;
  profile: { label: string; labelPlural: string; nameLabel: string; fields: ProfileField[]; fromCatalog: boolean };
  signup: {
    /** Players can bring a node of their own (SC: a ship). */
    offerNode: boolean;
    offerLabel: string;
    /** Players pick a role for the evening (slot kinds). */
    roleChoice: string[];
    /** A profile entry is mandatory to sign up (a game where players bring a character). */
    profileRequired: boolean;
    /** Players may ask for one specific free slot. */
    wishSlot: boolean;
  };
  /** Node types an organizer can add by hand. */
  manualNodeTypes: string[];
  dataNote: string;
};

// ── API DTOs ────────────────────────────────────────────────────────

export type SessionDto = {
  user: null | { id: string; username: string; avatarUrl: string | null; platformAdmin: boolean };
  csrf: string | null;
  memberships: Array<{ guildId: string; guildName: string; role: ServerRole; games: string[] }>;
  manageable: Array<{ id: string; name: string }>;
  packs: Array<{ id: string; name: string }>;
  devLogin: boolean;
  discordLogin: boolean;
};

export type EventListItem = {
  id: string;
  guildId: string;
  guildName: string;
  gameId: string;
  title: string;
  startsAt: string;
  location: string;
  status: EventStatus;
  visibility: "server" | "public";
  total: Coverage;
  myStatus: SignupStatus | null;
};

export type NeedDto = {
  id: string;
  kind: string;
  typeKey: string | null;
  label: string;
  placeLabel: string;
  count: number;
  perNode: number | null;
  unit: "slot" | "node";
  coverage: Coverage;
};

export type NodeDto = {
  id: string;
  parentId: string | null;
  needId: string | null;
  type: string;
  typeLabel: string;
  name: string;
  klass: string | null;
  status: NodeStatus;
  capacity: number | null;
  offeredBy: string | null;
  order: number;
  /** null for nodes without a required slot (containers). */
  erfuellt: boolean | null;
};

export type SlotDto = {
  id: string;
  nodeId: string;
  needId: string | null;
  kind: string;
  kindLabel: string;
  label: string;
  required: boolean;
  active: boolean;
  order: number;
  occupant: null | { signupId: string; userId: string; username: string; confirmed: boolean; detail: string | null };
};

export type SignupDto = {
  id: string;
  userId: string;
  username: string;
  avatarUrl: string | null;
  status: SignupStatus;
  note: string;
  lateMinutes: number | null;
  wishRole: string | null;
  wishSlotId: string | null;
  profileEntryId: string | null;
  profileName: string | null;
  profileDetail: string | null;
  offers: Array<{ nodeId: string; name: string; status: NodeStatus }>;
  placed: boolean;
  reason: string | null;
  /** Name of the organizer who entered this person. null = signed up themselves. */
  addedBy: string | null;
};

export type EventView = {
  event: {
    id: string;
    guildId: string;
    guildName: string;
    gameId: string;
    title: string;
    description: string;
    startsAt: string;
    location: string;
    visibility: "server" | "public";
    status: EventStatus;
    createdBy: string;
  };
  role: EffectiveRole;
  canOrganize: boolean;
  canAdmin: boolean;
  needs: NeedDto[];
  total: Coverage;
  crew: { soll: number; besetzt: number };
  nodes: NodeDto[];
  slots: SlotDto[];
  signups: SignupDto[];
  mySignup: SignupDto | null;
  hints: Hint[];
};

export type ProfileEntryDto = { id: string; gameId: string; name: string; data: Record<string, unknown>; detail: string };

export type GuildSettingsDto = {
  id: string;
  name: string;
  games: string[];
  eventAdminRoleId: string | null;
  eventHelperRoleId: string | null;
  discordRoles: Array<{ id: string; name: string }>;
  discordRolesAvailable: boolean;
  members: Array<{ userId: string; username: string; role: ServerRole }>;
};

export type AuditDto = { actorName: string; actorRole: string; action: string; detail: string; createdAt: string };

export type ApiError = { error: { code: string; message: string } };

export type NeedInput = { kind: string; typeKey?: string | null; count: number; perNode?: number | null };

export type SignupInput = {
  status: "angemeldet" | "vorlaeufig";
  note?: string;
  lateMinutes?: number | null;
  profileEntryId?: string | null;
  wishRole?: string | null;
  wishSlotId?: string | null;
  offer?: null | { catalogKey?: string; customName?: string; customKlass?: string; selfPilot: boolean };
};

/** A server member an organizer can enter into an event. */
export type MemberOptionDto = { userId: string; username: string; entries: Array<{ id: string; name: string; detail: string }> };

export type AddSignupInput = { userId: string; profileEntryId?: string | null; wishRole?: string | null; note?: string };

export type TemplateDto = { id: string; gameId: string; name: string; needs: NeedInput[]; createdBy: string };
