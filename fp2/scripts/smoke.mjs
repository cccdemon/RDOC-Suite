// End-to-end smoke test against a LOCAL fp2 instance with the test login on.
//   docker compose -f fp2/docker-compose.local.yml up -d --build
//   node fp2/scripts/smoke.mjs            (default http://localhost:3220)
// It needs FP2_DEV_LOGIN=1, so it cannot run against production.

const BASE = process.argv[2] ?? "http://localhost:3220";
let failed = 0;

function check(name, ok, detail = "") {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok || !detail ? "" : `  -> ${detail}`}`);
}

function client() {
  let cookie = "";
  let csrf = "";
  const call = async (method, path, body, opts = {}) => {
    const headers = {};
    if (cookie) headers.cookie = cookie;
    if (body !== undefined) headers["content-type"] = "application/json";
    if (method !== "GET" && csrf && !opts.noCsrf) headers["x-csrf-token"] = csrf;
    const res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), redirect: "manual" });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    const text = await res.text();
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch { json = null; }
    return { status: res.status, json };
  };
  return {
    call,
    login: async (name, role) => {
      await call("POST", "/auth/dev", { name, role });
      const s = await call("GET", "/api/session");
      csrf = s.json.csrf;
      return s.json;
    },
  };
}

const need = (view, kind) => view.needs.find((n) => n.kind === kind)?.coverage;
const start = new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString();

// ── Star Citizen ────────────────────────────────────────────────────
const admin = client();
const adminSession = await admin.login("Maro", "eventadmin");
check("admin logged in as eventadmin", adminSession.memberships[0]?.role === "eventadmin");
const guildId = adminSession.memberships[0].guildId;

let r = await admin.call("POST", "/api/events", {
  guildId, gameId: "sc", title: "Konvoi-Schutz", description: "Smoke", startsAt: start, location: "Area18", visibility: "server",
  needs: [{ kind: "schiff", typeKey: "gross", count: 1 }, { kind: "staffel", count: 3, perNode: 2 }, { kind: "trupp", count: 1, perNode: 4 }],
});
check("event created", r.status === 200 && !!r.json?.id, JSON.stringify(r.json));
const ev = `/api/events/${r.json.id}`;

r = await admin.call("GET", ev);
check("need: 3 squads x 2 = 6 places", need(r.json, "staffel")?.soll === 6, JSON.stringify(need(r.json, "staffel")));
check("total = 1 + 6 + 4 = 11 places", r.json.total.soll === 11, String(r.json.total.soll));
check("3 squad nodes + 1 trupp created", r.json.nodes.filter((n) => n.type === "staffel").length === 3 && r.json.nodes.filter((n) => n.type === "trupp").length === 1);

const juno = client();
await juno.login("Juno", "teilnehmer");
r = await juno.call("GET", ev);
check("draft is hidden from a participant", r.status === 404, String(r.status));
r = await juno.call("PUT", `${ev}/signup`, { status: "angemeldet", offer: { catalogKey: "arrow", selfPilot: true } });
check("signup refused while draft", r.status === 404 || r.status === 409, String(r.status));

r = await admin.call("PATCH", ev, { status: "offen" });
check("admin opens signup", r.status === 200 && r.json.event.status === "offen");

r = await juno.call("PUT", `${ev}/signup`, { status: "angemeldet", offer: { catalogKey: "arrow", selfPilot: true } });
check("Juno offers an Arrow", r.status === 200 && r.json.mySignup?.offers.length === 1, JSON.stringify(r.json?.error));
const junoSignup = r.json.mySignup.id;

const kestrel = client();
await kestrel.login("Kestrel", "teilnehmer");
r = await kestrel.call("PUT", `${ev}/signup`, { status: "angemeldet", offer: { catalogKey: "gladius", selfPilot: false } });
check("Kestrel offers a Gladius without flying it", r.status === 200);
const kestrelSignup = r.json.mySignup.id;

const tibb = client();
await tibb.login("Tibb", "teilnehmer");
r = await tibb.call("PUT", `${ev}/signup`, { status: "vorlaeufig", wishRole: "soldat" });
check("Tibb signs up as maybe, role soldier", r.status === 200 && r.json.mySignup.status === "vorlaeufig");
const tibbSignup = r.json.mySignup.id;

r = await tibb.call("POST", `${ev}/signups/${junoSignup}/decision`, { decision: "bestaetigt" });
check("participant cannot decide", r.status === 403, String(r.status));
r = await tibb.call("POST", `${ev}/needs`, { kind: "trupp", count: 1 });
check("participant cannot add a need", r.status === 403, String(r.status));

const helper = client();
await helper.login("Henk", "eventhelper");
r = await helper.call("PATCH", ev, { title: "Gekapert" });
check("helper cannot edit event data", r.status === 403, String(r.status));
r = await helper.call("POST", `${ev}/needs`, { kind: "trupp", count: 1 });
check("helper cannot add a need", r.status === 403, String(r.status));
r = await helper.call("POST", "/api/events", { guildId, gameId: "sc", title: "x", description: "", startsAt: start, location: "", visibility: "server", needs: [] });
check("helper cannot create an event", r.status === 403, String(r.status));

r = await helper.call("POST", `${ev}/signups/${junoSignup}/decision`, { decision: "bestaetigt" }, { noCsrf: true });
check("missing CSRF token is refused", r.status === 403 && r.json?.error?.code === "csrf", JSON.stringify(r.json));

r = await helper.call("GET", ev);
check("offered fighters show as waiting, not filled", need(r.json, "staffel")?.angefragt === 2 && need(r.json, "staffel")?.besetzt === 0, JSON.stringify(need(r.json, "staffel")));

r = await helper.call("POST", `${ev}/signups/${junoSignup}/decision`, { decision: "bestaetigt" });
check("helper confirms Juno", r.status === 200);
const arrow = r.json.nodes.find((n) => n.name === "Arrow");
const squad1 = r.json.nodes.find((n) => n.type === "staffel");
check("Arrow lands in the first squad", arrow?.parentId === squad1?.id && arrow?.erfuellt === true, JSON.stringify(arrow));
check("squad need: 1 of 6", need(r.json, "staffel")?.besetzt === 1, JSON.stringify(need(r.json, "staffel")));

r = await helper.call("POST", `${ev}/signups/${kestrelSignup}/decision`, { decision: "bestaetigt" });
const gladius = r.json.nodes.find((n) => n.name === "Gladius");
check("Gladius confirmed without pilot does NOT count", need(r.json, "staffel")?.besetzt === 1 && need(r.json, "staffel")?.unvollstaendig === 1, JSON.stringify(need(r.json, "staffel")));
check("hint: Gladius has no pilot", r.json.hints.some((h) => h.text.includes("Gladius") && h.text.includes("keinen Piloten")), JSON.stringify(r.json.hints));

r = await helper.call("POST", `${ev}/signups/${tibbSignup}/decision`, { decision: "bestaetigt" });
r = await helper.call("POST", `${ev}/autofill`, { apply: false });
check("autofill proposes a soldier place for Tibb", r.json.proposals?.length >= 1 && r.json.proposals.some((p) => p.username === "Tibb"), JSON.stringify(r.json));
check("autofill never proposes the empty pilot seat", !r.json.proposals.some((p) => p.slotLabel === "Pilot"));
r = await helper.call("POST", `${ev}/autofill`, { apply: true });
check("trupp need: 1 of 4 after autofill", need(r.json, "trupp")?.besetzt === 1, JSON.stringify(need(r.json, "trupp")));

// Carrier: ship in ship.
r = await admin.call("PUT", `${ev}/signup`, { status: "angemeldet", offer: { catalogKey: "idris", selfPilot: true } });
const adminSignup = r.json.mySignup.id;
r = await helper.call("POST", `${ev}/signups/${adminSignup}/decision`, { decision: "bestaetigt" });
const idris = r.json.nodes.find((n) => n.name === "Idris");
check("Idris counts for the big-ship need", need(r.json, "schiff")?.besetzt === 1 && idris?.needId === r.json.needs.find((n) => n.kind === "schiff").id);
r = await helper.call("PATCH", `${ev}/nodes/${gladius.id}`, { parentId: idris.id });
const moved = r.json.nodes.find((n) => n.id === gladius.id);
check("Gladius moved aboard the Idris (ship in ship)", r.status === 200 && moved.parentId === idris.id && moved.needId === null, JSON.stringify(moved));
r = await helper.call("PATCH", `${ev}/nodes/${idris.id}`, { parentId: gladius.id });
check("a node cannot be placed inside itself", r.status === 400, String(r.status));

// Place Kestrel as the Gladius pilot by hand.
r = await helper.call("GET", ev);
const seat = r.json.slots.find((s) => s.nodeId === gladius.id && s.required);
r = await helper.call("PUT", `${ev}/slots/${seat.id}/assignment`, { signupId: kestrelSignup });
check("pilot placed by hand", r.status === 200 && r.json.nodes.find((n) => n.id === gladius.id).erfuellt === true);
r = await helper.call("PUT", `${ev}/slots/${seat.id}/assignment`, { signupId: tibbSignup });
check("a taken place cannot be given twice", r.status === 409, String(r.status));

r = await juno.call("DELETE", `${ev}/signup`);
check("Juno withdraws: status and ship gone", r.json.mySignup.status === "abgemeldet" && !r.json.nodes.some((n) => n.name === "Arrow"));
check("squad need back to 0 of 6", need(r.json, "staffel")?.besetzt === 0, JSON.stringify(need(r.json, "staffel")));

// Organizer enters a member who did not sign up.
const nox = client();
const noxSession = await nox.login("Nox", "teilnehmer");
r = await nox.call("GET", `${ev}/members`);
check("participant cannot list members", r.status === 403, String(r.status));
r = await helper.call("GET", `${ev}/members`);
check("member list offers Nox and withdrawn Juno, not confirmed Tibb", r.json.some((m) => m.username === "Nox") && r.json.some((m) => m.username === "Juno") && !r.json.some((m) => m.username === "Tibb"), JSON.stringify(r.json?.map?.((m) => m.username)));
r = await nox.call("POST", `${ev}/signups`, { userId: noxSession.user.id });
check("participant cannot enter someone", r.status === 403, String(r.status));
r = await helper.call("POST", `${ev}/signups`, { userId: noxSession.user.id, wishRole: "soldat", note: "per Zuruf" });
const noxSignup = r.json?.signups?.find((s) => s.username === "Nox");
check("helper enters Nox: confirmed, marked as entered by Henk", r.status === 200 && noxSignup?.status === "bestaetigt" && noxSignup?.addedBy === "Henk", JSON.stringify(noxSignup ?? r.json));
r = await helper.call("POST", `${ev}/signups`, { userId: noxSession.user.id });
check("entering the same person twice is refused", r.status === 409, String(r.status));
r = await helper.call("POST", `${ev}/signups`, { userId: "nobody" });
check("a non-member cannot be entered", r.status === 404, String(r.status));
r = await nox.call("GET", ev);
check("Nox sees the own signup as confirmed", r.json.mySignup?.status === "bestaetigt");
r = await helper.call("POST", `${ev}/autofill`, { apply: true });
check("entered person gets a place: trupp 2 of 4", need(r.json, "trupp")?.besetzt === 2, JSON.stringify(need(r.json, "trupp")));

// Saved templates.
r = await helper.call("POST", `${ev}/template`, { name: "Konvoi" });
check("helper cannot save a template", r.status === 403, String(r.status));
r = await admin.call("POST", `${ev}/template`, { name: "Konvoi" });
check("admin saves the needs as a template", r.status === 200 && r.json.needs.length === 3, JSON.stringify(r.json));
const tplId = r.json.id;
r = await admin.call("POST", `${ev}/template`, { name: "Konvoi" });
check("saving under the same name overwrites", r.status === 200 && r.json.id === tplId);
r = await helper.call("GET", `/api/guilds/${guildId}/templates`);
check("helper cannot list templates", r.status === 403, String(r.status));
r = await admin.call("GET", `/api/guilds/${guildId}/templates`);
const tpl = r.json.find((t) => t.id === tplId);
check("template is listed for the server", r.status === 200 && tpl?.name === "Konvoi" && tpl.gameId === "sc");
r = await admin.call("POST", "/api/events", { guildId, gameId: "sc", title: "Aus Vorlage", description: "", startsAt: start, location: "", visibility: "server", needs: tpl.needs });
const fromTpl = await admin.call("GET", `/api/events/${r.json.id}`);
check("event from template: 11 places again", fromTpl.json.total.soll === 11, String(fromTpl.json?.total?.soll));
r = await admin.call("DELETE", `/api/guilds/${guildId}/templates/${tplId}`);
r = await admin.call("GET", `/api/guilds/${guildId}/templates`);
check("template deleted", !r.json.some((t) => t.id === tplId));

const guest = client();
r = await guest.call("GET", ev);
check("guest cannot read a server-internal event", r.status === 401, String(r.status));
r = await admin.call("PATCH", ev, { visibility: "public" });
r = await guest.call("GET", ev);
check("guest reads a public event without names", r.status === 200 && r.json.signups.length === 0 && r.json.slots.every((s) => !s.occupant || s.occupant.username === "besetzt"));
r = await guest.call("PUT", `${ev}/signup`, { status: "angemeldet" });
check("guest cannot sign up", r.status === 401, String(r.status));

// ── World of Warcraft ───────────────────────────────────────────────
r = await admin.call("POST", "/api/events", {
  guildId, gameId: "wow", title: "Raidabend", description: "", startsAt: start, location: "Raideingang", visibility: "server",
  needs: [{ kind: "tank", count: 2 }, { kind: "heiler", count: 4 }, { kind: "schaden", count: 14 }],
});
const raid = `/api/events/${r.json.id}`;
r = await admin.call("PATCH", raid, { status: "offen" });
check("raid: 20 places in 4 groups", r.json.total.soll === 20 && r.json.nodes.filter((n) => n.type === "gruppe").length === 4 && r.json.slots.length === 20, `${r.json.total.soll}/${r.json.nodes.length}/${r.json.slots.length}`);

const lysa = client();
await lysa.login("Lysa", "teilnehmer");
r = await lysa.call("PUT", `${raid}/signup`, { status: "angemeldet", wishRole: "heiler" });
check("raid signup needs a character", r.status === 400, String(r.status));
r = await lysa.call("POST", "/api/profile", { gameId: "wow", name: "Lysa", data: { klass: "magier", spec: "schutz" } });
check("invalid class/spec pair is refused", r.status === 400, String(r.status));
r = await lysa.call("POST", "/api/profile", { gameId: "wow", name: "Lysa", data: { klass: "priester", spec: "heilig", realm: "Testrealm" } });
check("character saved", r.status === 200 && r.json.detail === "Priester, Heilig", JSON.stringify(r.json));
const charId = r.json.id;
r = await lysa.call("PUT", `${raid}/signup`, { status: "angemeldet", wishRole: "heiler", profileEntryId: charId });
check("Lysa signs up as healer", r.status === 200 && r.json.mySignup.profileName === "Lysa");
const lysaSignup = r.json.mySignup.id;
r = await helper.call("POST", `${raid}/signups/${lysaSignup}/decision`, { decision: "ersatz" });
check("bench", r.json.signups.find((s) => s.id === lysaSignup).status === "ersatz");
r = await helper.call("POST", `${raid}/signups/${lysaSignup}/decision`, { decision: "bestaetigt" });
r = await helper.call("POST", `${raid}/autofill`, { apply: true });
check("healer need: 1 of 4", need(r.json, "heiler")?.besetzt === 1 && need(r.json, "heiler")?.offen === 3, JSON.stringify(need(r.json, "heiler")));
r = await helper.call("POST", `${raid}/signups/${lysaSignup}/decision`, { decision: "abgelehnt", reason: "Raid ist voll" });
check("reject frees the place and keeps the reason", need(r.json, "heiler")?.besetzt === 0 && r.json.signups.find((s) => s.id === lysaSignup).reason === "Raid ist voll");
r = await admin.call("DELETE", `${raid}/needs/${r.json.needs.find((n) => n.kind === "schaden").id}`);
check("removing a need removes its empty places", r.json.total.soll === 6 && r.json.slots.length === 6, `${r.json.total.soll}/${r.json.slots.length}`);

r = await admin.call("GET", "/api/events");
check("event list shows both events with coverage", r.json.length >= 2 && r.json.every((e) => typeof e.total.soll === "number"));
r = await admin.call("GET", `${ev}/audit`);
check("audit log has entries with role", r.json.length > 5 && r.json.some((a) => a.actorRole === "eventhelper"));

console.log(failed === 0 ? "\nAll checks passed." : `\n${failed} check(s) FAILED.`);
process.exit(failed === 0 ? 0 : 1);
