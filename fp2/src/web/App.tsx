import { useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { api, discordLoginUrl, message } from "./api";
import { SessionProvider, useSession } from "./state";
import logoDark from "./brand/rdoc_logo_horizontal_dark.svg";
import logoLight from "./brand/rdoc_logo_horizontal_light.svg";
import { EventsPage } from "./pages/EventsPage";
import { EventNewPage } from "./pages/EventNewPage";
import { EventPage } from "./pages/EventPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ServersPage } from "./pages/ServersPage";

export function App() {
  return (
    <SessionProvider>
      <Shell />
    </SessionProvider>
  );
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dunkel" ? "hell" : "dunkel";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("fp2-theme", next);
}

function Shell() {
  const { session, reload } = useSession();
  const loginFailed = new URLSearchParams(useLocation().search).get("login") === "fehler";
  if (!session) return <p className="seite leise">Lade …</p>;
  return (
    <>
      <header className="leiste">
        {/* Brand guide §2 and §14: the lockup carries the one signet; the project name is type only. */}
        <Link to="/" className="marke-produkt" aria-label="RDOC Fleetplanner, zur Eventliste">
          <img className="lockup nur-dunkel" src={logoDark} alt="" width={121} height={26} />
          <img className="lockup nur-hell" src={logoLight} alt="" width={121} height={26} />
          <span className="etikett">Fleetplanner</span>
        </Link>
        <nav aria-label="Hauptnavigation">
          <NavLink to="/" end>Events</NavLink>
          {session.user && <NavLink to="/profil">Meine Schiffe</NavLink>}
          {session.user && <NavLink to="/server">Server</NavLink>}
        </nav>
        <div className="reihe">
          <button type="button" className="knopf schmal" onClick={toggleTheme}>Hell / Dunkel</button>
          {session.user ? (
            <>
              <span className="nutzer"><span className="kopf" aria-hidden="true">{session.user.username.slice(0, 1).toUpperCase()}</span>{session.user.username}</span>
              <button
                type="button"
                className="knopf schmal"
                onClick={() => void api("POST", "/auth/logout").then(reload)}
              >
                Abmelden
              </button>
            </>
          ) : null}
        </div>
      </header>
      <main className="seite">
        {loginFailed && <p className="hinweis">Die Anmeldung über Discord hat nicht geklappt. Bitte noch einmal versuchen.</p>}
        {!session.user && <LoginPanel />}
        <Routes>
          <Route path="/" element={<EventsPage />} />
          <Route path="/events/neu" element={<EventNewPage />} />
          <Route path="/events/:id" element={<EventPage />} />
          <Route path="/profil" element={<ProfilePage />} />
          <Route path="/server" element={<ServersPage />} />
          <Route path="*" element={<p>Diese Seite gibt es nicht. <Link to="/">Zu den Events</Link></p>} />
        </Routes>
      </main>
      <footer className="fuss">
        <span>raumdock.org, made by xheadwigx &amp; justcallmedeimos. Infrastructure powered by twitch.tv/justcallmedeimos.</span>
        <span className="etikett">Testinstanz</span>
      </footer>
    </>
  );
}

export function LoginPanel() {
  const { session, reload } = useSession();
  const location = useLocation();
  const [name, setName] = useState("");
  const [role, setRole] = useState("eventadmin");
  const [error, setError] = useState("");
  if (!session || session.user) return null;
  return (
    <section className="tafel anmelden">
      <h2>Anmelden</h2>
      <p className="leise">Ohne Anmeldung siehst du öffentliche Events. Zum Mitmachen brauchst du dein Discord-Konto.</p>
      {session.discordLogin ? (
        <a className="knopf haupt" href={discordLoginUrl(location.pathname)}>Mit Discord anmelden</a>
      ) : (
        <p className="klein leise">Die Discord-Anmeldung ist auf dieser Instanz nicht eingerichtet.</p>
      )}
      {session.devLogin && (
        <form
          className="formular"
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            api("POST", "/auth/dev", { name, role }).then(reload).catch((err) => setError(message(err)));
          }}
        >
          <h3>Test-Anmeldung</h3>
          <p className="klein leise">Nur lokal: Name und Rolle wählen, ohne Discord. Mehrere Namen ergeben mehrere Testpersonen.</p>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} />
          </label>
          <label>
            Rolle auf dem Testserver
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="eventadmin">Eventadmin</option>
              <option value="eventhelper">Eventhelferadmin</option>
              <option value="teilnehmer">Teilnehmer</option>
            </select>
          </label>
          <button className="knopf" type="submit">Als Testperson anmelden</button>
          {error && <p className="fehler" role="alert">{error}</p>}
        </form>
      )}
    </section>
  );
}
