/*!
 * MeshCore Map Card for Home Assistant
 * Shows every node your MeshCore companion has discovered, plus live radio routes. No entities needed.
 * Data: the action meshcore.get_contacts and the event meshcore_raw_event. The card never transmits.
 * MIT License. Options: see README.md
 */
const VERSION = "1.3.0";
const LEAFLET = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/";
const JS_SRI = "sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH";
const CSS_SRI = "sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H";
const OSM_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

const DEFAULTS = { max_age_days: 7, radius_km: 25, refresh: 300, activity: true };
const COLORS = { 2: "#1976d2", 1: "#e67700", 3: "#8e24aa", 4: "#00897b", 0: "#607d8b" };
const LIVE = "#e91e90";
const FRESH = 12; // seconds a route stays highlighted
const KEEP = 300; // seconds until a route disappears
const MAX_LOG = 100;

const STRINGS = {
  en: {
    types: { 2: "Repeaters", 1: "Clients", 3: "Room servers", 4: "Sensors", 0: "Unknown" },
    type: { 2: "Repeater", 1: "Client", 3: "Room server", 4: "Sensor", 0: "Unknown type" },
    packets: {
      0: "Request", 1: "Response", 2: "Direct message", 3: "Acknowledgement", 4: "Advert", 5: "Channel message",
      6: "Channel data", 7: "Anonymous request", 8: "Path update", 9: "Trace", 11: "Control packet",
    },
    packet: "Packet",
    day: "24 hours",
    days: (n) => `${n} days`,
    all: "All",
    heardFilter: "Last heard",
    companion: "MeshCore companion",
    allCompanions: "All companions",
    search: "Search nodes",
    showAll: "Show all",
    home: "Home",
    live: "Live",
    loading: "Loading nodes …",
    waiting: "Waiting for radio traffic …",
    noAction: "The action meshcore.get_contacts is missing. Is the MeshCore integration set up and up to date?",
    noLibrary: "The map library could not be loaded. Is this device online?",
    error: (m) => `Error: ${m}`,
    status: (shown, total, noPos, live, time) =>
      `${shown} of ${total} nodes shown, ${noPos} without a position. Solid: heard in the last 24 hours. ` +
      `${live ? "Pink: routes of the last 5 minutes. " : ""}Updated ${time}`,
    noName: "(no name)",
    newNode: (id) => `New node ${id}`,
    added: "stored on your device",
    distance: (km) => `${km} km from home`,
    lastHeard: (t) => `Last heard ${t}`,
    unknown: "unknown",
    direct: "Direct neighbour",
    away: (n) => `${n} ${n === 1 ? "hop" : "hops"} away`,
    inChannel: (c) => ` in ${c}`,
    viaDirect: "Heard directly",
    viaUnknown: "Sent directly, route unknown",
    via: (n, last) => `${n} ${n === 1 ? "hop" : "hops"}, last ${last}`,
    copies: (n) => `, received ${n}×`,
    form: {
      max_age_days: "Show nodes heard in the last … days (0 = all)",
      radius_km: "Initial radius around home in km (0 = fit all nodes)",
      activity: "Show live radio traffic",
      refresh: "Refresh interval in seconds",
      height: "Fixed height, for example 600px",
      entry_id: "Only this companion (empty = all)",
    },
  },
  de: {
    types: { 2: "Repeater", 1: "Clients", 3: "Room-Server", 4: "Sensoren", 0: "Unbekannt" },
    type: { 2: "Repeater", 1: "Client", 3: "Room-Server", 4: "Sensor", 0: "Unbekannter Typ" },
    packets: {
      0: "Anfrage", 1: "Antwort", 2: "Direktnachricht", 3: "Bestätigung", 4: "Lebenszeichen", 5: "Kanalnachricht",
      6: "Kanaldaten", 7: "Anonyme Anfrage", 8: "Wegmeldung", 9: "Trace", 11: "Steuerpaket",
    },
    packet: "Paket",
    day: "24 Stunden",
    days: (n) => `${n} Tage`,
    all: "Alle",
    heardFilter: "Zuletzt gehört",
    companion: "MeshCore-Gerät",
    allCompanions: "Alle Geräte",
    search: "Knoten suchen",
    showAll: "Alles zeigen",
    home: "Zuhause",
    live: "Live",
    loading: "Lade Knoten …",
    waiting: "Warte auf Funkverkehr …",
    noAction: "Die Aktion meshcore.get_contacts fehlt. Ist die MeshCore-Integration eingerichtet und aktuell?",
    noLibrary: "Die Kartenbibliothek konnte nicht geladen werden. Ist dieses Gerät online?",
    error: (m) => `Fehler: ${m}`,
    status: (shown, total, noPos, live, time) =>
      `${shown} von ${total} Knoten sichtbar, ${noPos} ohne Position. Kräftig: in den letzten 24 Stunden gehört. ` +
      `${live ? "Pink: Funkwege der letzten 5 Minuten. " : ""}Stand ${time}`,
    noName: "(ohne Namen)",
    newNode: (id) => `Neuer Knoten ${id}`,
    added: "auf deinem Gerät gespeichert",
    distance: (km) => `${km} km von Zuhause`,
    lastHeard: (t) => `Zuletzt gehört ${t}`,
    unknown: "unbekannt",
    direct: "Direkt erreichbar",
    away: (n) => `${n} ${n === 1 ? "Hop" : "Hops"} entfernt`,
    inChannel: (c) => ` in ${c}`,
    viaDirect: "Direkt gehört",
    viaUnknown: "Gezielt gesendet, Weg unbekannt",
    via: (n, last) => `${n} ${n === 1 ? "Hop" : "Hops"}, zuletzt ${last}`,
    copies: (n) => `, ${n}× empfangen`,
    form: {
      max_age_days: "Knoten der letzten … Tage zeigen (0 = alle)",
      radius_km: "Startausschnitt um Zuhause in km (0 = alle Knoten)",
      activity: "Live-Funkverkehr anzeigen",
      refresh: "Aktualisierung in Sekunden",
      height: "Feste Höhe, zum Beispiel 600px",
      entry_id: "Nur dieses MeshCore-Gerät (leer = alle)",
    },
  },
};

const strings = (lang) => STRINGS[String(lang || "en").split("-")[0]] || STRINGS.en;

// Survives switching between dashboard views, but not a page reload.
const activity = [];

let leafletPromise;
function loadLeaflet(t) {
  if (window.L && window.L.map) return Promise.resolve(window.L);
  if (!leafletPromise) {
    leafletPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `${LEAFLET}leaflet.js`;
      s.integrity = JS_SRI;
      s.crossOrigin = "anonymous";
      s.onload = () => (window.L ? resolve(window.L) : reject(new Error(t.noLibrary)));
      s.onerror = () => {
        leafletPromise = undefined;
        s.remove();
        reject(new Error(t.noLibrary));
      };
      document.head.appendChild(s);
    });
  }
  return leafletPromise;
}

// Names and messages come from other people's radios: always insert them as text, never as HTML.
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

class MeshcoreMapCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._t = STRINGS.en;
    this._contacts = [];
    this._all = [];
    this._hops = new Map();
    this._links = new Map();
    this._hidden = new Set();
    this._markers = new Map();
    this._query = "";
    this._entry = ""; // chosen on the card, empty = all companions
    this._companions = [];
  }

  static getStubConfig() {
    return { max_age_days: DEFAULTS.max_age_days, radius_km: DEFAULTS.radius_km };
  }

  static getConfigForm() {
    const number = (min, max) => ({ number: { min, max, mode: "box" } });
    const lang = () => document.querySelector("home-assistant")?.hass?.language || navigator.language;
    return {
      schema: [
        { name: "max_age_days", default: DEFAULTS.max_age_days, selector: number(0, 365) },
        { name: "radius_km", default: DEFAULTS.radius_km, selector: number(0, 5000) },
        { name: "activity", default: DEFAULTS.activity, selector: { boolean: {} } },
        { name: "refresh", default: DEFAULTS.refresh, selector: number(30, 86400) },
        { name: "height", selector: { text: {} } },
        { name: "entry_id", selector: { config_entry: { integration: "meshcore" } } },
      ],
      computeLabel: (field) => strings(lang()).form[field.name] || field.name,
    };
  }

  setConfig(config) {
    this._config = { ...DEFAULTS, ...config };
    this._live = this._config.activity !== false;
    this._age = Number(this._config.max_age_days) || 0;
    this._restart();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const dark = !!(hass.themes && hass.themes.darkMode);
    if (dark !== this._dark) {
      this._dark = dark;
      if (this._wrap) this._wrap.classList.toggle("dark", dark);
    }
    const lang = (hass.locale && hass.locale.language) || hass.language || "en";
    if (lang !== this._lang) {
      this._lang = lang;
      this._t = strings(lang);
      this._restart();
    } else if (first) this._start();
  }

  getCardSize() {
    return 12;
  }

  getGridOptions() {
    return { columns: "full", rows: 10, min_rows: 5, min_columns: 6 };
  }

  connectedCallback() {
    this._start();
  }

  disconnectedCallback() {
    this._teardown();
  }

  _restart() {
    if (this._built) this._teardown();
    this._start();
  }

  _teardown() {
    clearInterval(this._timer);
    clearInterval(this._tick);
    clearTimeout(this._reload);
    this._timer = this._tick = this._reload = undefined;
    if (this._unsub) this._unsub();
    this._unsub = undefined;
    if (this._resize) this._resize.disconnect();
    if (this._map) this._map.remove();
    this._resize = this._map = this._layer = undefined;
    this._markers = new Map();
    this._links = new Map();
    this._built = false;
  }

  async _start() {
    if (this._built || !this.isConnected || !this._hass || !this._config) return;
    this._built = true;
    // Home Assistant lets only administrators read the packet events: leave out the live view for everyone else.
    if (this._hass.user && !this._hass.user.is_admin) this._denied = true;
    if (this._denied) this._live = false;
    this._build();
    const mapEl = this._mapEl;
    const stale = () => !this._built || mapEl !== this._mapEl;
    try {
      const L = await loadLeaflet(this._t);
      await this._cssReady;
      if (stale()) return;
      this._initMap(L);
      await this._load();
      if (stale()) return;
      const sec = Math.max(30, Number(this._config.refresh) || DEFAULTS.refresh);
      this._timer = setInterval(() => {
        if (!document.hidden) this._load();
      }, sec * 1000);
      this._tick = setInterval(() => {
        if (!document.hidden) this._drawRoutes();
      }, 2000);
      await this._subscribe(stale);
    } catch (err) {
      if (!stale()) this._fail(err);
    }
  }

  _build() {
    const t = this._t;
    const root = this.shadowRoot;
    root.replaceChildren();

    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = `${LEAFLET}leaflet.css`;
    css.integrity = CSS_SRI;
    css.crossOrigin = "anonymous";
    this._cssReady = new Promise((r) => {
      css.onload = css.onerror = r;
    });

    const style = el("style", "", `
      :host { display: block; height: 100%; }
      ha-card { display: flex; flex-direction: column; height: 100%; overflow: hidden; container-type: inline-size;
        background: var(--ha-card-background, var(--card-background-color, #fff)); color: var(--primary-text-color, #212121); }
      .bar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 10px 12px; }
      .chip { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--divider-color, #ddd);
        border-radius: 16px; padding: 0 12px; height: 32px; background: none; color: inherit; font: inherit;
        font-size: 13px; cursor: pointer; }
      .chip[hidden] { display: none; }
      .chip[aria-pressed="false"] { opacity: .45; text-decoration: line-through; }
      .dot { width: 10px; height: 10px; border-radius: 50%; flex: none; }
      select[hidden] { display: none; }
      select { max-width: 180px; }
      select, input { height: 32px; box-sizing: border-box; border: 1px solid var(--divider-color, #ddd);
        border-radius: 8px; padding: 0 8px; background: var(--card-background-color, #fff); color: inherit;
        font: inherit; font-size: 13px; }
      input { flex: 1 1 140px; min-width: 120px; max-width: 260px; }
      button:focus-visible, select:focus-visible, input:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); }
      .body { flex: 1 1 0; min-height: 300px; display: flex; }
      .log { flex: 0 0 270px; overflow-y: auto; border-left: 1px solid var(--divider-color, #ddd); }
      .log[hidden] { display: none; }
      .log p { margin: 0; padding: 12px; font-size: 13px; color: var(--secondary-text-color, #727272); }
      .item { display: block; width: 100%; text-align: left; background: none; border: 0; border-left: 3px solid transparent;
        border-bottom: 1px solid var(--divider-color, #ddd); padding: 8px 10px; color: inherit; font: inherit;
        font-size: 13px; line-height: 1.4; cursor: pointer; overflow-wrap: anywhere; }
      .item[aria-pressed="true"] { border-left-color: ${LIVE}; background: rgba(233,30,144,.12); }
      .item small { display: block; font-size: 12px; color: var(--secondary-text-color, #727272); }
      .item b { font-weight: 600; }
      @container (max-width: 600px) {
        .body { flex-direction: column; }
        .log { flex: 0 0 32%; border-left: 0; border-top: 1px solid var(--divider-color, #ddd); }
      }
      .map { flex: 1 1 auto; min-width: 0; min-height: 150px; z-index: 0; isolation: isolate; background: #d5dadd; }
      .dark .leaflet-tile-pane { filter: invert(.9) hue-rotate(170deg) brightness(1.2) contrast(.9) saturate(.4); }
      .dark .map { background: #222; }
      .foot { padding: 6px 12px; font-size: 12px; color: var(--secondary-text-color, #727272); }
      .foot.err { color: var(--error-color, #db4437); }
      .leaflet-popup-content-wrapper, .leaflet-popup-tip { background: var(--card-background-color, #fff);
        color: var(--primary-text-color, #212121); }
      .leaflet-container { font: inherit; font-size: 12px; }
      .dark .leaflet-control-attribution { background: rgba(0,0,0,.6); color: #ccc; }
      .leaflet-popup-content { font-size: 13px; line-height: 1.5; margin: 12px 14px; overflow-wrap: anywhere; }
      .leaflet-popup-content b { font-size: 14px; }
      .leaflet-popup-content div { color: var(--secondary-text-color, #727272); }
      .home { width: 14px; height: 14px; border-radius: 50%; background: #d32f2f; border: 3px solid #fff;
        box-sizing: border-box; box-shadow: 0 0 4px rgba(0,0,0,.6); }
    `);

    this._wrap = el("ha-card");
    this._wrap.classList.toggle("dark", !!this._dark);
    if (this._config.height) this._wrap.style.height = String(this._config.height);

    const bar = el("div", "bar");
    this._chips = el("div", "bar");
    this._chips.style.padding = "0";

    const live = el("button", "chip");
    live.hidden = !!this._denied;
    this._liveChip = live;
    const liveDot = el("span", "dot");
    liveDot.style.background = LIVE;
    live.append(liveDot, t.live);
    live.setAttribute("aria-pressed", String(this._live));
    live.onclick = () => {
      this._live = !this._live;
      live.setAttribute("aria-pressed", String(this._live));
      this._logEl.hidden = !this._live;
      this._render();
      this._renderLog();
      this._drawRoutes();
    };

    const age = el("select");
    age.setAttribute("aria-label", t.heardFilter);
    const ages = [1, 7, 30, 0];
    if (!ages.includes(this._age)) ages.unshift(this._age);
    for (const days of ages) {
      const o = el("option", "", days === 0 ? t.all : days === 1 ? t.day : t.days(days));
      o.value = days;
      o.selected = days === this._age;
      age.append(o);
    }
    age.onchange = () => {
      this._age = Number(age.value);
      this._render();
    };

    this._companionEl = el("select");
    this._companionEl.setAttribute("aria-label", t.companion);
    this._companionEl.onchange = () => {
      this._entry = this._companionEl.value;
      this._sel = undefined;
      this._renderLog();
      this._drawRoutes();
      this._load();
    };
    this._renderCompanions();

    const search = el("input");
    search.type = "search";
    search.placeholder = t.search;
    search.setAttribute("aria-label", t.search);
    search.value = this._query;
    search.oninput = () => {
      this._query = search.value.trim().toLowerCase();
      this._render();
    };
    search.onkeydown = (ev) => {
      if (ev.key === "Enter") this._fit(this._shown || []);
    };

    const all = el("button", "chip", t.showAll);
    all.onclick = () => this._fit(this._shown || []);
    const home = el("button", "chip", t.home);
    home.onclick = () => this._goHome();

    bar.append(this._chips, live, this._companionEl, age, search, all, home);
    this._mapEl = el("div", "map");
    this._logEl = el("div", "log");
    this._logEl.hidden = !this._live;
    const body = el("div", "body");
    body.append(this._mapEl, this._logEl);
    this._foot = el("div", "foot", t.loading);
    this._wrap.append(bar, body, this._foot);
    root.append(css, style, this._wrap);
  }

  _initMap(L) {
    this._L = L;
    const { latitude, longitude } = this._hass.config;
    this._home = L.latLng(latitude, longitude);
    this._map = L.map(this._mapEl, { preferCanvas: true }).setView(this._home, 11);
    this._map.attributionControl.setPrefix(false);
    L.tileLayer(this._config.tile_url || OSM_URL, {
      attribution: this._config.tile_attribution || (this._config.tile_url ? "" : OSM_ATTRIBUTION),
      maxZoom: 19,
      // Home Assistant suppresses the referrer, and OpenStreetMap rejects requests without one.
      referrerPolicy: "strict-origin-when-cross-origin",
    }).addTo(this._map);
    this._map.createPane("routes").style.zIndex = 390;
    this._routes = L.canvas({ pane: "routes" });
    this._layer = L.layerGroup().addTo(this._map);
    L.marker(this._home, {
      icon: L.divIcon({ className: "", html: '<div class="home"></div>', iconSize: [14, 14] }),
      title: this._t.home,
    }).addTo(this._map);
    this._resize = new ResizeObserver(() => this._map && this._map.invalidateSize());
    this._resize.observe(this._mapEl);
    this._goHome();
  }

  _goHome() {
    if (!this._map) return;
    const km = Number(this._config.radius_km) || 0;
    if (km > 0) this._map.fitBounds(this._home.toBounds(km * 2000), { animate: false });
    else this._map.setView(this._home, 11);
  }

  _fit(list) {
    if (!this._map || !list.length) return;
    this._map.fitBounds(this._L.latLngBounds(list.map((c) => [c.lat, c.lon])), { padding: [30, 30], maxZoom: 15 });
  }

  // The companions to read: the configured one, the one chosen on the card, or all that are connected.
  async _entries() {
    if (this._config.entry_id) return [this._config.entry_id];
    try {
      const entries = await this._hass.callWS({ type: "config_entries/get", domain: "meshcore" });
      this._companions = entries
        .filter((e) => e.state === "loaded")
        .map((e) => ({ id: e.entry_id, name: String(e.title || e.entry_id).replace(/^MeshCore Node /, "") }));
    } catch (err) {
      this._companions = [];
    }
    if (!this._companions.some((c) => c.id === this._entry)) this._entry = "";
    this._renderCompanions();
    if (this._entry) return [this._entry];
    // Without an entry, the integration picks one itself.
    return this._companions.length ? this._companions.map((c) => c.id) : [undefined];
  }

  _renderCompanions() {
    const box = this._companionEl;
    const list = [{ id: "", name: this._t.allCompanions }, ...this._companions];
    box.hidden = !!this._config.entry_id || this._companions.length < 2;
    // Rebuild only after a change, so that an open list stays open.
    const key = JSON.stringify(list);
    if (box.dataset.key !== key) {
      box.dataset.key = key;
      box.replaceChildren(
        ...list.map((c) => {
          const o = el("option", "", c.name);
          o.value = c.id;
          return o;
        })
      );
    }
    box.value = this._entry;
  }

  async _contactsOf(id) {
    const res = await this._hass.callWS({
      type: "call_service",
      domain: "meshcore",
      service: "get_contacts",
      service_data: id ? { entry_id: id } : {},
      return_response: true,
    });
    const body = (res && res.response) || {};
    if (body.error) throw new Error(body.message || body.error);
    return body.contacts || [];
  }

  async _load() {
    try {
      const services = this._hass.services;
      if (services && !(services.meshcore && services.meshcore.get_contacts)) throw new Error(this._t.noAction);
      const ids = await this._entries();
      const entry = this._entry;
      const lists = await Promise.allSettled(ids.map((id) => this._contactsOf(id)));
      if (entry !== this._entry) return; // another companion was chosen in the meantime
      const read = lists.filter((r) => r.status === "fulfilled");
      if (!read.length) throw lists[0].reason;
      const nodes = new Map();
      for (const c of read.flatMap((r) => r.value)) {
        const key = String(c.public_key || "").toLowerCase();
        const node = {
          key,
          prefix: c.pubkey_prefix || key.slice(0, 12),
          name: String(c.adv_name || this._t.noName),
          type: COLORS[c.type] ? Number(c.type) : 0,
          lat: Number(c.adv_lat),
          lon: Number(c.adv_lon),
          // lastmod uses your companion's clock, last_advert the (often wrong) clock of the sender.
          heard: Number(c.lastmod) || Number(c.last_advert) || 0,
          hops: Number(c.out_path_len),
          added: !!c.added_to_node,
        };
        const old = nodes.get(key);
        if (old) {
          // Several companions know this node: take the newest data, but keep the shortest known way.
          const ways = [old.hops, node.hops].filter((n) => n >= 0);
          const best = node.heard > old.heard ? node : old;
          nodes.set(key, { ...best, added: old.added || node.added, hops: ways.length ? Math.min(...ways) : -1 });
        } else nodes.set(key, node);
      }
      this._all = [...nodes.values()];
      this._hops.clear();
      this._contacts = this._all.filter((c) => Number.isFinite(c.lat) && Number.isFinite(c.lon) && (c.lat || c.lon) &&
        Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180);
      this._placed = new Set(this._contacts);
      this._updated = new Date();
      if (!this._map) return;
      this._render();
      if (!this._fitted && !(Number(this._config.radius_km) > 0)) this._fit(this._shown);
      this._fitted = true;
      // Names and positions may have changed.
      this._renderLog();
      this._drawRoutes();
    } catch (err) {
      this._fail(err);
    }
  }

  _fail(err) {
    if (!this._foot) return;
    this._foot.className = "foot err";
    this._foot.textContent = this._t.error((err && err.message) || err);
  }

  _time(date, options) {
    return date.toLocaleTimeString(this._lang, options);
  }

  _ago(ts) {
    const s = Math.max(0, Date.now() / 1000 - ts);
    const [n, unit] = s < 5400 ? [s / 60, "minute"] : s < 129600 ? [s / 3600, "hour"] : [s / 86400, "day"];
    return new Intl.RelativeTimeFormat(this._lang, { numeric: "always" }).format(-Math.round(n), unit);
  }

  _render() {
    if (!this._map || !this._updated) return;
    const t = this._t;
    const L = this._L;
    const min = this._age ? Date.now() / 1000 - this._age * 86400 : 0;
    const q = this._query;
    const base = this._contacts.filter(
      (c) => c.heard >= min && (!q || c.name.toLowerCase().includes(q) || c.prefix.startsWith(q))
    );

    const counts = {};
    for (const c of base) counts[c.type] = (counts[c.type] || 0) + 1;
    this._chips.replaceChildren(
      ...[2, 1, 3, 4, 0]
        .filter((type) => counts[type] || this._hidden.has(type))
        .map((type) => {
          const b = el("button", "chip");
          const dot = el("span", "dot");
          dot.style.background = COLORS[type];
          b.append(dot, `${t.types[type]} ${counts[type] || 0}`);
          b.setAttribute("aria-pressed", String(!this._hidden.has(type)));
          b.onclick = () => {
            if (!this._hidden.delete(type)) this._hidden.add(type);
            this._render();
          };
          return b;
        })
    );

    this._shown = base.filter((c) => !this._hidden.has(c.type));
    const keep = new Set(this._shown.map((c) => c.key));
    for (const [key, m] of this._markers) {
      if (!keep.has(key)) {
        this._layer.removeLayer(m);
        this._markers.delete(key);
      }
    }
    const focus = this._focus();
    for (const c of this._shown) {
      const look = this._look(c, focus);
      let m = this._markers.get(c.key);
      if (m) {
        m.setLatLng([c.lat, c.lon]);
        m.setStyle(look);
        m.setRadius(look.radius);
      } else {
        m = L.circleMarker([c.lat, c.lon], look).addTo(this._layer);
        m.bindPopup(() => this._popup(m.contact));
        this._markers.set(c.key, m);
      }
      m.contact = c;
    }

    this._foot.className = "foot";
    this._foot.textContent = t.status(
      this._shown.length,
      this._all.length,
      this._all.length - this._contacts.length,
      this._live,
      this._time(this._updated, { hour: "2-digit", minute: "2-digit" })
    );
  }

  // With a selected route, its nodes stand out and all others fade.
  _look(c, focus) {
    const on = focus && focus.has(c.key);
    const faded = focus && !on;
    const recent = c.heard >= Date.now() / 1000 - 86400;
    return {
      radius: c.added ? 9 : 7,
      color: c.added ? "#d32f2f" : "#ffffff",
      weight: c.added ? 3 : 1.5,
      opacity: faded ? 0.25 : 1,
      fillColor: COLORS[c.type],
      fillOpacity: faded ? 0.15 : on || recent ? 0.95 : 0.5,
    };
  }

  // Keys of the nodes on the selected route, or null if nothing is selected or the route has no known position.
  _focus() {
    if (!this._sel || !this._live || !this._placed) return null;
    const a = this._log().find((x) => x.id === this._sel);
    if (!a) {
      this._sel = undefined; // dropped from the list
      return null;
    }
    const keys = this._paths(a).flatMap((p) => this._points(a, p)).map((p) => p.key);
    return keys.length ? new Set(keys) : null;
  }

  _popup(c) {
    const t = this._t;
    const km = (this._home.distanceTo([c.lat, c.lon]) / 1000).toLocaleString(this._lang, { maximumFractionDigits: 1 });
    const box = el("span");
    box.append(
      el("b", "", c.name),
      el("div", "", `${t.type[c.type]}${c.added ? `, ${t.added}` : ""}`),
      el("div", "", t.distance(km)),
      el("div", "", t.lastHeard(c.heard ? this._ago(c.heard) : t.unknown))
    );
    if (c.hops >= 0) box.append(el("div", "", c.hops === 0 ? t.direct : t.away(c.hops)));
    box.append(el("div", "", `ID ${c.prefix}`));
    return box;
  }

  async _subscribe(stale) {
    if (this._denied) return;
    try {
      const unsub = await this._hass.connection.subscribeEvents((ev) => this._packet(ev.data), "meshcore_raw_event");
      if (stale()) unsub();
      else this._unsub = unsub;
    } catch (err) {
      if (stale()) return;
      this._denied = true;
      this._live = false;
      this._liveChip.hidden = this._logEl.hidden = true;
      this._render();
      this._drawRoutes();
    }
  }

  _log() {
    return activity.filter((a) => this._paths(a).length);
  }

  // The activity list is shared by all cards: use only what the configured or chosen companion received.
  _paths(a) {
    const entry = this._config.entry_id || this._entry;
    return entry ? a.paths.filter((p) => p.entry === entry) : a.paths;
  }

  // Resolve a repeater hash from a packet path. Ambiguous hashes stay unresolved instead of being guessed.
  _hop(hash) {
    if (!this._hops.has(hash)) {
      const hits = this._all.filter((c) => (c.type === 2 || c.type === 3) && c.key.startsWith(hash));
      this._hops.set(hash, hits.length === 1 ? hits[0] : null);
    }
    return this._hops.get(hash);
  }

  _packet(d) {
    const p = d && d.payload;
    if (!p || d.event_type !== "EventType.RX_LOG_DATA") return;
    if (this._config.entry_id && d.entry_id !== this._config.entry_id) return;
    const now = Date.now() / 1000;
    // Only flooded packets carry the route they took. Direct packets carry the route still ahead of them.
    const flood = p.route_type === 0 || p.route_type === 1;
    const size = (Number(p.path_hash_size) || 1) * 2;
    const path = flood ? String(p.path || "").toLowerCase() : "";
    const hashes = [];
    for (let i = 0; i + size <= path.length; i += size) hashes.push(path.slice(i, i + size));

    // The hash covers the content only, so copies heard by several companions become one item.
    const id = `${p.payload_type}-${p.pkt_hash}`;
    let a = activity.find((x) => x.id === id && now - x.last < 120);
    if (!a) {
      a = { id, ts: now, type: p.payload_type, flood, key: "", name: "", text: "", paths: [] };
      if (p.payload_type === 4) {
        a.key = String(p.pkt_payload || "").slice(0, 64).toLowerCase();
        const known = this._all.find((c) => c.key === a.key);
        if (known) known.heard = now;
        else if (!this._reload && (!this._entry || d.entry_id === this._entry)) {
          this._reload = setTimeout(() => {
            this._reload = undefined;
            this._load();
          }, 10000);
        }
      }
      activity.unshift(a);
      if (activity.length > MAX_LOG) activity.length = MAX_LOG;
    }
    a.last = now;
    // Perhaps only one of the companions knows the channel.
    const dec = p.decrypted;
    if (!a.text && p.payload_type !== 4 && dec && dec.decrypted && dec.text) {
      const text = String(dec.text);
      const cut = text.indexOf(": ");
      a.name = cut > 0 ? text.slice(0, cut) : "";
      a.text = cut > 0 ? text.slice(cut + 2) : text;
      a.channel = dec.channel_name;
    }
    // With two cards on one page, each event arrives twice: count it once.
    if (!a.paths.some((x) => x.at === d.timestamp && x.entry === d.entry_id)) {
      a.paths.push({ hashes, at: d.timestamp, entry: d.entry_id });
    }
    if (!this._live) return;
    this._renderLog();
    this._drawRoutes();
  }

  _origin(a) {
    if (a.key) return this._all.find((c) => c.key === a.key);
    if (!a.name) return undefined;
    const hits = this._all.filter((c) => c.name === a.name);
    return hits.length === 1 ? hits[0] : undefined;
  }

  // Known points of a route. gap: at least one node without a known position lies in between.
  _points(a, path) {
    if (!a.flood) return [];
    const pts = [];
    let gap = false;
    for (const c of [this._origin(a), ...path.hashes.map((h) => this._hop(h))]) {
      if (c && this._placed.has(c)) {
        pts.push({ key: c.key, at: [c.lat, c.lon], gap });
        gap = false;
      } else if (pts.length) gap = true;
    }
    if (pts.length) pts.push({ key: "home", at: this._home, gap });
    return pts;
  }

  _drawRoutes() {
    if (!this._map || !this._placed) return;
    const L = this._L;
    const now = Date.now() / 1000;
    const focus = this._focus();
    const focusKey = focus ? [...focus].sort().join() : "";
    if (focusKey !== this._focusKey) {
      this._focusKey = focusKey;
      for (const m of this._markers.values()) {
        m.setStyle(this._look(m.contact, focus));
        if (focus && focus.has(m.contact.key)) m.bringToFront();
      }
    }
    const want = new Map();
    const put = (key, item) => {
      const old = want.get(key);
      if (!old || item.level > old.level) want.set(key, item);
    };
    if (this._live) {
      for (const a of this._log()) {
        const chosen = this._sel === a.id;
        const age = now - a.last;
        if (!chosen && (this._sel || age > KEEP)) continue;
        const level = chosen || age < FRESH ? 2 : 1;
        for (const path of this._paths(a)) {
          const pts = this._points(a, path);
          pts.forEach((b, i) => {
            if (level === 2 && b.key !== "home") put(`o${b.key}`, { level, at: b.at });
            if (!i) return;
            const from = pts[i - 1];
            const pair = [from.key, b.key].sort().join("|");
            put(`${b.gap ? "g" : "l"}${pair}`, { level, line: [from.at, b.at], gap: b.gap });
          });
        }
      }
    }
    for (const [key, old] of this._links) {
      const item = want.get(key);
      if (item && item.level === old.level) want.delete(key);
      else {
        old.shape.remove();
        this._links.delete(key);
      }
    }
    for (const [key, item] of want) {
      const base = { pane: "routes", renderer: this._routes, interactive: false, color: LIVE };
      const strong = item.level === 2;
      const shape = item.line
        ? L.polyline(item.line, {
            ...base,
            weight: strong ? 4 : 1.5,
            opacity: strong ? 0.95 : 0.45,
            dashArray: item.gap ? "4 8" : null,
          })
        : L.circleMarker(item.at, { ...base, radius: 13, weight: 2, fillColor: LIVE, fillOpacity: 0.35 });
      shape.addTo(this._map);
      this._links.set(key, { shape, level: item.level });
    }
  }

  _renderLog() {
    const t = this._t;
    const box = this._logEl;
    if (!box || !this._live) return;
    const log = this._log();
    if (!log.length) {
      box.replaceChildren(el("p", "", t.waiting));
      return;
    }
    const top = box.scrollTop;
    const focus = this.shadowRoot.activeElement && this.shadowRoot.activeElement.dataset.id;
    box.replaceChildren(
      ...log.map((a) => {
        const b = el("button", "item");
        b.dataset.id = a.id;
        b.setAttribute("aria-pressed", String(this._sel === a.id));
        const kind = t.packets[a.type] || t.packet;
        b.append(el("small", "", `${this._time(new Date(a.ts * 1000))} ${kind}${a.channel ? t.inChannel(a.channel) : ""}`));
        const from = this._origin(a);
        const name = (from && from.name) || a.name || (a.key ? t.newNode(a.key.slice(0, 6)) : "");
        if (name) b.append(el("b", "", name));
        if (a.text) b.append(el("div", "", a.text));
        const paths = this._paths(a);
        const best = paths.reduce((x, y) => (y.hashes.length < x.hashes.length ? y : x));
        const n = best.hashes.length;
        const last = n ? best.hashes[n - 1] : "";
        const way = !a.flood ? t.viaUnknown : n ? t.via(n, (this._hop(last) || {}).name || last) : t.viaDirect;
        b.append(el("small", "", `${way}${paths.length > 1 ? t.copies(paths.length) : ""}`));
        b.onclick = () => this._select(a);
        return b;
      })
    );
    box.scrollTop = top;
    if (focus) {
      const again = [...box.children].find((x) => x.dataset.id === focus);
      if (again) again.focus({ preventScroll: true });
    }
  }

  _select(a) {
    this._sel = this._sel === a.id ? undefined : a.id;
    this._renderLog();
    this._drawRoutes();
    if (!this._sel || !this._map) return;
    const pts = this._paths(a).flatMap((p) => this._points(a, p)).map((p) => p.at);
    if (pts.length) this._map.fitBounds(this._L.latLngBounds(pts), { padding: [40, 40], maxZoom: 14 });
  }
}

if (!customElements.get("meshcore-map-card")) {
  customElements.define("meshcore-map-card", MeshcoreMapCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "meshcore-map-card",
    name: "MeshCore Map Card",
    description: "All discovered MeshCore nodes and live radio routes on a map, without entities",
    documentationURL: "https://github.com/dasistdaniel/meshcore-map-card",
  });
  console.info(`MeshCore Map Card ${VERSION}`);
}
