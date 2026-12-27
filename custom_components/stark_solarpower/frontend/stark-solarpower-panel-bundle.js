// GENERATED FILE. DO NOT EDIT DIRECTLY.
// Stark SolarPower self-contained Home Assistant panel bundle.
// Source history is composed at build time; no previous UI file is loaded at runtime.

// BEGIN templates/shell_v2/nikas-specialized-shell.js
/* NikaS specialized panel shell source kit v2.1.
 * Copy this file into a panel repository at build time and concatenate it into
 * that panel's single autonomous production bundle. Runtime imports are forbidden.
 */

const NIKAS_SHELL_V2_VERSION = "2.1";
const NIKAS_SOURCE_ROUTE_KEY = "nikas.specialized.source_route.v1";
const NIKAS_SOURCE_ROUTE_AT_KEY = "nikas.specialized.source_route_at.v1";
const NIKAS_SOURCE_ROUTE_MAX_AGE_MS = 30_000;
const NIKAS_SHELL_BOUNDARY_THRESHOLD_PX = 4;

const NIKAS_BASE_ROUTES = Object.freeze([
  Object.freeze({ root: "/home", entry: "/home/overview" }),
  Object.freeze({ root: "/dashboard-house-v13", entry: "/dashboard-house-v13/home" }),
  Object.freeze({ root: "/dashboard-rooms-v11", entry: "/dashboard-rooms-v11/rooms" }),
  Object.freeze({ root: "/dashboard-actions", entry: "/dashboard-actions/home" }),
  Object.freeze({ root: "/dashboard-infrastructure", entry: "/dashboard-infrastructure/overview" }),
]);
const NIKAS_SPECIALIZED_ROOTS = Object.freeze([
  "/dashboard-access-v1",
  "/dashboard-zont",
  "/starline",
  "/dashboard-s8-omni",
  "/dashboard-irrigation",
  "/dashboard-ups",
  "/dashboard-keenetic",
  "/dashboard-lider",
  "/dashboard-water-accounting",
]);

function nikasShellV2Styles() {
  return `
    :host{
      display:block;position:relative;inline-size:100%;block-size:100%;min-inline-size:0;min-block-size:0;
      overflow:hidden;overscroll-behavior:none;color:var(--primary-text-color,#15191d);
      background:var(--primary-background-color,#f4f6f8);
      font-family:var(--paper-font-body1_-_font-family,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif)
    }
    *{box-sizing:border-box}
    [hidden]{display:none!important}
    button{appearance:none;-webkit-appearance:none;font:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
    .nikas-shell{
      position:absolute;inset:0;inline-size:100%;block-size:100%;display:grid;min-inline-size:0;min-block-size:0;
      container:nikas-panel / inline-size;
      grid-template-areas:"header" "viewport" "tabs";
      grid-template-rows:calc(60px + env(safe-area-inset-top,0px)) minmax(0,1fr)
        calc(64px + env(safe-area-inset-bottom,0px));
      overflow:hidden;overscroll-behavior:none;background:var(--primary-background-color,#f4f6f8)
    }
    .nikas-shell--with-peer{
      grid-template-areas:"header" "peer" "viewport" "tabs";
      grid-template-rows:calc(60px + env(safe-area-inset-top,0px)) 52px minmax(0,1fr)
        calc(64px + env(safe-area-inset-bottom,0px))
    }
    .nikas-shell__header{
      grid-area:header;position:relative;z-index:20;min-inline-size:0;
      padding:env(safe-area-inset-top,0px) calc(12px + env(safe-area-inset-right,0px)) 0
        calc(12px + env(safe-area-inset-left,0px));
      display:grid;grid-template-columns:52px minmax(0,1fr) 52px;align-items:center;
      background:color-mix(in srgb,var(--primary-background-color,#f4f6f8) 97%,transparent);
      border-bottom:1px solid color-mix(in srgb,var(--divider-color,#dfe3e8) 70%,transparent);
      backdrop-filter:blur(18px) saturate(130%);-webkit-backdrop-filter:blur(18px) saturate(130%)
    }
    .nikas-shell__side-action{
      inline-size:44px;block-size:44px;padding:0;
      border:1px solid color-mix(in srgb,var(--divider-color,#dfe3e8) 72%,transparent);
      border-radius:16px;background:var(--card-background-color,#fff);box-shadow:0 7px 20px rgba(23,45,76,.08);
      display:grid;place-items:center;color:var(--primary-text-color,#17191c);cursor:pointer
    }
    .nikas-shell__side-action--right{justify-self:end;color:var(--primary-color,#03a9d9)}
    .nikas-shell__side-action--refresh{color:#fff;background:#1c1c1c;background:color-mix(in srgb,var(--card-background-color,#fff) 8%,#1c1c1c)}
    .nikas-shell__side-action:disabled{opacity:.55;cursor:wait}
    .nikas-shell__side-action ha-icon{--mdc-icon-size:25px}
    .nikas-shell__title{
      justify-self:center;inline-size:min(360px,100%);block-size:52px;padding:5px 14px;
      border:1px solid color-mix(in srgb,var(--primary-color,#03a9d9) 12%,var(--divider-color,#dfe3e8));
      border-radius:16px;background:color-mix(in srgb,var(--primary-color,#03a9d9) 3%,var(--card-background-color,#fff));
      box-shadow:0 5px 16px rgba(23,45,76,.06);color:inherit;display:grid;grid-template-columns:minmax(0,1fr);align-content:center;justify-items:center;
      text-align:center;cursor:pointer;line-height:1.08
    }
    .nikas-shell__title strong{display:block;max-inline-size:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:22px;font-weight:700}
    .nikas-shell__title small{display:block;max-inline-size:100%;white-space:nowrap;font-size:clamp(11px,calc((100cqi - 150px) * .057),14px);font-weight:500;font-variant-numeric:tabular-nums;color:var(--secondary-text-color,#68737d)}
    .nikas-shell__title:active{
      transform:scale(.985);border-color:color-mix(in srgb,var(--primary-color,#03a9d9) 42%,var(--divider-color,#dfe3e8));
      background:color-mix(in srgb,var(--primary-color,#03a9d9) 13%,var(--card-background-color,#fff));
      box-shadow:0 2px 7px rgba(23,45,76,.05)
    }
    .nikas-shell__title:focus-visible,.nikas-shell__side-action:focus-visible{
      outline:2px solid var(--primary-color,#03a9d9);outline-offset:2px
    }
    .nikas-shell__side-action:active:not(:disabled){transform:scale(.985)}
    .nikas-shell__peer{grid-area:peer;min-inline-size:0;min-block-size:0}
    .nikas-shell__viewport{
      grid-area:viewport;position:relative;z-index:1;min-inline-size:0;min-block-size:0;
      overflow-y:auto;overflow-x:hidden;overscroll-behavior-x:none;overscroll-behavior-y:none;touch-action:pan-y;
      background:var(--primary-background-color,#f4f6f8);-webkit-overflow-scrolling:touch;overflow-anchor:none
    }
    .nikas-shell__viewport.zoomed{overflow:hidden;touch-action:none}
    .nikas-shell__canvas{inline-size:100%;min-block-size:100%;transform-origin:0 0}
    .nikas-shell__content{
      inline-size:100%;max-inline-size:1280px;min-block-size:100%;margin:0 auto;padding:12px 12px 20px
    }
    .nikas-shell__tabs{
      grid-area:tabs;position:relative;z-index:20;min-inline-size:0;min-block-size:0;
      padding:6px calc(6px + env(safe-area-inset-right,0px))
        calc(6px + env(safe-area-inset-bottom,0px)) calc(6px + env(safe-area-inset-left,0px));
      display:grid;grid-template-columns:repeat(var(--nikas-shell-tab-count,4),minmax(0,1fr));gap:2px;
      background:var(--card-background-color,#fff);border-top:1px solid var(--divider-color,#dfe3e8);
      box-shadow:0 -5px 22px rgba(23,45,76,.08)
    }
    .nikas-shell__tab{
      min-inline-size:0;block-size:52px;padding:2px 3px 6px;border:0;border-radius:16px;background:transparent;
      color:var(--secondary-text-color,#68737d);display:flex;flex-direction:column;align-items:center;
      justify-content:center;gap:1px;overflow:hidden;font-family:inherit;font-weight:700;line-height:1;cursor:pointer
    }
    .nikas-shell__tab ha-icon{--mdc-icon-size:26px;display:block;flex:0 0 26px}
    .nikas-shell__tab small{display:block;flex:0 0 14px;max-inline-size:100%;font-family:inherit;font-size:12px;font-weight:700;line-height:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .nikas-shell__tab.active{
      color:var(--primary-color,#2186d7);background:color-mix(in srgb,var(--primary-color,#2186d7) 11%,transparent)
    }
    @container nikas-panel (min-width:600px){.nikas-shell__content{padding-inline:16px}}
    @container nikas-panel (min-width:1024px){.nikas-shell__content{padding-inline:24px}}
    @container nikas-panel (max-width:359px){
      .nikas-shell__header{grid-template-columns:48px minmax(0,1fr) 48px}
      .nikas-shell__title{inline-size:100%;padding-inline:8px}
      .nikas-shell__title strong{font-size:20px}.nikas-shell__title small{font-size:clamp(11px,calc((100cqi - 135px) * .055),12px)}
    }
  `;
}

function shouldBlockNikasShellBoundaryMove({
  deltaX,
  deltaY,
  inViewport,
  scrollTop,
  scrollHeight,
  clientHeight,
}) {
  if (!Number.isFinite(deltaY) || Math.abs(deltaY) <= Math.abs(Number(deltaX) || 0)) return false;
  if (!inViewport) return true;
  const maximumScroll = Math.max(0, (Number(scrollHeight) || 0) - (Number(clientHeight) || 0));
  if (maximumScroll <= 1) return true;
  const currentScroll = Math.max(0, Number(scrollTop) || 0);
  if (deltaY > 0 && currentScroll <= 1) return true;
  return deltaY < 0 && currentScroll >= maximumScroll - 1;
}

function createNikasShellScrollBoundaryGuard({ host, viewport }) {
  if (!host?.addEventListener || !viewport) return () => {};
  let touch = null;

  const eventStartedInViewport = (event) => {
    const path = typeof event.composedPath === "function" ? event.composedPath() : [];
    return path.includes(viewport) || Boolean(viewport.contains?.(event.target));
  };
  const rememberTouch = (event) => {
    if (event.touches.length !== 1) {
      touch = null;
      return;
    }
    const current = event.touches[0];
    touch = {
      x: current.clientX,
      y: current.clientY,
      startX: current.clientX,
      startY: current.clientY,
      inViewport: eventStartedInViewport(event),
      blocked: false,
    };
  };
  const moveTouch = (event) => {
    if (event.touches.length !== 1) {
      touch = null;
      return;
    }
    const current = event.touches[0];
    if (!touch) {
      rememberTouch(event);
      return;
    }
    const deltaX = current.clientX - touch.x;
    const deltaY = current.clientY - touch.y;
    const travelX = current.clientX - touch.startX;
    const travelY = current.clientY - touch.startY;
    touch.x = current.clientX;
    touch.y = current.clientY;
    const verticalIntent = Math.abs(travelY) > NIKAS_SHELL_BOUNDARY_THRESHOLD_PX
      && Math.abs(travelY) > Math.abs(travelX);
    if (!touch.blocked && verticalIntent) {
      touch.blocked = shouldBlockNikasShellBoundaryMove({
        deltaX,
        deltaY,
        inViewport: touch.inViewport,
        scrollTop: viewport.scrollTop,
        scrollHeight: viewport.scrollHeight,
        clientHeight: viewport.clientHeight,
      });
    }
    if (touch.blocked && event.cancelable) {
      event.preventDefault();
    }
  };
  const endTouch = (event) => {
    if (event.touches.length === 1) rememberTouch(event);
    else touch = null;
  };
  const cancelTouch = () => {
    touch = null;
  };

  host.addEventListener("touchstart", rememberTouch, { passive: false, capture: true });
  host.addEventListener("touchmove", moveTouch, { passive: false, capture: true });
  host.addEventListener("touchend", endTouch, { passive: true, capture: true });
  host.addEventListener("touchcancel", cancelTouch, { passive: true, capture: true });

  return () => {
    host.removeEventListener("touchstart", rememberTouch, true);
    host.removeEventListener("touchmove", moveTouch, true);
    host.removeEventListener("touchend", endTouch, true);
    host.removeEventListener("touchcancel", cancelTouch, true);
    touch = null;
  };
}

function normalizeNikasBaseRoute(value) {
  if (typeof value !== "string" || !value || value.startsWith("//")) return null;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    const match = NIKAS_BASE_ROUTES.find(
      ({ root }) => url.pathname === root || url.pathname.startsWith(`${root}/`),
    );
    return match?.entry || null;
  } catch (_error) {
    return null;
  }
}

function consumeNikasSourceHandoff(now = Date.now()) {
  let route = null;
  let timestamp = null;
  try {
    route = window.sessionStorage.getItem(NIKAS_SOURCE_ROUTE_KEY);
    timestamp = window.sessionStorage.getItem(NIKAS_SOURCE_ROUTE_AT_KEY);
  } catch (_error) {
    return null;
  } finally {
    try {
      window.sessionStorage.removeItem(NIKAS_SOURCE_ROUTE_KEY);
      window.sessionStorage.removeItem(NIKAS_SOURCE_ROUTE_AT_KEY);
    } catch (_error) {
      // Storage is optional; both values were still consumed for this mount.
    }
  }
  if (!route || !timestamp) return null;
  const createdAt = Number(timestamp);
  const age = now - createdAt;
  if (!Number.isFinite(createdAt) || age < 0 || age > NIKAS_SOURCE_ROUTE_MAX_AGE_MS) return null;
  return normalizeNikasBaseRoute(route);
}

// Navigation contract v1.3: the declared hierarchy is the only authority.
function captureNikasShellReturnRoute({ parentRoute } = {}) {
  const overview = "/home/overview";
  if (typeof parentRoute !== "string" || !parentRoute.startsWith("/")
      || parentRoute.startsWith("//")) return overview;
  try {
    const parent = new URL(parentRoute, window.location.origin);
    if (parent.origin !== window.location.origin || parent.search || parent.hash
        || parent.pathname === window.location.pathname) return overview;
    return parent.pathname;
  } catch (_error) {
    return overview;
  }
}

function rememberNikasSpecializedSourceRoute(destination) {
  if (typeof destination !== "string" || !destination.startsWith("/")) return false;
  const target = new URL(destination, window.location.origin);
  const isSpecialized = target.origin === window.location.origin && NIKAS_SPECIALIZED_ROOTS.some(
    (root) => target.pathname === root || target.pathname.startsWith(`${root}/`),
  );
  if (!isSpecialized) return false;
  const sourceRoute = normalizeNikasBaseRoute(window.location.pathname);
  if (!sourceRoute) return false;
  try {
    window.sessionStorage.setItem(NIKAS_SOURCE_ROUTE_KEY, sourceRoute);
    window.sessionStorage.setItem(NIKAS_SOURCE_ROUTE_AT_KEY, String(Date.now()));
    return true;
  } catch (_error) {
    try {
      window.sessionStorage.removeItem(NIKAS_SOURCE_ROUTE_KEY);
      window.sessionStorage.removeItem(NIKAS_SOURCE_ROUTE_AT_KEY);
    } catch (_storageError) {
      // Destination navigation remains available without storage.
    }
    return false;
  }
}

function navigateNikasShell(path, { captureSource = false } = {}) {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) return false;
  const target = new URL(path, window.location.origin);
  if (target.origin !== window.location.origin) return false;
  const destination = `${target.pathname}${target.search}${target.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current === destination) return true;
  if (captureSource) rememberNikasSpecializedSourceRoute(destination);
  window.history.pushState(null, "", destination);
  window.dispatchEvent(new Event("location-changed"));
  return true;
}
// END templates/shell_v2/nikas-specialized-shell.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel.js
(() => {
const DOMAIN = "stark_solarpower";
const UI_VERSION = "0.1.0";

const ENTITY_KEYS = [
  "extended_telemetry_events",
  "cloud_telemetry_events",
  "data_freshness_events",
  "battery_mode_events",
  "fault_mode_events",
  "last_successful_update",
  "positive_bus_voltage",
  "negative_bus_voltage",
  "ambient_temperature",
  "charger_temperature",
  "battery_piece_number",
  "battery_group_number",
  "battery_remain_time",
  "input_relay_status",
  "output_relay_status",
  "dctodc_status",
  "inverter_status",
  "pfc_temperature",
  "ups_temperature",
  "protocol_id",
  "battery_capacity",
  "battery_voltage",
  "input_frequency",
  "output_frequency",
  "output_current",
  "input_voltage",
  "output_voltage",
  "output_load",
  "cloud_connected",
  "local_connected",
  "local_observation",
  "transport_source",
  "data_stale",
  "on_battery",
  "data_timestamp",
  "data_age",
  "firmware",
  "refresh_now",
  "mode",
];

const MODE_LABELS = {
  line_mode: "От сети",
  battery_mode: "От батареи",
  standby_mode: "Ожидание",
  bypass_mode: "Байпас",
  fault_mode: "Авария",
  shutdown_mode: "Выключен",
  unknown: "Неизвестно",
};

// Only display-only vendor keys; never use the cloud cache for NUT readings.
const CLOUD_SUPPLEMENT_UNITS = {
  positive_bus_voltage: "В", negative_bus_voltage: "В",
  pfc_temperature: "°C", ambient_temperature: "°C", charger_temperature: "°C",
  protocol_id: "", battery_piece_number: "", battery_group_number: "",
  input_relay_status: "", output_relay_status: "", inverter_status: "",
  dctodc_status: "", pfc_status: "",
};

const DIAGNOSTIC_GROUPS = [
  {
    title: "Качество данных",
    items: [
      ["cloud_connected", "Облачная телеметрия"],
      ["local_connected", "Локальная связь NUT"],
      ["local_observation", "Последний опрос NUT"],
      ["transport_source", "Источник данных"],
      ["data_stale", "Данные устарели"],
      ["data_age", "Возраст данных"],
      ["data_timestamp", "Время данных ИБП"],
      ["last_successful_update", "Последнее успешное обновление"],
    ],
  },
  {
    title: "Электрические параметры",
    items: [
      ["input_voltage", "Входное напряжение"],
      ["input_frequency", "Входная частота"],
      ["output_voltage", "Выходное напряжение"],
      ["output_frequency", "Выходная частота"],
      ["output_current", "Выходной ток"],
      ["output_load", "Нагрузка"],
      ["battery_capacity", "Заряд АКБ"],
      ["battery_voltage", "Напряжение АКБ"],
    ],
  },
  {
    title: "Расширенная телеметрия",
    items: [
      ["positive_bus_voltage", "Положительная шина DC"],
      ["negative_bus_voltage", "Отрицательная шина DC"],
      ["ups_temperature", "Температура ИБП"],
      ["pfc_temperature", "Температура PFC"],
      ["ambient_temperature", "Температура окружающей среды"],
      ["charger_temperature", "Температура зарядного устройства"],
    ],
  },
  {
    title: "Сервисные параметры",
    items: [
      ["protocol_id", "Протокол ИБП"],
      ["firmware", "Прошивка ИБП"],
      ["battery_piece_number", "Количество АКБ"],
      ["battery_remain_time", "Остаток времени АКБ (RAW ИБП)"],
      ["battery_group_number", "Параметр группы АКБ (RAW ИБП)"],
      ["input_relay_status", "Входное реле"],
      ["output_relay_status", "Выходное реле"],
      ["inverter_status", "Состояние инвертора"],
      ["dctodc_status", "Состояние DC-DC"],
      ["pfc_status", "Состояние PFC"],
    ],
  },
];

const HISTORY_ITEMS = [
  ["input_voltage", "Входное напряжение", "mdi:flash"],
  ["output_voltage", "Выходное напряжение", "mdi:power-plug"],
  ["output_load", "Нагрузка", "mdi:gauge"],
  ["battery_capacity", "Заряд АКБ", "mdi:battery"],
];

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

class StarkSolarPowerPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._hass = null;
    this._panel = null;
    this._devices = [];
    this._loadingRegistry = false;
    this._registryLoaded = false;
    this._registryError = null;
    this._view = "overview";
    this._diagnosticDeviceId = null;
    this._renderQueued = false;
  }

  set hass(value) {
    this._hass = value;
    if (!this._registryLoaded && !this._loadingRegistry) {
      this._loadRegistry();
    }
    this._queueRender();
  }

  get hass() {
    return this._hass;
  }

  set panel(value) {
    this._panel = value;
    this._queueRender();
  }

  connectedCallback() {
    this._queueRender();
  }

  _queueRender() {
    if (this._renderQueued) return;
    this._renderQueued = true;
    requestAnimationFrame(() => {
      this._renderQueued = false;
      this._render();
    });
  }

  async _loadRegistry() {
    if (!this._hass) return;
    this._loadingRegistry = true;
    this._registryError = null;
    try {
      const [entities, devices] = await Promise.all([
        this._hass.callWS({ type: "config/entity_registry/list" }),
        this._hass.callWS({ type: "config/device_registry/list" }),
      ]);

      const deviceMap = new Map(devices.map((device) => [device.id, device]));
      const groups = new Map();

      for (const entry of entities) {
        if (entry.platform !== DOMAIN || !entry.device_id) continue;
        const key = this._keyFromUniqueId(entry.unique_id);
        if (!key) continue;

        if (!groups.has(entry.device_id)) {
          const device = deviceMap.get(entry.device_id) || {};
          groups.set(entry.device_id, {
            id: entry.device_id,
            name: device.name_by_user || device.name || "UPS",
            manufacturer: device.manufacturer || "STARK Country",
            model: device.model || "Country Online",
            entities: {},
          });
        }
        groups.get(entry.device_id).entities[key] = entry.entity_id;
      }

      this._devices = [...groups.values()].sort((a, b) => {
        const rank = (name) => {
          if (name.includes("Интернет")) return 0;
          if (name.includes("Кот")) return 1;
          return 10;
        };
        return rank(a.name) - rank(b.name) || a.name.localeCompare(b.name, "ru");
      });
      this._diagnosticDeviceId ||= this._devices[0]?.id || null;
      this._registryLoaded = true;
    } catch (err) {
      this._registryError = String(err);
    } finally {
      this._loadingRegistry = false;
      this._queueRender();
    }
  }

  _keyFromUniqueId(uniqueId) {
    if (!uniqueId) return null;
    return ENTITY_KEYS.find((key) => uniqueId.endsWith(`_${key}`)) || null;
  }

  _state(device, key) {
    const entityId = device?.entities?.[key];
    return entityId && this._hass ? this._hass.states[entityId] : null;
  }

  _entityId(device, key) {
    return device?.entities?.[key] || null;
  }

  _available(stateObj) {
    return Boolean(
      stateObj &&
        stateObj.state !== "unavailable" &&
        stateObj.state !== "unknown" &&
        stateObj.state !== "none"
    );
  }

  _isOn(device, key) {
    const stateObj = this._state(device, key);
    return this._available(stateObj) ? stateObj.state === "on" : null;
  }

  _transportInfo(device) {
    const attrs = this._state(device, "data_stale")?.attributes;
    return attrs && ["local", "hybrid"].includes(attrs.connection_mode) ? attrs : null;
  }

  _cloudSupplementField(device, key) {
    const info = this._transportInfo(device);
    if (info?.connection_mode !== "hybrid" || !Object.hasOwn(CLOUD_SUPPLEMENT_UNITS, key)) return null;
    const field = info.cloud_supplement?.values?.[key];
    if (!field || !Number.isFinite(Date.parse(field.received_at))) return null;
    const value = field.value;
    if (!Number.isFinite(value) && typeof value !== "string" && typeof value !== "boolean") return null;
    const text = typeof value === "number"
      ? new Intl.NumberFormat("ru-RU", {maximumFractionDigits: 2}).format(value)
      : String(value);
    const unit = CLOUD_SUPPLEMENT_UNITS[key];
    return {text: unit ? text + " " + unit : text, received: this._formatDateTime(field.received_at)};
  }

  _localPanelValue(device, key) {
    const info = this._transportInfo(device);
    if (info?.source !== "local" || info.local_connected !== true || this._freshnessFlag(device) !== false) return null;
    const value = info.local_panel_values?.[key];
    if (key === "ups.firmware") return typeof value === "string" && /^[A-Za-z0-9._+-]{1,64}$/.test(value) ? value : null;
    if (!Number.isFinite(value) || (key !== "ups.temperature" && value < 0) || (key === "battery.charge" && value > 100)) return null;
    return value;
  }

  _localObservationAge(device) {
    const at = Date.parse(this._transportInfo(device)?.local_observed_at);
    return Number.isFinite(at) && at <= Date.now() ? (Date.now() - at) / 1000 : null;
  }

  _localPanelText(device, key) {
    const value = this._localPanelValue(device, key);
    if (value === null) return "—";
    const number = new Intl.NumberFormat("ru-RU", {maximumFractionDigits: 1});
    if (key === "battery.charge") return number.format(value) + " %";
    if (key === "battery.runtime") {
      const minutes = Math.round(value / 60);
      return "≈ " + Math.floor(minutes / 60) + " ч " + String(minutes % 60).padStart(2, "0") + " мин";
    }
    if (key === "ups.temperature") return number.format(value) + " °C";
    if (key === "output.current") return number.format(value) + " А (RAW, не проверен)";
    return value;
  }

  _localMetricAllowed(device, key) {
    const info = this._transportInfo(device);
    if (!info) return true;
    if (info.source === "cloud") return this._freshnessFlag(device) === false;
    return info.source === "local" && this._freshnessFlag(device) === false && [
      "input_voltage", "input_frequency", "output_voltage", "output_frequency",
      "output_load", "battery_voltage", "mode", "on_battery"
    ].includes(key);
  }

  _freshnessFlag(device) {
    const info = this._transportInfo(device);
    if (info?.source === "none") return true;
    if (info?.source === "local") {
      const observed = Date.parse(info.local_observed_at);
      const limit = Number(info.local_observation_limit_seconds);
      if (info.local_connected !== true || !Number.isFinite(observed) ||
          observed > Date.now() || !Number.isFinite(limit) || limit <= 0) return null;
      return Date.now() - observed > limit * 1000 ? true : this._isOn(device, "data_stale");
    }
    const timestamp = Date.parse(this._state(device, "data_timestamp")?.state);
    if (!Number.isFinite(timestamp) || timestamp > Date.now()) return null;
    return this._isOn(device, "data_stale");
  }

  _numeric(device, key) {
    if (!this._localMetricAllowed(device, key)) return null;
    const stateObj = this._state(device, key);
    if (!this._available(stateObj)) return null;
    const value = Number(stateObj.state);
    return Number.isFinite(value) ? value : null;
  }

  _mode(device) {
    if (!this._localMetricAllowed(device, "mode")) return null;
    const stateObj = this._state(device, "mode");
    return this._available(stateObj) ? stateObj.state : null;
  }

  _modeLabel(device) {
    const mode = this._mode(device);
    return mode ? MODE_LABELS[mode] || mode : "Неизвестно";
  }

  _status(device) {
    const cloud = this._isOn(device, "cloud_connected");
    const stale = this._freshnessFlag(device);
    const onBattery = this._isOn(device, "on_battery");
    const mode = this._mode(device);

    if (cloud === false) {
      return { label: "Облако недоступно", tone: "bad", icon: "mdi:cloud-off-outline" };
    }
    if (cloud === null) {
      return { label: "Источник неизвестен", tone: "bad", icon: "mdi:cloud-question-outline" };
    }
    if (stale === true) {
      return { label: "Данные устарели", tone: "warn", icon: "mdi:clock-alert-outline" };
    }
    if (stale === null) {
      return { label: "Свежесть неизвестна", tone: "bad", icon: "mdi:clock-outline" };
    }
    if (mode === "fault_mode") {
      return { label: "Авария", tone: "bad", icon: "mdi:alert-octagon-outline" };
    }
    if (onBattery === true || mode === "battery_mode") {
      return { label: "От батареи", tone: "warn", icon: "mdi:battery-arrow-down-outline" };
    }
    if (mode === "line_mode") {
      const required = ["input_voltage", "output_voltage", "battery_capacity", "output_load"];
      if (required.every((key) => this._available(this._state(device, key)))) {
        return { label: "Нормально", tone: "good", icon: "mdi:check-circle-outline" };
      }
      return { label: "Часть данных недоступна", tone: "warn", icon: "mdi:alert-circle-outline" };
    }
    if (mode) {
      return { label: this._modeLabel(device), tone: "warn", icon: "mdi:information-outline" };
    }
    return { label: "Состояние неизвестно", tone: "bad", icon: "mdi:help-circle-outline" };
  }

  _format(device, key, fallback = "—") {
    const info = this._transportInfo(device);
    if (info) {
      if (key === "transport_source") return ({local:"NUT", cloud:"Облако", none:"Нет данных"})[info.source] || fallback;
      if (key === "local_connected") return info.local_connected === true ? "Подключено" : "Нет связи";
      if (key === "cloud_connected" && info.cloud_connected == null) return "Не опрашивается";
      if (!["cloud_connected", "data_stale", "local_observation", "last_successful_update"].includes(key)
          && !key.endsWith("_events") && !this._localMetricAllowed(device, key)) return fallback;
    }
    const stateObj = this._state(device, key);
    if (!stateObj) return fallback;
    if (stateObj.state === "unavailable") return "Недоступно";
    if (stateObj.state === "unknown") return "Неизвестно";

    if (key === "mode") return this._modeLabel(device);
    if (key === "cloud_connected") return stateObj.state === "on" ? "Подключено" : "Отключено";
    if (key === "data_stale") return stateObj.state === "on" ? "Да" : "Нет";
    if (key === "on_battery") return stateObj.state === "on" ? "Да" : "Нет";
    if (key === "data_age") return this._formatDuration(Number(stateObj.state));
    if (key.endsWith("_events")) {
      return stateObj.attributes?.event_type || stateObj.state || fallback;
    }

    const unit = stateObj.attributes?.unit_of_measurement;
    return unit ? `${stateObj.state} ${unit}` : stateObj.state;
  }

  _formatDuration(seconds) {
    if (!Number.isFinite(seconds)) return "Неизвестно";
    if (seconds < 60) return `${Math.round(seconds)} с`;
    const minutes = Math.floor(seconds / 60);
    const rest = Math.round(seconds % 60);
    return rest ? `${minutes} мин ${rest} с` : `${minutes} мин`;
  }

  _extendedAvailable(device) {
    return ["positive_bus_voltage", "negative_bus_voltage", "ups_temperature"].some((key) =>
      this._available(this._state(device, key))
    );
  }

  _metric(device, key, label, icon) {
    const entityId = this._entityId(device, key);
    const value = this._format(device, key);
    const available = this._available(this._state(device, key));
    return `
      <div class="metric ${available ? "" : "metric-unavailable"}" ${entityId ? `data-entity="${escapeHtml(entityId)}"` : ""}>
        <ha-icon icon="${icon}"></ha-icon>
        <div class="metric-copy">
          <span class="metric-label">${escapeHtml(label)}</span>
          <strong>${escapeHtml(value)}</strong>
        </div>
      </div>`;
  }

  _renderOverviewCard(device) {
    const status = this._status(device);
    const inputVoltage = this._format(device, "input_voltage");
    const outputVoltage = this._format(device, "output_voltage");
    const battery = this._numeric(device, "battery_capacity");
    const load = this._numeric(device, "output_load");
    const onBattery = this._isOn(device, "on_battery") === true || this._mode(device) === "battery_mode";
    const dataAge = this._format(device, "data_age");
    const cloud = this._isOn(device, "cloud_connected");
    const stale = this._isOn(device, "data_stale");

    let trustText = "Качество данных неизвестно";
    let trustTone = "bad";
    if (cloud === false) {
      trustText = "Источник SolarPower недоступен";
    } else if (stale === true) {
      trustText = `Данные устарели · ${dataAge}`;
      trustTone = "warn";
    } else if (cloud === true && stale === false) {
      trustText = `Данные актуальны · возраст ${dataAge}`;
      trustTone = "good";
    }

    const batteryWidth = battery === null ? 0 : Math.max(0, Math.min(100, battery));
    const loadWidth = load === null ? 0 : Math.max(0, Math.min(100, load));
    const sourceIcon = onBattery ? "mdi:battery-high" : "mdi:transmission-tower";
    const sourceLabel = onBattery ? "АКБ" : "Сеть";

    return `
      <article class="ups-card">
        <div class="card-head">
          <div>
            <div class="eyebrow">${escapeHtml(device.model)}</div>
            <h2>${escapeHtml(device.name)}</h2>
          </div>
          <div class="status ${status.tone}">
            <ha-icon icon="${status.icon}"></ha-icon>
            <span>${escapeHtml(status.label)}</span>
          </div>
        </div>

        <div class="power-flow">
          <div class="flow-node ${onBattery ? "source-battery" : ""}" ${this._entityId(device, onBattery ? "battery_capacity" : "input_voltage") ? `data-entity="${escapeHtml(this._entityId(device, onBattery ? "battery_capacity" : "input_voltage"))}"` : ""}>
            <ha-icon icon="${sourceIcon}"></ha-icon>
            <span>${sourceLabel}</span>
            <strong>${onBattery ? (battery === null ? "—" : `${Math.round(battery)}%`) : inputVoltage}</strong>
          </div>
          <div class="flow-line"><span></span><ha-icon icon="mdi:chevron-right"></ha-icon></div>
          <div class="flow-ups" ${this._entityId(device, "mode") ? `data-entity="${escapeHtml(this._entityId(device, "mode"))}"` : ""}>
            <ha-icon icon="mdi:battery-charging"></ha-icon>
            <strong>UPS</strong>
            <span>${escapeHtml(this._modeLabel(device))}</span>
          </div>
          <div class="flow-line"><span></span><ha-icon icon="mdi:chevron-right"></ha-icon></div>
          <div class="flow-node" ${this._entityId(device, "output_voltage") ? `data-entity="${escapeHtml(this._entityId(device, "output_voltage"))}"` : ""}>
            <ha-icon icon="mdi:power-plug"></ha-icon>
            <span>Нагрузка</span>
            <strong>${escapeHtml(outputVoltage)}</strong>
          </div>
        </div>

        <div class="bars">
          <div class="bar-row" ${this._entityId(device, "battery_capacity") ? `data-entity="${escapeHtml(this._entityId(device, "battery_capacity"))}"` : ""}>
            <div class="bar-title"><span>АКБ</span><strong>${battery === null ? "—" : `${Math.round(battery)}%`}</strong></div>
            <div class="bar"><i style="width:${batteryWidth}%"></i></div>
          </div>
          <div class="bar-row" ${this._entityId(device, "output_load") ? `data-entity="${escapeHtml(this._entityId(device, "output_load"))}"` : ""}>
            <div class="bar-title"><span>Нагрузка</span><strong>${load === null ? "—" : `${Math.round(load)}%`}</strong></div>
            <div class="bar"><i style="width:${loadWidth}%"></i></div>
          </div>
        </div>

        <div class="trust ${trustTone}">
          <ha-icon icon="${cloud === false ? "mdi:cloud-off-outline" : stale === true ? "mdi:clock-alert-outline" : "mdi:shield-check-outline"}"></ha-icon>
          <span>${escapeHtml(trustText)}</span>
        </div>

        <div class="quick-grid">
          ${this._metric(device, "input_voltage", "Вход", "mdi:flash")}
          ${this._metric(device, "output_voltage", "Выход", "mdi:power-plug")}
          ${this._metric(device, "battery_capacity", "АКБ", "mdi:battery")}
          ${this._metric(device, "output_load", "Нагрузка", "mdi:gauge")}
        </div>
      </article>`;
  }

  _renderOverview() {
    return `
      <section class="overview-grid">
        ${this._devices.map((device) => this._renderOverviewCard(device)).join("")}
      </section>
      <p class="hint">Нажмите и удерживайте фактический показатель, чтобы открыть штатный more-info Home Assistant.</p>`;
  }

  _renderDiagnosticSummary(device) {
    const cloud = this._isOn(device, "cloud_connected");
    const stale = this._isOn(device, "data_stale");
    const extended = this._extendedAvailable(device);
    const info = this._transportInfo(device);
    const freshness = this._freshnessFlag(device);
    const localTone = info?.local_connected === false ? "bad" : info?.local_connected === true ? (freshness === false && info.source === "local" ? "good" : "warn") : "unknown";
    const cloudTone = info?.cloud_connected === false ? "bad" : info?.cloud_connected === true ? "good" : "unknown";
    const rows = info ? [
      ["Основной канал NUT", info.local_connected === true ? "Подключено" : info.local_connected === false ? "Нет связи" : "Неизвестно", localTone],
      ["Облако (резерв)", info.connection_mode === "local" ? "Не используется" : info.cloud_connected == null ? "Не опрашивается" : info.cloud_connected === true ? "Подключено" : "Нет связи", cloudTone],
      ["Активный источник", info.source === "local" ? "NUT" : info.source === "cloud" ? "Облако" : "Нет данных", info.source === "none" ? "bad" : freshness === false ? "good" : "warn"],
      [info.source === "local" ? "Свежесть опроса NUT" : "Свежесть данных", freshness === false ? "Актуально" : freshness === true ? "Устарело" : "Неизвестно", freshness === false ? "good" : freshness === true ? "warn" : "unknown"],
      ["Расширенная телеметрия", info.source === "local" && this._localPanelValue(device, "ups.temperature") !== null ? "Частично · NUT" : "Не опрашивается", "unknown"],
      ...(info.connection_mode === "hybrid" && info.cloud_supplement ? [[
        "Облако (доп. данные)",
        info.cloud_supplement.error === "request_failed" ? "Опрос не удался"
          : info.cloud_supplement.error === "no_supported_fields" ? "Нет подходящих полей"
          : info.cloud_supplement.error === "interrupted" ? "Опрос не завершён"
          : info.cloud_supplement.last_attempt_at ? "Последние полученные" : "Ожидает опроса",
        "unknown",
      ]] : []),
    ] : [
      ["Основной канал SolarPower", cloud === true ? "Работает" : cloud === false ? "Недоступен" : "Неизвестно", cloud === true ? "good" : "bad"],
      ["Свежесть snapshot", stale === false ? "Актуально" : stale === true ? "Устарело" : "Неизвестно", stale === false ? "good" : stale === true ? "warn" : "bad"],
      ["Расширенная телеметрия", extended ? "Доступна" : "Недоступна", extended ? "good" : "warn"],
    ];
    return `
      <div class="source-summary">
        ${rows.map(([label, value, tone]) => `<div><span>${label}</span><strong class="text-${tone}">${value}</strong></div>`).join("")}
      </div>`;
  }

  _renderDiagnostics() {
    const device = this._devices.find((item) => item.id === this._diagnosticDeviceId) || this._devices[0];
    if (!device) return this._empty("UPS не найдены");

    return `
      <div class="device-switcher">
        ${this._devices.map((item) => `<button class="device-chip ${item.id === device.id ? "active" : ""}" data-device="${escapeHtml(item.id)}">${escapeHtml(item.name)}</button>`).join("")}
      </div>
      <section class="diagnostic-card">
        <div class="card-head compact">
          <div><div class="eyebrow">Диагностика</div><h2>${escapeHtml(device.name)}</h2></div>
          <span class="mini-version">${escapeHtml(this._transportInfo(device)?.source === "local" ? this._localPanelText(device, "ups.firmware") : this._format(device, "firmware"))}</span>
        </div>
        ${this._renderDiagnosticSummary(device)}
        ${DIAGNOSTIC_GROUPS.map((group) => this._renderDiagnosticGroup(device, group)).join("")}
      </section>
      <p class="hint">${this._transportInfo(device) ? "Время опроса NUT не является временем физического измерения. Оценки NUT не подтверждены контрольным разрядом. Если включён Hybrid, серые облачные поля опрашиваются раз в час и показывают последние полученные значения без гарантии актуальности; время получения не является временем замера. В Local облако не опрашивается." : "Недоступно не считается нормой. Основной и расширенный облачные каналы оцениваются раздельно."}</p>`;
  }

  _renderDiagnosticGroup(device, group) {
    const info = this._transportInfo(device);
    if (info) {
      const local = info.source === "local";
      const none = info.source === "none";
      const sourceSpecific = {
        battery_capacity: ["battery.charge", "Заряд · оценка NUT"],
        battery_remain_time: ["battery.runtime", "Автономность · оценка NUT"],
        ups_temperature: ["ups.temperature", "Температура ИБП · NUT"],
        firmware: ["ups.firmware", "Прошивка ИБП · NUT"],
        output_current: ["output.current", "Выходной ток · NUT RAW"],
      };
      const metadata = ["cloud_connected", "local_connected", "local_observation", "transport_source", "data_stale", "data_age", "data_timestamp", "last_successful_update"];
      const row = (key, label) => {
        if (info.connection_mode === "hybrid" && info.cloud_supplement && Object.hasOwn(CLOUD_SUPPLEMENT_UNITS, key)) {
          const field = this._cloudSupplementField(device, key);
          return '<div class="diagnostic-row cloud-supplement-row"><span>' + escapeHtml(label)
            + ' · облако</span><strong class="text-unknown">' + escapeHtml(field?.text ?? "—")
            + '<small>' + escapeHtml(field ? "Получено: " + field.received : "Нет сохранённых данных") + '</small></strong></div>';
        }
        let value = this._format(device, key);
        let tone = "";
        let id = this._entityId(device, key);
        if (metadata.includes(key)) {
          id = null;
          if (key === "data_stale") {
            const stale = this._freshnessFlag(device);
            value = stale === true ? "Да" : stale === false ? "Нет" : "Неизвестно";
            tone = stale === true ? "text-warn" : stale === false ? "text-good" : "text-unknown";
          }
          if (key === "cloud_connected") {
            value = info.connection_mode === "local" ? "Не используется" : info.cloud_connected === true ? "Подключено" : info.cloud_connected === false ? "Нет связи" : "Не опрашивается";
            tone = info.cloud_connected === false ? "text-bad" : info.cloud_connected === true ? "text-good" : "text-unknown";
          }
          if (key === "local_connected") {
            value = info.local_connected === true ? "Подключено" : info.local_connected === false ? "Нет связи" : "Неизвестно";
            tone = info.local_connected === false ? "text-bad" : info.local_connected === true ? "text-good" : "text-unknown";
          }
          if (key === "local_observation") {
            const age = this._localObservationAge(device);
            value = age === null ? "—" : this._formatDateTime(info.local_observed_at);
            tone = age === null ? "text-unknown" : age > Number(info.local_observation_limit_seconds) ? "text-warn" : local && this._freshnessFlag(device) === false ? "text-good" : "text-unknown";
          }
          if (key === "data_age" && local) {
            label = "Давность опроса NUT";
            const age = this._localObservationAge(device);
            value = age === null ? "—" : this._formatDuration(age);
            tone = this._freshnessFlag(device) === false ? "text-good" : "text-warn";
          }
          if (key === "data_timestamp" && local) { label = "Время замера ИБП"; value = "Не передаётся"; tone = "text-unknown"; }
        } else if (local && sourceSpecific[key]) {
          const [rawKey, rawLabel] = sourceSpecific[key];
          label = rawLabel; value = this._localPanelText(device, rawKey); id = null;
          tone = key === "output_current" && value !== "—" ? "text-warn" : value === "—" ? "text-unknown" : "";
        } else if (none || !this._localMetricAllowed(device, key)) {
          value = "—"; tone = "text-unknown";
          if (none || !["input_voltage", "input_frequency", "output_voltage", "output_frequency", "output_load", "battery_voltage"].includes(key)) id = null;
        } else if (!this._available(this._state(device, key))) {
          tone = group.title === "Расширенная телеметрия" || group.title === "Сервисные параметры" ? "text-unknown" : "text-warn";
        }
        return '<div class="diagnostic-row"' + (id ? ' data-entity="' + escapeHtml(id) + '"' : '') + '><span>' + escapeHtml(label) + '</span><strong class="' + tone + '">' + escapeHtml(value) + '</strong></div>';
      };
      const optional = ["Расширенная телеметрия", "Сервисные параметры"].includes(group.title);
      const items = group.items.filter(([key]) => metadata.includes(key) || sourceSpecific[key] || this._entityId(device, key) || (info.connection_mode === "hybrid" && info.cloud_supplement && Object.hasOwn(CLOUD_SUPPLEMENT_UNITS, key)));
      const rows = items.map(([key,label]) => row(key,label)).join("");
      return optional ? '<details class="diagnostic-group"><summary>' + escapeHtml(group.title) + '</summary>' + rows + '</details>'
        : '<div class="diagnostic-group"><h3>' + escapeHtml(group.title) + '</h3>' + rows + '</div>';
    }
    const items = group.items.filter(([key]) => this._entityId(device, key));
    if (!items.length) return "";
    return `
      <div class="diagnostic-group">
        <h3>${escapeHtml(group.title)}</h3>
        ${items.map(([key, label]) => {
          const entityId = this._entityId(device, key);
          const stateObj = this._state(device, key);
          const unavailable = !this._available(stateObj);
          return `<div class="diagnostic-row ${unavailable ? "is-unavailable" : ""}" data-entity="${escapeHtml(entityId)}">
            <span>${escapeHtml(label)}</span>
            <strong>${escapeHtml(this._format(device, key))}</strong>
          </div>`;
        }).join("")}
      </div>`;
  }

  _renderHistory() {
    return `
      <section class="history-grid">
        ${this._devices.map((device) => `
          <article class="history-card">
            <div class="card-head compact"><div><div class="eyebrow">История</div><h2>${escapeHtml(device.name)}</h2></div></div>
            <div class="history-metrics">
              ${HISTORY_ITEMS.map(([key, label, icon]) => {
                const entityId = this._entityId(device, key);
                if (!entityId) return "";
                return `<button class="history-link" data-entity="${escapeHtml(entityId)}">
                  <ha-icon icon="${icon}"></ha-icon><span>${escapeHtml(label)}</span><strong>${escapeHtml(this._format(device, key))}</strong><ha-icon icon="mdi:chart-line"></ha-icon>
                </button>`;
              }).join("")}
            </div>
            <div class="event-summary">
              <h3>Последние события</h3>
              ${this._eventRow(device, "battery_mode_events", "Режим АКБ")}
              ${this._eventRow(device, "cloud_telemetry_events", "Облако")}
              ${this._eventRow(device, "data_freshness_events", "Свежесть данных")}
              ${this._eventRow(device, "fault_mode_events", "Аварийный режим")}
            </div>
          </article>`).join("")}
      </section>
      <p class="hint">На iPhone графики открываются штатным more-info: нажмите и удерживайте показатель. Так история остаётся компактной и использует нативную историю Home Assistant.</p>`;
  }

  _eventRow(device, key, label) {
    const entityId = this._entityId(device, key);
    if (!entityId) return "";
    const stateObj = this._state(device, key);
    const raw = stateObj?.attributes?.event_type || (this._available(stateObj) ? stateObj.state : "Не было событий");
    const labels = {
      battery_mode_entered: "Перешёл на батарею",
      battery_mode_exited: "Вышел из режима АКБ",
      telemetry_lost: "Телеметрия потеряна",
      telemetry_restored: "Телеметрия восстановлена",
      data_stale: "Данные устарели",
      data_fresh: "Данные снова свежие",
      fault_mode_entered: "Аварийный режим",
      fault_mode_cleared: "Аварийный режим снят",
    };
    return `<div class="event-row" data-entity="${escapeHtml(entityId)}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(labels[raw] || raw)}</strong></div>`;
  }

  _empty(message) {
    return `<div class="empty"><ha-icon icon="mdi:battery-alert-variant-outline"></ha-icon><strong>${escapeHtml(message)}</strong><span>Проверьте загрузку интеграции Stark SolarPower.</span></div>`;
  }

  _styles() {
    return `
      :host {
        display:block;
        min-height:100%;
        background:var(--primary-background-color);
        color:var(--primary-text-color);
        font-family:var(--paper-font-body1_-_font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
        overflow-x:hidden;
      }
      * { box-sizing:border-box; }
      .app { max-width:1100px; margin:0 auto; padding:14px 12px 36px; }
      .app-header { display:flex; align-items:center; justify-content:space-between; gap:12px; margin:2px 2px 14px; }
      .title-wrap { display:flex; align-items:center; gap:12px; min-width:0; }
      .title-icon { width:46px; height:46px; border-radius:15px; display:grid; place-items:center; background:color-mix(in srgb, var(--primary-color) 14%, transparent); color:var(--primary-color); }
      .title-icon ha-icon { --mdc-icon-size:27px; }
      h1,h2,h3,p { margin:0; }
      h1 { font-size:26px; line-height:1.05; letter-spacing:-.02em; }
      h2 { font-size:22px; line-height:1.15; letter-spacing:-.01em; }
      h3 { font-size:15px; }
      .subtitle,.eyebrow,.hint,.mini-version { color:var(--secondary-text-color); }
      .subtitle { margin-top:4px; font-size:12px; }
      .eyebrow { font-size:11px; text-transform:uppercase; letter-spacing:.08em; margin-bottom:5px; }
      .refresh { min-width:44px; height:44px; border:0; border-radius:14px; background:var(--card-background-color); color:var(--primary-color); display:grid; place-items:center; box-shadow:var(--ha-card-box-shadow, 0 1px 3px rgba(0,0,0,.15)); }
      .tabs { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; padding:5px; border-radius:15px; background:color-mix(in srgb, var(--secondary-text-color) 10%, transparent); margin-bottom:12px; }
      .tab { height:42px; border:0; border-radius:11px; background:transparent; color:var(--secondary-text-color); font:inherit; font-weight:600; }
      .tab.active { background:var(--card-background-color); color:var(--primary-text-color); box-shadow:0 1px 3px rgba(0,0,0,.12); }
      .overview-grid,.history-grid { display:grid; grid-template-columns:1fr; gap:12px; }
      .ups-card,.diagnostic-card,.history-card { background:var(--card-background-color); border:1px solid var(--divider-color); border-radius:22px; padding:16px; box-shadow:var(--ha-card-box-shadow, none); overflow:hidden; }
      .card-head { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; margin-bottom:16px; }
      .card-head.compact { margin-bottom:12px; align-items:center; }
      .status { display:flex; align-items:center; gap:6px; padding:8px 10px; border-radius:999px; font-size:12px; font-weight:700; white-space:nowrap; }
      .status ha-icon { --mdc-icon-size:18px; }
      .good,.text-good { color:var(--success-color, #2e7d32); }
      .warn,.text-warn { color:var(--warning-color, #ed6c02); }
      .bad,.text-bad { color:var(--error-color, #d32f2f); }
      .status.good,.trust.good { background:color-mix(in srgb, var(--success-color, #2e7d32) 12%, transparent); }
      .status.warn,.trust.warn { background:color-mix(in srgb, var(--warning-color, #ed6c02) 13%, transparent); }
      .status.bad,.trust.bad { background:color-mix(in srgb, var(--error-color, #d32f2f) 12%, transparent); }
      .power-flow { display:grid; grid-template-columns:minmax(74px,1fr) 28px minmax(82px,1fr) 28px minmax(74px,1fr); align-items:center; gap:3px; margin:2px 0 17px; }
      .flow-node,.flow-ups { min-width:0; min-height:92px; border-radius:17px; background:color-mix(in srgb, var(--secondary-text-color) 7%, transparent); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; text-align:center; padding:8px 5px; }
      .flow-node ha-icon,.flow-ups ha-icon { color:var(--primary-color); --mdc-icon-size:24px; }
      .flow-node span,.flow-ups span { font-size:11px; color:var(--secondary-text-color); }
      .flow-node strong,.flow-ups strong { font-size:13px; max-width:100%; overflow:hidden; text-overflow:ellipsis; }
      .source-battery { background:color-mix(in srgb, var(--warning-color, #ed6c02) 12%, transparent); }
      .source-battery ha-icon { color:var(--warning-color, #ed6c02); }
      .flow-line { display:flex; align-items:center; color:var(--secondary-text-color); }
      .flow-line span { height:2px; background:currentColor; flex:1; opacity:.45; }
      .flow-line ha-icon { --mdc-icon-size:18px; margin-left:-4px; }
      .bars { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:13px; }
      .bar-row { min-width:0; }
      .bar-title { display:flex; justify-content:space-between; gap:8px; font-size:12px; margin-bottom:6px; }
      .bar-title span { color:var(--secondary-text-color); }
      .bar { height:7px; border-radius:999px; overflow:hidden; background:color-mix(in srgb, var(--secondary-text-color) 13%, transparent); }
      .bar i { display:block; height:100%; border-radius:inherit; background:var(--primary-color); }
      .trust { min-height:42px; display:flex; align-items:center; gap:8px; padding:9px 11px; border-radius:13px; margin-bottom:12px; font-size:12px; font-weight:600; }
      .trust ha-icon { --mdc-icon-size:19px; flex:0 0 auto; }
      .quick-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
      .metric { min-height:55px; display:flex; align-items:center; gap:9px; padding:9px; border:1px solid var(--divider-color); border-radius:14px; min-width:0; }
      .metric ha-icon { color:var(--primary-color); --mdc-icon-size:21px; flex:0 0 auto; }
      .metric-copy { min-width:0; display:flex; flex-direction:column; gap:2px; }
      .metric-label { font-size:10px; color:var(--secondary-text-color); }
      .metric strong { font-size:13px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .metric-unavailable { opacity:.65; }
      .hint { font-size:11px; line-height:1.45; padding:10px 5px 0; }
      .device-switcher { display:flex; gap:8px; overflow-x:auto; scrollbar-width:none; margin:0 0 10px; padding:1px; }
      .device-switcher::-webkit-scrollbar { display:none; }
      .device-chip { flex:0 0 auto; min-height:40px; border:1px solid var(--divider-color); border-radius:999px; background:var(--card-background-color); color:var(--primary-text-color); padding:0 14px; font:inherit; font-size:13px; }
      .device-chip.active { border-color:var(--primary-color); color:var(--primary-color); font-weight:700; }
      .source-summary { display:grid; gap:1px; overflow:hidden; border:1px solid var(--divider-color); border-radius:15px; margin-bottom:16px; }
      .source-summary div { min-height:42px; display:flex; align-items:center; justify-content:space-between; gap:12px; padding:8px 11px; background:color-mix(in srgb, var(--secondary-text-color) 4%, transparent); }
      .source-summary span { font-size:12px; color:var(--secondary-text-color); }
      .source-summary strong { font-size:12px; text-align:right; }
      .diagnostic-group { margin-top:17px; }
      .diagnostic-group summary { min-height:44px; display:flex; align-items:center; cursor:pointer; font-weight:600; color:var(--secondary-text-color); }
      .diagnostic-group summary::before { content:"▸"; margin-inline-end:8px; }
      .diagnostic-group[open] summary::before { content:"▾"; }
      .text-unknown { color:var(--secondary-text-color); }
      .diagnostic-group h3 { margin-bottom:7px; color:var(--secondary-text-color); }
      .diagnostic-row { min-height:44px; display:flex; align-items:center; justify-content:space-between; gap:12px; border-top:1px solid var(--divider-color); padding:8px 2px; }
      .diagnostic-row span { font-size:13px; min-width:0; }
      .diagnostic-row strong { font-size:13px; text-align:right; max-width:52%; overflow-wrap:anywhere; }
      .cloud-supplement-row, .cloud-supplement-row strong { color:var(--secondary-text-color); }
      .cloud-supplement-row small { display:block; font-size:12px; line-height:16px; font-weight:400; margin-top:3px; }
      .diagnostic-row.is-unavailable strong { color:var(--error-color, #d32f2f); }
      .history-metrics { display:grid; gap:7px; }
      .history-link { min-height:52px; width:100%; border:1px solid var(--divider-color); border-radius:14px; background:transparent; color:var(--primary-text-color); display:grid; grid-template-columns:28px 1fr auto 22px; align-items:center; gap:7px; padding:8px 10px; text-align:left; font:inherit; }
      .history-link > ha-icon:first-child { color:var(--primary-color); }
      .history-link > ha-icon:last-child { color:var(--secondary-text-color); --mdc-icon-size:18px; }
      .history-link span { font-size:12px; }
      .history-link strong { font-size:12px; text-align:right; }
      .event-summary { margin-top:16px; }
      .event-summary h3 { color:var(--secondary-text-color); margin-bottom:7px; }
      .event-row { min-height:44px; display:flex; align-items:center; justify-content:space-between; gap:10px; border-top:1px solid var(--divider-color); padding:8px 2px; }
      .event-row span { font-size:12px; color:var(--secondary-text-color); }
      .event-row strong { font-size:12px; text-align:right; max-width:60%; }
      .empty { min-height:240px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:9px; text-align:center; color:var(--secondary-text-color); }
      .empty ha-icon { --mdc-icon-size:42px; color:var(--warning-color, #ed6c02); }
      .empty strong { color:var(--primary-text-color); }
      button { -webkit-tap-highlight-color:transparent; cursor:pointer; }
      [data-entity] { touch-action:manipulation; }
      @media (min-width:760px) {
        .app { padding:20px 20px 48px; }
        .overview-grid,.history-grid { grid-template-columns:1fr 1fr; }
        .tabs { max-width:520px; }
        .diagnostic-card { max-width:760px; }
      }
      @media (max-width:380px) {
        .app { padding-left:9px; padding-right:9px; }
        h1 { font-size:23px; }
        h2 { font-size:20px; }
        .ups-card,.diagnostic-card,.history-card { padding:13px; border-radius:19px; }
        .status { padding:7px 8px; font-size:11px; }
        .power-flow { grid-template-columns:minmax(68px,1fr) 22px minmax(76px,1fr) 22px minmax(68px,1fr); }
        .flow-node,.flow-ups { min-height:86px; }
      }
    `;
  }

  _render() {
    if (!this.shadowRoot) return;
    let body = "";
    if (!this._hass || this._loadingRegistry) {
      body = `<div class="empty"><ha-icon icon="mdi:loading"></ha-icon><strong>Загрузка UPS…</strong></div>`;
    } else if (this._registryError) {
      body = this._empty("Не удалось прочитать реестр сущностей");
    } else if (!this._devices.length) {
      body = this._empty("Устройства Stark SolarPower не найдены");
    } else if (this._view === "diagnostics") {
      body = this._renderDiagnostics();
    } else if (this._view === "history") {
      body = this._renderHistory();
    } else {
      body = this._renderOverview();
    }

    this.shadowRoot.innerHTML = `
      <style>${this._styles()}</style>
      <main class="app">
        <header class="app-header">
          <div class="title-wrap">
            <div class="title-icon"><ha-icon icon="mdi:battery-charging"></ha-icon></div>
            <div><h1>Stark SolarPower</h1><div class="subtitle">UPS · UI v${UI_VERSION}</div></div>
          </div>
          <button class="refresh" aria-label="Обновить все ИБП" title="Обновить все ИБП"><ha-icon icon="mdi:refresh"></ha-icon></button>
        </header>
        <nav class="tabs" aria-label="Разделы UPS">
          <button class="tab ${this._view === "overview" ? "active" : ""}" data-view="overview">Обзор</button>
          <button class="tab ${this._view === "diagnostics" ? "active" : ""}" data-view="diagnostics">Диагностика</button>
          <button class="tab ${this._view === "history" ? "active" : ""}" data-view="history">История</button>
        </nav>
        ${body}
      </main>`;

    this._bindEvents();
  }

  _bindEvents() {
    this.shadowRoot.querySelectorAll("[data-view]").forEach((button) => {
      button.addEventListener("click", () => {
        this._view = button.dataset.view;
        this._queueRender();
      });
    });

    this.shadowRoot.querySelectorAll("[data-device]").forEach((button) => {
      button.addEventListener("click", () => {
        this._diagnosticDeviceId = button.dataset.device;
        this._queueRender();
      });
    });

    this.shadowRoot.querySelector(".refresh")?.addEventListener("click", async () => {
      const entityId = this._devices.map((device) => this._entityId(device, "refresh_now")).find(Boolean);
      if (!entityId || !this._hass) return;
      try {
        await this._hass.callService("button", "press", { entity_id: entityId });
      } catch (err) {
        console.warn("Stark SolarPower refresh failed", err);
      }
    });

    this.shadowRoot.querySelectorAll("[data-entity]").forEach((element) => {
      const entityId = element.dataset.entity;
      if (!entityId) return;
      let timer = null;
      let fired = false;
      const clear = () => {
        if (timer) clearTimeout(timer);
        timer = null;
      };
      element.addEventListener("pointerdown", () => {
        fired = false;
        timer = setTimeout(() => {
          fired = true;
          this._showMoreInfo(entityId);
        }, 520);
      });
      element.addEventListener("pointerup", clear);
      element.addEventListener("pointercancel", clear);
      element.addEventListener("pointerleave", clear);
      if (element.classList.contains("history-link")) {
        element.addEventListener("click", (event) => {
          if (!fired) this._showMoreInfo(entityId);
          event.preventDefault();
        });
      }
    });
  }

  _showMoreInfo(entityId) {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        bubbles: true,
        composed: true,
        detail: { entityId },
      })
    );
  }
}

customElements.define("stark-solarpower-panel", StarkSolarPowerPanel);
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v020.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const HISTORY_ITEMS_V020 = [
  ["input_voltage", "Входное напряжение", "mdi:flash"],
  ["output_voltage", "Выходное напряжение", "mdi:power-plug"],
  ["output_load", "Нагрузка", "mdi:gauge"],
  ["battery_capacity", "Заряд АКБ", "mdi:battery"],
];

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (Panel && !Panel.prototype.__starkUiV020) {
  Panel.prototype.__starkUiV020 = true;

  const baseFormat = Panel.prototype._format;
  const baseStyles = Panel.prototype._styles;
  const baseRender = Panel.prototype._render;

  Panel.prototype._formatDateTime = function (value) {
    if (!value) return "Неизвестно";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);

    const timeZone = this._hass?.config?.time_zone || undefined;
    try {
      return new Intl.DateTimeFormat("ru-RU", {
        timeZone,
        day: "2-digit",
        month: "2-digit",
        year: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(date);
    } catch (_) {
      return date.toLocaleString("ru-RU");
    }
  };

  Panel.prototype._formatRelative = function (value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const delta = Math.max(0, Math.round((Date.now() - date.getTime()) / 1000));
    if (delta < 60) return `${delta} с назад`;
    if (delta < 3600) return `${Math.floor(delta / 60)} мин назад`;
    if (delta < 86400) return `${Math.floor(delta / 3600)} ч назад`;
    return `${Math.floor(delta / 86400)} дн назад`;
  };

  Panel.prototype._format = function (device, key, fallback = "—") {
    const info = this._transportInfo(device);
    if (info && key === "local_observation") return info.local_observed_at ? this._formatDateTime(info.local_observed_at) : fallback;
    if (info?.source !== "cloud" && info && key === "data_timestamp") return fallback;
    if (info?.source === "local" && key === "last_successful_update") return this._formatDateTime(info.local_observed_at);
    if (info?.source === "none" && key === "last_successful_update") return fallback;
    const stateObj = this._state(device, key);
    if (
      stateObj &&
      stateObj.state !== "unavailable" &&
      stateObj.state !== "unknown" &&
      (key === "data_timestamp" || key === "last_successful_update")
    ) {
      return this._formatDateTime(stateObj.state);
    }
    return baseFormat.call(this, device, key, fallback);
  };

  Panel.prototype._eventLabel = function (raw) {
    const labels = {
      battery_mode_entered: "Перешёл на батарею",
      battery_mode_exited: "Вышел из режима АКБ",
      telemetry_lost: "Телеметрия потеряна",
      telemetry_restored: "Телеметрия восстановлена",
      extended_telemetry_lost: "Расширенная телеметрия потеряна",
      extended_telemetry_restored: "Расширенная телеметрия восстановлена",
      data_stale: "Данные устарели",
      data_fresh: "Данные снова свежие",
      fault_mode_entered: "Аварийный режим",
      fault_mode_cleared: "Аварийный режим снят",
    };
    return labels[raw] || raw;
  };

  // HA EventEntity.state is the timestamp of the last fired event.
  // last_changed is state-machine metadata and can change on restoration.
  Panel.prototype._eventTimestamp = function (value) {
    if (typeof value !== "string") return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.exec(value);
    if (!match) return null;
    const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
    const calendar = new Date(Date.UTC(year, month - 1, day));
    if (calendar.getUTCFullYear() !== year || calendar.getUTCMonth() !== month - 1 ||
        calendar.getUTCDate() !== day || hour > 23 || minute > 59 || second > 59) return null;
    const time = Date.parse(value);
    return Number.isFinite(time) && time <= Date.now() ? value : null;
  };

  Panel.prototype._eventRow = function (device, key, label) {
    const entityId = this._entityId(device, key);
    const stateObj = this._state(device, key);
    const raw = stateObj?.attributes?.event_type;
    const allowed = {
      battery_mode_events: ["battery_mode_entered", "battery_mode_exited"],
      cloud_telemetry_events: ["telemetry_lost", "telemetry_restored"],
      data_freshness_events: ["data_stale", "data_fresh"],
      fault_mode_events: ["fault_mode_entered", "fault_mode_cleared"],
      extended_telemetry_events: ["extended_telemetry_lost", "extended_telemetry_restored"],
    };
    let message = "Нет данных";
    let detail = "";
    if (stateObj?.state === "unknown" && raw == null) {
      message = "Не было событий";
    } else if (this._available(stateObj)) {
      if (!allowed[key]?.includes(raw)) {
        message = "Тип события не подтверждён";
      } else {
        message = this._eventLabel(raw);
        const timestamp = this._eventTimestamp(stateObj.state);
        detail = timestamp
          ? `${this._formatDateTime(timestamp)} · ${this._formatRelative(timestamp)}`
          : "Время события не подтверждено";
      }
    }
    return `<div class="event-row event-row-v2"${entityId ? ` data-entity="${esc(entityId)}"` : ""}>
      <span>${esc(label)}</span>
      <div class="event-copy">
        <strong>${esc(message)}</strong>
        ${detail ? `<small>${esc(detail)}</small>` : ""}
      </div>
    </div>`;
  };

  Panel.prototype._renderHistory = function () {
    return `
      <section class="history-grid">
        ${this._devices.map((device) => `
          <article class="history-card">
            <div class="card-head compact">
              <div><div class="eyebrow">История</div><h2>${esc(device.name)}</h2></div>
              <span class="history-state">${esc(this._modeLabel(device))}</span>
            </div>
            <div class="history-metrics">
              ${HISTORY_ITEMS_V020.map(([key, label, icon]) => {
                const entityId = this._entityId(device, key);
                if (!entityId) return "";
                return `<button class="history-link" data-entity="${esc(entityId)}">
                  <ha-icon icon="${icon}"></ha-icon>
                  <span>${esc(label)}</span>
                  <strong>${esc(this._format(device, key))}</strong>
                  <ha-icon icon="mdi:chart-line"></ha-icon>
                </button>`;
              }).join("")}
            </div>
            <div class="event-summary">
              <h3>Последние события</h3>
              ${this._eventRow(device, "battery_mode_events", "Режим АКБ")}
              ${this._eventRow(device, "cloud_telemetry_events", "Облако")}
              ${this._eventRow(device, "data_freshness_events", "Свежесть данных")}
              ${this._eventRow(device, "fault_mode_events", "Аварийный режим")}
            </div>
          </article>`).join("")}
      </section>
      <p class="hint">Показатели открывают штатную историю Home Assistant. Для фактических сущностей сохраняется long press → more-info.</p>`;
  };

  Panel.prototype._styles = function () {
    return `${baseStyles.call(this)}
      :host { color-scheme: light dark; }
      .diagnostic-row strong { font-variant-numeric: tabular-nums; }
      .history-state {
        color: var(--secondary-text-color);
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
      }
      .event-row-v2 { align-items: center; }
      .event-copy {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 3px;
        max-width: 64%;
        min-width: 0;
      }
      .event-copy strong {
        max-width: 100%;
        text-align: right;
        overflow-wrap: anywhere;
      }
      .event-copy small {
        color: var(--secondary-text-color);
        font-size: 10px;
        font-weight: 500;
        white-space: normal;
        text-align: right;
        overflow-wrap: anywhere;
      }
      @media (max-width: 430px) {
        .diagnostic-row { gap: 8px; }
        .diagnostic-row span { max-width: 54%; }
        .diagnostic-row strong { max-width: 46%; }
      }
    `;
  };

  Panel.prototype._render = function () {
    baseRender.call(this);
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = "UPS · UI v0.2.0";
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v020.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v021.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");

if (Panel && !Panel.prototype.__starkUiV021) {
  Panel.prototype.__starkUiV021 = true;

  const baseRender = Panel.prototype._render;
  const baseStyles = Panel.prototype._styles;

  Panel.prototype._navigateBack = function () {
    const fallback = "/dashboard-infrastructure/overview";
    window.history.pushState(window.history.state, "", fallback);
    window.dispatchEvent(
      new CustomEvent("location-changed", {
        bubbles: true,
        composed: true,
        detail: { replace: true },
      })
    );
  };

  Panel.prototype._styles = function () {
    return `${baseStyles.call(this)}
      .header-main {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .back {
        width: 44px;
        min-width: 44px;
        height: 44px;
        border: 0;
        border-radius: 14px;
        background: var(--card-background-color);
        color: var(--primary-text-color);
        display: grid;
        place-items: center;
        box-shadow: var(--ha-card-box-shadow, 0 1px 3px rgba(0,0,0,.15));
      }
      .back ha-icon { --mdc-icon-size: 25px; }
      @media (max-width: 430px) {
        .header-main { gap: 7px; }
        .back { width: 42px; min-width: 42px; height: 42px; border-radius: 13px; }
        .app-header .title-icon { width: 42px; height: 42px; border-radius: 14px; }
        .app-header .title-wrap { gap: 9px; }
        .app-header h1 { font-size: 24px; }
      }
    `;
  };

  Panel.prototype._render = function () {
    baseRender.call(this);

    const root = this.shadowRoot;
    const header = root?.querySelector(".app-header");
    const titleWrap = header?.querySelector(".title-wrap");
    if (!header || !titleWrap) return;

    const subtitle = titleWrap.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = "UPS · UI v0.2.1";

    if (header.querySelector(".header-main")) return;

    const group = document.createElement("div");
    group.className = "header-main";
    header.insertBefore(group, titleWrap);

    const button = document.createElement("button");
    button.className = "back";
    button.type = "button";
    button.setAttribute("aria-label", "Назад");
    button.setAttribute("title", "Назад");
    button.innerHTML = '<ha-icon icon="mdi:arrow-left"></ha-icon>';
    button.addEventListener("click", () => this._navigateBack());

    group.append(button, titleWrap);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v021.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v030.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.3.0";
const PARENT_ROUTE = "/dashboard-infrastructure/overview";

const NAV_ITEMS = {
  overview: ["mdi:view-dashboard-outline", "Обзор"],
  diagnostics: ["mdi:stethoscope", "Диагностика"],
  history: ["mdi:chart-line", "История"],
};

if (Panel && !Panel.prototype.__starkUiV030) {
  Panel.prototype.__starkUiV030 = true;

  const baseRender = Panel.prototype._render;
  const baseStyles = Panel.prototype._styles;

  Panel.prototype._navigateTo = function (path) {
    const from = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    window.history.pushState({ from }, "", path);
    window.dispatchEvent(
      new CustomEvent("location-changed", {
        bubbles: true,
        composed: true,
        detail: { replace: false },
      })
    );
  };

  // NikaS application contract: Back is an explicit parent navigation action,
  // never browser-history traversal.
  Panel.prototype._navigateBack = function () {
    this._navigateTo(PARENT_ROUTE);
  };

  Panel.prototype._styles = function () {
    return `${baseStyles.call(this)}
      .app {
        padding-bottom: calc(96px + env(safe-area-inset-bottom));
      }
      .tabs.bottom-nav {
        position: fixed;
        left: 50%;
        right: auto;
        bottom: 0;
        z-index: 50;
        width: min(100%, 620px);
        transform: translateX(-50%);
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 4px;
        margin: 0;
        padding: 7px max(8px, env(safe-area-inset-right)) calc(7px + env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left));
        border-radius: 18px 18px 0 0;
        border: 1px solid color-mix(in srgb, var(--divider-color) 70%, transparent);
        border-bottom: 0;
        background: color-mix(in srgb, var(--card-background-color) 94%, transparent);
        box-shadow: 0 -6px 24px rgba(0,0,0,.08);
        backdrop-filter: blur(20px) saturate(145%);
        -webkit-backdrop-filter: blur(20px) saturate(145%);
      }
      .bottom-nav .tab {
        min-width: 0;
        height: auto;
        min-height: 58px;
        border-radius: 14px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 6px 4px;
        font-size: 10px;
        line-height: 1.05;
      }
      .bottom-nav .tab ha-icon { --mdc-icon-size: 22px; }
      .bottom-nav .tab.active {
        color: var(--primary-color);
        background: color-mix(in srgb, var(--primary-color) 10%, var(--card-background-color));
        box-shadow: none;
      }
      .bottom-nav .tab:active { transform: scale(.97); }
      @media (min-width: 760px) {
        .tabs.bottom-nav { width: min(620px, calc(100% - 32px)); }
      }
      @media (max-width: 430px) {
        .app-header { margin-bottom: 12px; }
        .bottom-nav .tab { min-height: 56px; }
      }
    `;
  };

  Panel.prototype._render = function () {
    baseRender.call(this);

    const root = this.shadowRoot;
    const main = root?.querySelector("main.app");
    const nav = root?.querySelector(".tabs");
    if (!root || !main || !nav) return;

    const subtitle = root.querySelector(".app-header .subtitle");
    if (subtitle) subtitle.textContent = `UPS · UI v${UI_VERSION}`;

    nav.classList.add("bottom-nav");
    nav.setAttribute("aria-label", "Разделы Stark SolarPower");

    nav.querySelectorAll("button[data-view]").forEach((button) => {
      const item = NAV_ITEMS[button.dataset.view];
      if (!item) return;
      const [icon, label] = item;
      button.innerHTML = `<ha-icon icon="${icon}"></ha-icon><span>${label}</span>`;
      button.setAttribute("aria-label", label);
      if (button.classList.contains("active")) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });

    // Moving the already-bound navigation keeps its click handlers and places
    // the primary section switcher in the thumb zone, below all page content.
    main.append(nav);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v030.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v031.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.3.1";

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (Panel && !Panel.prototype.__starkUiV031) {
  Panel.prototype.__starkUiV031 = true;

  const baseRender = Panel.prototype._render;

  Panel.prototype._selectedUpsId = function () {
    return this._diagnosticDeviceId || this._devices?.[0]?.id || null;
  };

  Panel.prototype._prioritizeSelectedUps = function () {
    const selectedId = this._selectedUpsId();
    if (!selectedId || !Array.isArray(this._devices) || this._devices.length < 2) return;
    const index = this._devices.findIndex((device) => device.id === selectedId);
    if (index <= 0) return;
    const selected = this._devices[index];
    this._devices = [selected, ...this._devices.filter((device) => device.id !== selectedId)];
  };

  Panel.prototype._installDeviceContext = function () {
    const root = this.shadowRoot;
    const header = root?.querySelector(".app-header");
    if (!root || !header || !this._devices?.length) return;

    // Diagnostics had its own local switcher in the first UI revisions.
    // The NikaS app shell now owns one device-context selector shared by all views.
    root.querySelectorAll(".device-switcher").forEach((node) => node.remove());
    root.querySelector(".global-device-context")?.remove();

    if (!root.querySelector("style[data-stark-device-context]")) {
      const style = document.createElement("style");
      style.dataset.starkDeviceContext = "true";
      style.textContent = `
        .global-device-context {
          display: grid;
          grid-template-columns: repeat(var(--ups-count), minmax(0, 1fr));
          gap: 8px;
          margin: 0 2px 12px;
        }
        .global-device-context button {
          min-width: 0;
          min-height: 48px;
          border: 1px solid var(--divider-color);
          border-radius: 15px;
          padding: 7px 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          background: var(--card-background-color);
          color: var(--primary-text-color);
          font: inherit;
          font-size: 12px;
          font-weight: 650;
          line-height: 1.15;
          text-align: center;
          -webkit-tap-highlight-color: transparent;
        }
        .global-device-context button.active {
          border-color: var(--primary-color);
          color: var(--primary-color);
          background: color-mix(in srgb, var(--primary-color) 7%, var(--card-background-color));
          font-weight: 750;
        }
        .global-device-context button:active { transform: scale(.98); }
        .device-health-dot {
          width: 8px;
          height: 8px;
          flex: 0 0 8px;
          border-radius: 50%;
          background: var(--secondary-text-color);
        }
        .device-health-dot.good { background: var(--success-color, #2e7d32); }
        .device-health-dot.warn { background: var(--warning-color, #ed6c02); }
        .device-health-dot.bad { background: var(--error-color, #d32f2f); }
        .global-device-context .device-name {
          min-width: 0;
          overflow-wrap: anywhere;
        }
        @media (max-width: 380px) {
          .global-device-context { gap: 6px; margin-left: 0; margin-right: 0; }
          .global-device-context button { padding: 6px; font-size: 11px; }
        }
      `;
      root.append(style);
    }

    const selectedId = this._selectedUpsId();
    const selector = document.createElement("div");
    selector.className = "global-device-context";
    selector.setAttribute("aria-label", "Выбор UPS");
    selector.style.setProperty("--ups-count", String(Math.max(1, this._devices.length)));
    selector.innerHTML = this._devices
      .map((device) => {
        const tone = this._status?.(device)?.tone || "bad";
        const active = device.id === selectedId;
        return `<button type="button" data-ups-device="${esc(device.id)}" class="${active ? "active" : ""}" aria-pressed="${active ? "true" : "false"}">
          <span class="device-health-dot ${esc(tone)}" aria-hidden="true"></span>
          <span class="device-name">${esc(device.name)}</span>
        </button>`;
      })
      .join("");

    header.insertAdjacentElement("afterend", selector);

    selector.querySelectorAll("button[data-ups-device]").forEach((button) => {
      button.addEventListener("click", () => {
        const deviceId = button.dataset.upsDevice;
        if (!deviceId || deviceId === this._selectedUpsId()) return;
        this._diagnosticDeviceId = deviceId;
        this._prioritizeSelectedUps();
        this._queueRender();
      });
    });
  };

  Panel.prototype._render = function () {
    this._prioritizeSelectedUps();
    baseRender.call(this);

    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS · UI v${UI_VERSION}`;

    this._installDeviceContext();
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v031.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v032.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.3.2";

if (Panel && !Panel.prototype.__starkUiV032) {
  Panel.prototype.__starkUiV032 = true;

  // Device order is a stable UI contract: UPS Internet stays first, UPS Boiler second.
  // Selection changes only active state and content context; it never reorders controls.
  Panel.prototype._prioritizeSelectedUps = function () {};

  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS · UI v${UI_VERSION}`;

    // UI Standard v1.2: no decorative brand/device icon in the Header and
    // title is geometrically centered against symmetric Back/Refresh zones.
    root.querySelector(".title-icon")?.remove();

    if (!root.querySelector("style[data-stark-ui-v032]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV032 = "true";
      style.textContent = `
        .app-header {
          display: grid !important;
          grid-template-columns: 52px minmax(0, 1fr) 52px !important;
          align-items: center !important;
          gap: 0 !important;
        }
        .header-main { display: contents !important; }
        .back {
          grid-column: 1 !important;
          justify-self: start !important;
          width: 44px !important;
          min-width: 44px !important;
          height: 44px !important;
        }
        .title-wrap {
          grid-column: 2 !important;
          min-width: 0 !important;
          display: block !important;
          text-align: center !important;
        }
        .title-wrap > div { min-width: 0 !important; }
        .app-header h1 {
          margin: 0 !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
          white-space: nowrap !important;
          text-align: center !important;
        }
        .subtitle { text-align: center !important; }
        .refresh {
          grid-column: 3 !important;
          justify-self: end !important;
          width: 44px !important;
          min-width: 44px !important;
        }

        .global-device-context {
          grid-template-columns: repeat(var(--ups-count), minmax(0, 1fr)) !important;
        }
        .global-device-context button {
          min-height: 48px !important;
        }

        @media (max-width: 430px) {
          .app-header {
            grid-template-columns: 48px minmax(0, 1fr) 48px !important;
          }
          .app-header h1 { font-size: 23px !important; }
        }
      `;
      root.append(style);
    }

    // Multi-device content follows Diagnostics: one selected physical UPS only.
    // The selector stays in its fixed order above; only the active content changes.
    const selectedId = this._selectedUpsId?.();
    const selectedIndex = Array.isArray(this._devices)
      ? this._devices.findIndex((device) => device.id === selectedId)
      : -1;

    if (selectedIndex >= 0) {
      if (this._view === "overview") {
        root.querySelectorAll(".overview-grid > .ups-card").forEach((card, index) => {
          if (index !== selectedIndex) card.remove();
        });
      }
      if (this._view === "history") {
        root.querySelectorAll(".history-grid > .history-card").forEach((card, index) => {
          if (index !== selectedIndex) card.remove();
        });
      }
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v032.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v033.js
(() => {
const PanelV033 = customElements.get("stark-solarpower-panel");
const UI_VERSION_V033 = "0.3.3";

if (PanelV033 && !PanelV033.prototype.__starkUiV033) {
  PanelV033.prototype.__starkUiV033 = true;
  const previousRenderV033 = PanelV033.prototype._render;

  PanelV033.prototype._render = function () {
    previousRenderV033.call(this);
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS · UI v${UI_VERSION_V033}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v033.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v034.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.3.4";

if (Panel && !Panel.prototype.__starkUiV034) {
  Panel.prototype.__starkUiV034 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS · UI v${UI_VERSION}`;

    if (root.querySelector("style[data-stark-ui-v034]")) return;

    const style = document.createElement("style");
    style.dataset.starkUiV034 = "true";
    style.textContent = `
      /* Mobile-first typography pass for iPhone Pro Max. Layout is unchanged. */
      .subtitle {
        font-size: 14px !important;
        line-height: 1.25 !important;
      }
      .global-device-context button {
        font-size: 16px !important;
        line-height: 1.2 !important;
        font-weight: 650 !important;
      }
      .global-device-context button.active {
        font-weight: 750 !important;
      }
      .device-health-dot {
        width: 9px !important;
        height: 9px !important;
        flex-basis: 9px !important;
      }
      .eyebrow {
        font-size: 13px !important;
        line-height: 1.25 !important;
      }
      .status {
        font-size: 15px !important;
        line-height: 1.2 !important;
      }
      .flow-node span,
      .flow-ups span {
        font-size: 14px !important;
        line-height: 1.2 !important;
      }
      .flow-node strong,
      .flow-ups strong {
        font-size: 17px !important;
        line-height: 1.2 !important;
      }
      .bar-title {
        font-size: 15px !important;
        line-height: 1.25 !important;
      }
      .trust {
        font-size: 15px !important;
        line-height: 1.35 !important;
      }
      .metric-label {
        font-size: 14px !important;
        line-height: 1.2 !important;
      }
      .metric strong {
        font-size: 16px !important;
        line-height: 1.25 !important;
      }
      .source-summary span,
      .source-summary strong {
        font-size: 15px !important;
        line-height: 1.3 !important;
      }
      .diagnostic-group h3,
      .event-summary h3 {
        font-size: 18px !important;
        line-height: 1.25 !important;
      }
      .diagnostic-row span,
      .diagnostic-row strong {
        font-size: 16px !important;
        line-height: 1.35 !important;
      }
      .history-state {
        font-size: 15px !important;
      }
      .history-link span {
        font-size: 15px !important;
        line-height: 1.25 !important;
      }
      .history-link strong {
        font-size: 16px !important;
        line-height: 1.25 !important;
      }
      .event-row > span {
        font-size: 15px !important;
        line-height: 1.25 !important;
      }
      .event-copy strong {
        font-size: 16px !important;
        line-height: 1.3 !important;
      }
      .event-copy small {
        font-size: 14px !important;
        line-height: 1.2 !important;
      }
      .hint {
        font-size: 14px !important;
        line-height: 1.5 !important;
      }
      .bottom-nav .tab {
        font-size: 14px !important;
        line-height: 1.1 !important;
        font-weight: 650 !important;
      }
      .bottom-nav .tab ha-icon {
        --mdc-icon-size: 24px !important;
      }

      @media (max-width: 430px) {
        .global-device-context button {
          min-height: 52px !important;
          padding: 8px 10px !important;
        }
        .power-flow {
          margin-bottom: 18px !important;
        }
        .flow-node,
        .flow-ups {
          min-height: 96px !important;
        }
        .metric {
          min-height: 60px !important;
        }
        .diagnostic-row {
          min-height: 48px !important;
        }
        .history-link {
          min-height: 58px !important;
        }
        .event-row {
          min-height: 50px !important;
        }
      }
    `;
    root.append(style);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v034.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v035.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.3.5";

if (Panel && !Panel.prototype.__starkUiV035) {
  Panel.prototype.__starkUiV035 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS · UI v${UI_VERSION}`;

    // NikaS Integration Panel Template v1.0: Header Back is icon-only.
    root.querySelectorAll(".back span").forEach((node) => node.remove());
    const back = root.querySelector(".back");
    if (back) {
      back.setAttribute("aria-label", "Назад");
      back.setAttribute("title", "Назад");
    }

    if (root.querySelector("style[data-stark-ui-v035]")) return;

    const style = document.createElement("style");
    style.dataset.starkUiV035 = "true";
    style.textContent = `
      /* NikaS Integration Panel Template v1.0 shell alignment. */
      :host {
        width: 100%;
        max-width: 100%;
        overflow-x: hidden !important;
      }
      .app {
        width: 100% !important;
        max-width: 1240px !important;
        margin: 0 auto !important;
        padding: 8px max(12px, env(safe-area-inset-right)) calc(98px + env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)) !important;
        overflow-x: hidden !important;
      }

      /* Header: 52 / 1fr / 52, centered title, icon-only Back, one Refresh action. */
      .app-header {
        display: grid !important;
        grid-template-columns: 52px minmax(0, 1fr) 52px !important;
        align-items: center !important;
        min-height: 62px !important;
        gap: 0 !important;
        margin: 0 0 12px !important;
        padding: max(5px, env(safe-area-inset-top)) 0 5px !important;
      }
      .header-main { display: contents !important; }
      .back,
      .refresh {
        width: 44px !important;
        min-width: 44px !important;
        height: 44px !important;
        min-height: 44px !important;
        border: 0 !important;
        border-radius: 14px !important;
        background: transparent !important;
        box-shadow: none !important;
        display: grid !important;
        place-items: center !important;
        padding: 0 !important;
      }
      .back {
        grid-column: 1 !important;
        justify-self: start !important;
        color: var(--primary-text-color) !important;
      }
      .refresh {
        grid-column: 3 !important;
        justify-self: end !important;
        color: var(--primary-color) !important;
      }
      .back ha-icon,
      .refresh ha-icon { --mdc-icon-size: 25px !important; }
      .title-wrap {
        grid-column: 2 !important;
        min-width: 0 !important;
        display: block !important;
        text-align: center !important;
      }
      .title-wrap > div { min-width: 0 !important; }
      .app-header h1 {
        margin: 0 !important;
        font-size: 18px !important;
        line-height: 1.12 !important;
        font-weight: 760 !important;
        letter-spacing: 0 !important;
        text-align: center !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
      .subtitle {
        margin-top: 3px !important;
        font-size: 14px !important;
        line-height: 1.2 !important;
        text-align: center !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }

      /* Device context remains stable and must fit one iPhone row. */
      .global-device-context {
        width: 100% !important;
        min-width: 0 !important;
        grid-template-columns: repeat(var(--ups-count), minmax(0, 1fr)) !important;
        gap: 10px !important;
        margin: 0 0 12px !important;
      }
      .global-device-context button {
        min-width: 0 !important;
        min-height: 52px !important;
        border-radius: 20px !important;
        padding: 8px 10px !important;
        font-size: 16px !important;
        line-height: 1.2 !important;
      }
      .global-device-context .device-name {
        min-width: 0 !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }

      /* Prevent long mobile values/statuses from widening the viewport. */
      .overview-grid,
      .history-grid,
      .ups-card,
      .diagnostic-card,
      .history-card,
      .card-head,
      .quick-grid,
      .source-summary,
      .diagnostic-row,
      .history-link,
      .event-row {
        min-width: 0 !important;
        max-width: 100% !important;
      }
      .overview-grid,
      .history-grid {
        grid-template-columns: minmax(0, 1fr) !important;
      }
      .card-head > div:first-child { min-width: 0 !important; }
      .card-head h2 {
        max-width: 100% !important;
        overflow-wrap: anywhere !important;
      }
      .status {
        flex: 0 1 auto !important;
        min-width: 0 !important;
        max-width: 48% !important;
        white-space: normal !important;
        text-align: right !important;
        justify-content: flex-end !important;
      }
      .status span { overflow-wrap: anywhere !important; }
      .power-flow { min-width: 0 !important; }
      .flow-node strong,
      .flow-ups strong {
        font-size: clamp(15px, 4vw, 17px) !important;
        white-space: normal !important;
        overflow-wrap: anywhere !important;
        text-overflow: clip !important;
      }
      .metric-copy,
      .metric strong,
      .source-summary span,
      .source-summary strong,
      .diagnostic-row span,
      .diagnostic-row strong,
      .history-link span,
      .history-link strong,
      .event-row span,
      .event-copy,
      .event-copy strong {
        min-width: 0 !important;
      }
      .diagnostic-row strong,
      .event-copy strong,
      .history-link strong {
        overflow-wrap: anywhere !important;
      }
      .history-link {
        grid-template-columns: 28px minmax(0, 1fr) minmax(0, auto) 22px !important;
      }

      /* Bottom navigation: full-width, fixed, edge-attached, never a floating pill. */
      .tabs.bottom-nav {
        position: fixed !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        transform: none !important;
        width: 100% !important;
        max-width: none !important;
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
        gap: 2px !important;
        margin: 0 !important;
        padding: 6px max(6px, env(safe-area-inset-right)) calc(6px + env(safe-area-inset-bottom)) max(6px, env(safe-area-inset-left)) !important;
        border: 0 !important;
        border-top: 1px solid var(--divider-color) !important;
        border-radius: 0 !important;
        background: var(--card-background-color) !important;
        box-shadow: 0 -3px 14px color-mix(in srgb, #000 7%, transparent) !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        z-index: 50 !important;
      }
      .bottom-nav .tab {
        min-width: 0 !important;
        min-height: 58px !important;
        height: auto !important;
        border-radius: 14px !important;
        padding: 4px 2px !important;
        gap: 2px !important;
        font-size: 14px !important;
        line-height: 1.1 !important;
        font-weight: 700 !important;
        overflow: hidden !important;
      }
      .bottom-nav .tab span {
        display: block !important;
        max-width: 100% !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        white-space: nowrap !important;
      }
      .bottom-nav .tab ha-icon { --mdc-icon-size: 24px !important; }
      .bottom-nav .tab.active {
        color: var(--primary-color) !important;
        background: color-mix(in srgb, var(--primary-color) 11%, transparent) !important;
        box-shadow: none !important;
      }

      @media (max-width: 430px) {
        .app-header {
          grid-template-columns: 52px minmax(0, 1fr) 52px !important;
        }
        .ups-card,
        .diagnostic-card,
        .history-card {
          width: 100% !important;
          padding: 16px !important;
        }
        .quick-grid,
        .bars { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
        .power-flow {
          grid-template-columns: minmax(74px, 1fr) 24px minmax(82px, 1fr) 24px minmax(74px, 1fr) !important;
          gap: 2px !important;
        }
        .flow-line ha-icon { --mdc-icon-size: 17px !important; }
      }

      @media (max-width: 390px) {
        .app {
          padding-left: max(10px, env(safe-area-inset-left)) !important;
          padding-right: max(10px, env(safe-area-inset-right)) !important;
        }
        .app-header {
          grid-template-columns: 48px minmax(0, 1fr) 48px !important;
        }
        .global-device-context { gap: 8px !important; }
        .global-device-context button {
          min-height: 50px !important;
          padding: 7px 8px !important;
          font-size: 15px !important;
        }
        .power-flow {
          grid-template-columns: minmax(68px, 1fr) 20px minmax(76px, 1fr) 20px minmax(68px, 1fr) !important;
        }
        .bottom-nav .tab { min-height: 56px !important; }
      }

      @media (min-width: 760px) {
        .app { padding-left: 20px !important; padding-right: 20px !important; }
        .tabs.bottom-nav { width: 100% !important; max-width: none !important; }
        .overview-grid,
        .history-grid,
        .diagnostic-card {
          width: min(100%, 820px) !important;
          margin-left: auto !important;
          margin-right: auto !important;
        }
      }
    `;
    root.append(style);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v035.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v040.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.4.0";

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (Panel && !Panel.prototype.__starkUiV040) {
  Panel.prototype.__starkUiV040 = true;

  Panel.prototype._overviewHeadline = function (device) {
    const status = this._status(device);
    const mode = this._mode(device);
    const cloud = this._isOn(device, "cloud_connected");
    const stale = this._freshnessFlag(device);

    if (cloud === false) {
      return { title: "Нет телеметрии", detail: "SolarPower недоступен", tone: "bad" };
    }
    if (cloud === null) {
      return { title: "Состояние неизвестно", detail: "Нет достоверного состояния облачного канала", tone: "unknown" };
    }
    if (stale === true) {
      return { title: "Данные устарели", detail: "Последний достоверный snapshot старше 6 минут", tone: "warn" };
    }
    if (stale === null) {
      return { title: "Свежесть неизвестна", detail: "Возраст фактических данных определить нельзя", tone: "unknown" };
    }
    if (mode === "battery_mode") {
      return { title: "От батареи", detail: "Нагрузка питается от АКБ", tone: "warn" };
    }
    if (mode === "fault_mode") {
      return { title: "Аварийный режим", detail: "UPS сообщает подтверждённый Fault Mode", tone: "bad" };
    }
    if (mode === "line_mode" && status.tone === "good") {
      return { title: "От сети · Нормально", detail: "UPS питает нагрузку", tone: "good" };
    }
    return {
      title: status.label,
      detail: `Текущий режим: ${this._modeLabel(device)}`,
      tone: status.tone === "good" ? "good" : status.tone === "warn" ? "warn" : "unknown",
    };
  };

  Panel.prototype._overviewOnlineBadge = function (device) {
    const cloud = this._isOn(device, "cloud_connected");
    const stale = this._freshnessFlag(device);
    const age = this._format(device, "data_age", "Неизвестно");

    if (cloud === false) return { label: "Нет облака", detail: "Нет свежих данных", tone: "bad", icon: "mdi:cloud-off-outline" };
    if (cloud === null) return { label: "Неизвестно", detail: "Источник не подтверждён", tone: "unknown", icon: "mdi:cloud-question-outline" };
    if (stale === true) return { label: "Устарело", detail: `Возраст ${age}`, tone: "warn", icon: "mdi:clock-alert-outline" };
    if (stale === null) return { label: "Неизвестно", detail: "Свежесть не подтверждена", tone: "unknown", icon: "mdi:clock-outline" };
    return { label: "Онлайн", detail: `Данные ${age} назад`, tone: "good", icon: "mdi:cloud-check-outline" };
  };

  Panel.prototype._overviewStateTile = function (device, kind) {
    const cloud = this._isOn(device, "cloud_connected");
    const stale = this._freshnessFlag(device);
    const mode = this._mode(device);
    const battery = this._numeric(device, "battery_capacity");
    const inputVoltage = this._numeric(device, "input_voltage");
    const age = this._format(device, "data_age", "Неизвестно");

    if (kind === "grid") {
      const available = inputVoltage !== null;
      const tone = available ? "good" : mode === "battery_mode" ? "warn" : "unknown";
      const primary = available ? "Есть питание" : mode === "battery_mode" ? "Нет входа" : "Неизвестно";
      const secondary = available ? this._format(device, "input_voltage") : mode === "battery_mode" ? "Работа от АКБ" : "Нет данных";
      return { icon: "mdi:transmission-tower", title: "Сеть", primary, secondary, tone, entity: this._entityId(device, "input_voltage") };
    }
    if (kind === "battery") {
      const tone = battery === null ? "unknown" : battery <= 20 ? "bad" : battery <= 40 ? "warn" : "good";
      const primary = battery === null ? "Нет данных" : `${Math.round(battery)} %`;
      const secondary = mode === "battery_mode" ? "Питает нагрузку" : battery === null ? "Состояние неизвестно" : "Заряжен";
      return { icon: "mdi:battery", title: "АКБ", primary, secondary, tone, entity: this._entityId(device, "battery_capacity") };
    }
    if (kind === "cloud") {
      const tone = cloud === true ? "good" : cloud === false ? "bad" : "unknown";
      const primary = cloud === true ? "Онлайн" : cloud === false ? "Недоступно" : "Неизвестно";
      const secondary = cloud === true ? "SolarPower" : cloud === false ? "Нет связи" : "Нет данных";
      return { icon: "mdi:cloud", title: "Облако", primary, secondary, tone, entity: this._entityId(device, "cloud_connected") };
    }

    const tone = stale === false ? "good" : stale === true ? "warn" : "unknown";
    const primary = stale === false ? "Свежие" : stale === true ? "Устарели" : "Неизвестно";
    const secondary = stale === null ? "Нет возраста" : age;
    return { icon: "mdi:clock-outline", title: "Данные", primary, secondary, tone, entity: this._entityId(device, "data_age") };
  };

  Panel.prototype._renderOverviewStateTile = function (tile) {
    const entity = tile.entity ? ` data-entity="${esc(tile.entity)}"` : "";
    return `<div class="overview-state-tile ${esc(tile.tone)}"${entity}>
      <ha-icon icon="${esc(tile.icon)}"></ha-icon>
      <div class="overview-state-copy">
        <strong>${esc(tile.title)}</strong>
        <span>${esc(tile.primary)}</span>
        <small>${esc(tile.secondary)}</small>
      </div>
    </div>`;
  };

  Panel.prototype._renderOverviewHero = function (device) {
    const headline = this._overviewHeadline(device);
    const badge = this._overviewOnlineBadge(device);
    const mode = this._mode(device);
    const onBattery = mode === "battery_mode" || this._isOn(device, "on_battery") === true;
    const input = this._format(device, "input_voltage");
    const output = this._format(device, "output_voltage");
    const battery = this._numeric(device, "battery_capacity");
    const load = this._numeric(device, "output_load");

    const inputEntity = this._entityId(device, "input_voltage");
    const outputEntity = this._entityId(device, "output_voltage");
    const batteryEntity = this._entityId(device, "battery_capacity");
    const loadEntity = this._entityId(device, "output_load");
    const modeEntity = this._entityId(device, "mode");

    const flowClass = onBattery ? "battery-flow" : "line-flow";

    return `<article class="ups-hero-v040 card-v040 ${esc(headline.tone)}">
      <div class="hero-v040-head">
        <div class="hero-v040-copy">
          <div class="hero-v040-kicker">СОСТОЯНИЕ СИСТЕМЫ</div>
          <h2>${esc(headline.title)}</h2>
          <p>${esc(headline.detail)}</p>
        </div>
        <div class="hero-online-badge ${esc(badge.tone)}">
          <span><ha-icon icon="${esc(badge.icon)}"></ha-icon>${esc(badge.label)}</span>
          <small>${esc(badge.detail)}</small>
        </div>
      </div>

      <div class="ups-power-diagram ${flowClass}" aria-label="Схема питания UPS">
        <div class="diagram-node grid-node ${onBattery ? "inactive" : "active"}" ${inputEntity ? `data-entity="${esc(inputEntity)}"` : ""}>
          <ha-icon icon="mdi:transmission-tower"></ha-icon>
          <span>Сеть</span>
          <strong>${esc(input)}</strong>
        </div>
        <div class="diagram-link grid-link"><span></span><ha-icon icon="mdi:chevron-right"></ha-icon></div>
        <div class="diagram-node ups-node active" ${modeEntity ? `data-entity="${esc(modeEntity)}"` : ""}>
          <ha-icon icon="mdi:battery-charging"></ha-icon>
          <strong>UPS</strong>
          <span>${esc(this._modeLabel(device))}</span>
        </div>
        <div class="diagram-link output-link"><span></span><ha-icon icon="mdi:chevron-right"></ha-icon></div>
        <div class="diagram-node load-node active" ${outputEntity ? `data-entity="${esc(outputEntity)}"` : ""}>
          <ha-icon icon="mdi:power-plug"></ha-icon>
          <span>Нагрузка</span>
          <strong>${esc(output)}</strong>
        </div>
        <div class="battery-branch ${onBattery ? "active" : "ready"}">
          <div class="battery-link"><span></span>${onBattery ? '<ha-icon icon="mdi:chevron-up"></ha-icon>' : ""}</div>
          <div class="battery-node" ${batteryEntity ? `data-entity="${esc(batteryEntity)}"` : ""}>
            <ha-icon icon="mdi:battery"></ha-icon>
            <div><span>АКБ</span><strong>${battery === null ? "—" : `${Math.round(battery)} %`}</strong><small>${onBattery ? "Питает нагрузку" : "Заряжен"}</small></div>
          </div>
        </div>
      </div>

      <div class="hero-metrics-v040">
        <div class="hero-metric-v040" ${inputEntity ? `data-entity="${esc(inputEntity)}"` : ""}><ha-icon icon="mdi:flash"></ha-icon><div><span>Входное напряжение</span><strong>${esc(input)}</strong></div></div>
        <div class="hero-metric-v040" ${outputEntity ? `data-entity="${esc(outputEntity)}"` : ""}><ha-icon icon="mdi:power-plug"></ha-icon><div><span>Выходное напряжение</span><strong>${esc(output)}</strong></div></div>
        <div class="hero-metric-v040" ${batteryEntity ? `data-entity="${esc(batteryEntity)}"` : ""}><ha-icon icon="mdi:battery"></ha-icon><div><span>Заряд АКБ</span><strong>${battery === null ? "—" : `${Math.round(battery)} %`}</strong></div></div>
        <div class="hero-metric-v040" ${loadEntity ? `data-entity="${esc(loadEntity)}"` : ""}><ha-icon icon="mdi:gauge"></ha-icon><div><span>Нагрузка</span><strong>${load === null ? "—" : `${Math.round(load)} %`}</strong></div></div>
      </div>
    </article>`;
  };

  Panel.prototype._renderOverviewEvents = function (device) {
    return `<article class="overview-events-v040 card-v040">
      <div class="section-title-v040">ПОСЛЕДНИЕ СОБЫТИЯ</div>
      <div class="overview-events-list">
        ${this._eventRow(device, "battery_mode_events", "Режим АКБ")}
        ${this._eventRow(device, "cloud_telemetry_events", "Облако")}
        ${this._eventRow(device, "data_freshness_events", "Свежесть данных")}
        ${this._eventRow(device, "fault_mode_events", "Аварийный режим")}
      </div>
    </article>`;
  };

  Panel.prototype._renderOverview = function () {
    const selectedId = this._selectedUpsId?.();
    const device = this._devices.find((item) => item.id === selectedId) || this._devices[0];
    if (!device) return this._empty("UPS не найдены");

    const tiles = ["grid", "battery", "cloud", "freshness"].map((kind) => this._overviewStateTile(device, kind));

    return `<section class="overview-v040">
      ${this._renderOverviewHero(device)}
      <article class="overview-states-v040 card-v040">
        <div class="section-title-v040">СОСТОЯНИЯ</div>
        <div class="overview-state-grid-v040">${tiles.map((tile) => this._renderOverviewStateTile(tile)).join("")}</div>
      </article>
      ${this._renderOverviewEvents(device)}
    </section>
    <p class="hint hint-v040">Нажмите и удерживайте фактический показатель, чтобы открыть штатный more-info Home Assistant.</p>`;
  };

  const previousRender = Panel.prototype._render;
  Panel.prototype._render = function () {
    previousRender.call(this);
    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS · UI v${UI_VERSION}`;

    if (root.querySelector("style[data-stark-ui-v040]")) return;
    const style = document.createElement("style");
    style.dataset.starkUiV040 = "true";
    style.textContent = `
      .overview-v040 { width:min(100%,820px); margin:0 auto; display:grid; gap:14px; }
      .card-v040 { min-width:0; border:1px solid var(--divider-color); border-radius:22px; background:var(--card-background-color); box-shadow:var(--ha-card-box-shadow,none); }
      .ups-hero-v040 { padding:18px; overflow:hidden; }
      .hero-v040-head { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:14px; align-items:start; }
      .hero-v040-copy { min-width:0; }
      .hero-v040-kicker,.section-title-v040 { color:var(--secondary-text-color); font-size:14px; line-height:1.2; font-weight:750; letter-spacing:.055em; }
      .hero-v040-copy h2 { margin:8px 0 0; font-size:clamp(26px,7vw,34px); line-height:1.05; letter-spacing:-.02em; overflow-wrap:anywhere; }
      .hero-v040-copy p { margin:8px 0 0; color:var(--secondary-text-color); font-size:16px; line-height:1.35; }
      .hero-online-badge { min-width:118px; max-width:150px; text-align:right; }
      .hero-online-badge>span { min-height:44px; display:inline-flex; align-items:center; justify-content:center; gap:7px; border-radius:999px; padding:8px 13px; font-size:16px; font-weight:750; white-space:nowrap; }
      .hero-online-badge>span ha-icon { --mdc-icon-size:18px; }
      .hero-online-badge small { display:block; margin-top:6px; color:var(--secondary-text-color); font-size:14px; line-height:1.2; white-space:normal; }
      .hero-online-badge.good>span { color:var(--success-color,#2e7d32); background:color-mix(in srgb,var(--success-color,#2e7d32) 11%,transparent); }
      .hero-online-badge.warn>span { color:var(--warning-color,#ed6c02); background:color-mix(in srgb,var(--warning-color,#ed6c02) 12%,transparent); }
      .hero-online-badge.bad>span { color:var(--error-color,#d32f2f); background:color-mix(in srgb,var(--error-color,#d32f2f) 11%,transparent); }
      .hero-online-badge.unknown>span { color:var(--secondary-text-color); background:color-mix(in srgb,var(--secondary-text-color) 10%,transparent); }

      .ups-power-diagram { position:relative; margin:28px 0 22px; display:grid; grid-template-columns:minmax(88px,1fr) 38px minmax(96px,1fr) 38px minmax(88px,1fr); grid-template-rows:auto auto; align-items:center; gap:0 3px; }
      .diagram-node { min-width:0; min-height:112px; border-radius:20px; background:color-mix(in srgb,var(--primary-color) 7%,var(--card-background-color)); display:flex; flex-direction:column; justify-content:center; align-items:center; gap:5px; padding:10px 6px; text-align:center; }
      .diagram-node ha-icon { --mdc-icon-size:31px; color:var(--primary-color); }
      .diagram-node span { color:var(--secondary-text-color); font-size:15px; line-height:1.15; }
      .diagram-node strong { max-width:100%; font-size:18px; line-height:1.15; overflow-wrap:anywhere; }
      .diagram-link { min-width:0; display:flex; align-items:center; color:var(--primary-color); }
      .diagram-link span { height:3px; flex:1; border-radius:999px; background:currentColor; }
      .diagram-link ha-icon { --mdc-icon-size:21px; margin-left:-5px; }
      .battery-branch { grid-column:3; grid-row:2; justify-self:center; width:min(100%,150px); display:grid; justify-items:center; margin-top:0; }
      .battery-link { width:26px; height:38px; display:flex; flex-direction:column; align-items:center; justify-content:flex-start; color:var(--secondary-text-color); }
      .battery-link span { width:3px; height:100%; border-radius:999px; background:currentColor; opacity:.45; }
      .battery-link ha-icon { --mdc-icon-size:20px; margin-top:-9px; }
      .battery-node { width:100%; min-height:104px; display:flex; align-items:center; justify-content:center; gap:10px; border-radius:20px; padding:10px; background:color-mix(in srgb,var(--warning-color,#ed6c02) 9%,var(--card-background-color)); }
      .battery-node ha-icon { --mdc-icon-size:30px; color:var(--warning-color,#ed6c02); }
      .battery-node span,.battery-node strong,.battery-node small { display:block; }
      .battery-node span { color:var(--secondary-text-color); font-size:15px; }
      .battery-node strong { font-size:20px; line-height:1.1; }
      .battery-node small { margin-top:4px; color:var(--secondary-text-color); font-size:13px; }
      .battery-branch.active .battery-link { color:var(--warning-color,#ed6c02); }
      .battery-flow .grid-node { opacity:.58; }
      .battery-flow .grid-link { color:var(--secondary-text-color); opacity:.4; }
      .battery-flow .output-link { color:var(--warning-color,#ed6c02); }
      .battery-flow .ups-node ha-icon,.battery-flow .load-node ha-icon { color:var(--warning-color,#ed6c02); }

      .hero-metrics-v040 { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); border:1px solid var(--divider-color); border-radius:18px; overflow:hidden; }
      .hero-metric-v040 { min-width:0; min-height:76px; display:flex; align-items:center; gap:11px; padding:12px 14px; border-right:1px solid var(--divider-color); border-bottom:1px solid var(--divider-color); }
      .hero-metric-v040:nth-child(2n) { border-right:0; }
      .hero-metric-v040:nth-last-child(-n+2) { border-bottom:0; }
      .hero-metric-v040 ha-icon { --mdc-icon-size:25px; color:var(--primary-color); flex:0 0 auto; }
      .hero-metric-v040:nth-child(3) ha-icon,.hero-metric-v040:nth-child(4) ha-icon { color:var(--warning-color,#ed6c02); }
      .hero-metric-v040>div { min-width:0; }
      .hero-metric-v040 span,.hero-metric-v040 strong { display:block; }
      .hero-metric-v040 span { color:var(--secondary-text-color); font-size:15px; line-height:1.2; }
      .hero-metric-v040 strong { margin-top:3px; font-size:19px; line-height:1.15; overflow-wrap:anywhere; }

      .overview-states-v040,.overview-events-v040 { padding:18px; }
      .overview-state-grid-v040 { margin-top:14px; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
      .overview-state-tile { min-width:0; min-height:100px; display:flex; align-items:center; gap:12px; border:1px solid var(--divider-color); border-radius:18px; padding:13px; }
      .overview-state-tile ha-icon { --mdc-icon-size:29px; flex:0 0 auto; }
      .overview-state-tile.good ha-icon { color:var(--success-color,#2e7d32); }
      .overview-state-tile.warn ha-icon { color:var(--warning-color,#ed6c02); }
      .overview-state-tile.bad ha-icon { color:var(--error-color,#d32f2f); }
      .overview-state-tile.unknown ha-icon { color:var(--secondary-text-color); }
      .overview-state-copy { min-width:0; }
      .overview-state-copy strong,.overview-state-copy span,.overview-state-copy small { display:block; }
      .overview-state-copy strong { font-size:16px; }
      .overview-state-copy span { margin-top:4px; font-size:16px; font-weight:700; overflow-wrap:anywhere; }
      .overview-state-copy small { margin-top:3px; color:var(--secondary-text-color); font-size:14px; line-height:1.2; overflow-wrap:anywhere; }

      .overview-events-list { margin-top:10px; }
      .overview-events-v040 .event-row { min-height:58px !important; padding:10px 2px !important; }
      .overview-events-v040 .event-row>span { font-size:15px !important; }
      .overview-events-v040 .event-copy strong { font-size:16px !important; }
      .overview-events-v040 .event-copy small { font-size:14px !important; }
      .hint-v040 { width:min(100%,820px); margin:0 auto; padding-bottom:4px; }

      @media (max-width:430px) {
        .ups-hero-v040,.overview-states-v040,.overview-events-v040 { padding:16px; }
        .hero-v040-head { grid-template-columns:minmax(0,1fr) 124px; gap:10px; }
        .hero-online-badge { min-width:0; max-width:124px; }
        .hero-online-badge>span { min-height:42px; padding:7px 10px; font-size:15px; }
        .hero-online-badge small { font-size:13px; }
        .ups-power-diagram { grid-template-columns:minmax(82px,1fr) 24px minmax(92px,1fr) 24px minmax(82px,1fr); margin-top:24px; }
        .diagram-node { min-height:108px; padding:9px 5px; }
        .diagram-node span { font-size:14px; }
        .diagram-node strong { font-size:17px; }
        .diagram-link ha-icon { --mdc-icon-size:18px; }
        .battery-branch { width:min(100%,136px); }
        .battery-node { min-height:98px; padding:9px; }
      }
      @media (max-width:390px) {
        .hero-v040-head { grid-template-columns:minmax(0,1fr) 112px; }
        .hero-v040-copy h2 { font-size:25px; }
        .hero-v040-copy p { font-size:15px; }
        .hero-online-badge>span { font-size:14px; padding-left:8px; padding-right:8px; }
        .ups-power-diagram { grid-template-columns:minmax(70px,1fr) 18px minmax(82px,1fr) 18px minmax(70px,1fr); }
        .diagram-node { min-height:102px; border-radius:17px; }
        .diagram-node ha-icon { --mdc-icon-size:27px; }
        .diagram-node strong { font-size:16px; }
        .battery-branch { width:min(100%,126px); }
        .hero-metric-v040 { padding:11px 10px; gap:8px; }
        .hero-metric-v040 span { font-size:14px; }
        .hero-metric-v040 strong { font-size:18px; }
        .overview-state-tile { padding:11px; gap:9px; }
        .overview-state-tile ha-icon { --mdc-icon-size:25px; }
      }
      @media (min-width:760px) {
        .hero-v040-copy h2 { font-size:34px; }
        .overview-state-grid-v040 { grid-template-columns:repeat(4,minmax(0,1fr)); }
      }
    `;
    root.append(style);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v040.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v040-semantics.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");

if (Panel && !Panel.prototype.__starkUiV040Semantics) {
  Panel.prototype.__starkUiV040Semantics = true;

  const previousStateTile = Panel.prototype._overviewStateTile;

  Panel.prototype._overviewStateTile = function (device, kind) {
    if (kind === "grid") {
      const mode = this._mode(device);
      const inputVoltage = this._numeric(device, "input_voltage");
      if (mode === "battery_mode") {
        return {
          icon: "mdi:transmission-tower-off",
          title: "Сеть",
          primary: "Нет входа",
          secondary: this._format(device, "input_voltage", "0 V"),
          tone: "warn",
          entity: this._entityId(device, "input_voltage"),
        };
      }
      if (inputVoltage !== null && inputVoltage > 0) {
        return {
          icon: "mdi:transmission-tower",
          title: "Сеть",
          primary: "Есть питание",
          secondary: this._format(device, "input_voltage"),
          tone: "good",
          entity: this._entityId(device, "input_voltage"),
        };
      }
      return {
        icon: "mdi:transmission-tower",
        title: "Сеть",
        primary: "Неизвестно",
        secondary: "Нет достоверных данных",
        tone: "unknown",
        entity: this._entityId(device, "input_voltage"),
      };
    }

    if (kind === "battery") {
      const tile = previousStateTile.call(this, device, kind);
      const battery = this._numeric(device, "battery_capacity");
      const mode = this._mode(device);
      if (mode !== "battery_mode" && battery !== null) {
        tile.secondary = battery >= 95 ? "Заряжен" : "Доступен";
      }
      return tile;
    }

    return previousStateTile.call(this, device, kind);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v040-semantics.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v041.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.4.1";
const PARENT_ROUTE = "/dashboard-infrastructure/overview";

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (Panel && !Panel.prototype.__starkUiV041) {
  Panel.prototype.__starkUiV041 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._menuOpen = false;

  Panel.prototype._menuNavigateParent = function () {
    if (typeof this._navigateTo === "function") {
      this._navigateTo(PARENT_ROUTE);
      return;
    }
    history.pushState(null, "", PARENT_ROUTE);
    window.dispatchEvent(new Event("location-changed"));
  };

  Panel.prototype._menuMarkupV041 = function () {
    const selectedId = this._selectedUpsId?.() || this._devices?.[0]?.id || null;
    const devices = Array.isArray(this._devices) ? this._devices : [];

    return `
      <div class="menu-backdrop-v041 ${this._menuOpen ? "open" : ""}" data-menu-close aria-hidden="${this._menuOpen ? "false" : "true"}"></div>
      <aside class="menu-drawer-v041 ${this._menuOpen ? "open" : ""}" aria-hidden="${this._menuOpen ? "false" : "true"}" aria-label="Меню Stark SolarPower">
        <div class="menu-head-v041">
          <strong>Меню</strong>
          <button type="button" class="menu-close-v041" data-menu-close aria-label="Закрыть меню"><ha-icon icon="mdi:close"></ha-icon></button>
        </div>

        <button type="button" class="menu-row-v041 parent" data-menu-parent>
          <ha-icon icon="mdi:home-outline"></ha-icon>
          <span>Инфраструктура</span>
          <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
        </button>

        <div class="menu-divider-v041"></div>
        <div class="menu-section-label-v041">ИБП</div>

        ${devices.map((device) => {
          const active = device.id === selectedId;
          const tone = this._status?.(device)?.tone || "bad";
          return `<button type="button" class="menu-row-v041 device ${active ? "active" : ""}" data-menu-device="${esc(device.id)}">
            <ha-icon icon="mdi:battery-charging"></ha-icon>
            <span class="menu-device-name-v041"><i class="menu-dot-v041 ${esc(tone)}"></i>${esc(device.name)}</span>
            <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
          </button>`;
        }).join("")}

        <div class="menu-divider-v041"></div>

        <button type="button" class="menu-row-v041" data-menu-refresh>
          <ha-icon icon="mdi:refresh"></ha-icon>
          <span>Обновить все ИБП</span>
        </button>

        <div class="menu-footer-v041">
          <strong>Stark SolarPower</strong>
          <span>UI v${UI_VERSION} · только чтение</span>
        </div>
      </aside>`;
  };

  Panel.prototype._installMenuV041 = function () {
    const root = this.shadowRoot;
    if (!root) return;

    const oldBack = root.querySelector(".back");
    if (oldBack) {
      const trigger = oldBack.cloneNode(true);
      trigger.classList.add("menu-trigger-v041");
      trigger.setAttribute("aria-label", "Меню");
      trigger.setAttribute("title", "Меню");
      trigger.setAttribute("aria-expanded", this._menuOpen ? "true" : "false");
      trigger.innerHTML = '<ha-icon icon="mdi:menu"></ha-icon>';
      oldBack.replaceWith(trigger);
      trigger.addEventListener("click", () => {
        this._menuOpen = true;
        this._queueRender();
      });
    }

    root.querySelectorAll(".menu-backdrop-v041,.menu-drawer-v041").forEach((node) => node.remove());
    root.insertAdjacentHTML("beforeend", this._menuMarkupV041());

    root.querySelectorAll("[data-menu-close]").forEach((element) => {
      element.addEventListener("click", () => {
        this._menuOpen = false;
        this._queueRender();
      });
    });

    root.querySelector("[data-menu-parent]")?.addEventListener("click", () => {
      this._menuOpen = false;
      this._menuNavigateParent();
    });

    root.querySelectorAll("[data-menu-device]").forEach((button) => {
      button.addEventListener("click", () => {
        const deviceId = button.dataset.menuDevice;
        if (deviceId) this._diagnosticDeviceId = deviceId;
        this._menuOpen = false;
        this._queueRender();
      });
    });

    root.querySelector("[data-menu-refresh]")?.addEventListener("click", () => {
      this._menuOpen = false;
      root.querySelector(".refresh")?.click();
      this._queueRender();
    });
  };

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS · UI v${UI_VERSION}`;

    if (!root.querySelector("style[data-stark-ui-v041]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV041 = "true";
      style.textContent = `
        .menu-trigger-v041 {
          color: var(--primary-text-color) !important;
        }
        .menu-backdrop-v041 {
          position: fixed;
          inset: 0;
          z-index: 80;
          background: rgba(0,0,0,.22);
          opacity: 0;
          pointer-events: none;
          transition: opacity .18s ease;
        }
        .menu-backdrop-v041.open {
          opacity: 1;
          pointer-events: auto;
        }
        .menu-drawer-v041 {
          position: fixed;
          z-index: 81;
          top: 0;
          bottom: 0;
          left: 0;
          width: min(84vw, 340px);
          padding: calc(18px + env(safe-area-inset-top)) 14px calc(18px + env(safe-area-inset-bottom));
          background: var(--card-background-color);
          color: var(--primary-text-color);
          border-right: 1px solid var(--divider-color);
          box-shadow: 12px 0 32px rgba(0,0,0,.15);
          transform: translateX(-102%);
          transition: transform .2s ease;
          overflow-y: auto;
          overscroll-behavior: contain;
        }
        .menu-drawer-v041.open {
          transform: translateX(0);
        }
        .menu-head-v041 {
          min-height: 54px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 0 4px 8px 10px;
        }
        .menu-head-v041 > strong {
          font-size: 22px;
          line-height: 1.2;
        }
        .menu-close-v041 {
          width: 44px;
          height: 44px;
          min-width: 44px;
          border: 1px solid var(--divider-color);
          border-radius: 50%;
          background: transparent;
          color: var(--secondary-text-color);
          display: grid;
          place-items: center;
        }
        .menu-close-v041 ha-icon { --mdc-icon-size: 23px; }
        .menu-section-label-v041 {
          padding: 2px 12px 6px;
          color: var(--secondary-text-color);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .06em;
          text-transform: uppercase;
        }
        .menu-row-v041 {
          width: 100%;
          min-height: 56px;
          border: 0;
          border-radius: 16px;
          background: transparent;
          color: var(--primary-text-color);
          display: grid;
          grid-template-columns: 30px minmax(0, 1fr) 22px;
          align-items: center;
          gap: 9px;
          padding: 8px 10px;
          text-align: left;
          font: inherit;
          font-size: 16px;
        }
        .menu-row-v041 > ha-icon:first-child {
          color: var(--primary-color);
          --mdc-icon-size: 24px;
        }
        .menu-row-v041 .chevron {
          color: var(--secondary-text-color);
          --mdc-icon-size: 20px;
        }
        .menu-row-v041:not(.parent):not(.device) .chevron { visibility: hidden; }
        .menu-row-v041.active {
          color: var(--primary-color);
          background: color-mix(in srgb, var(--primary-color) 10%, transparent);
          font-weight: 750;
        }
        .menu-device-name-v041 {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 8px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .menu-dot-v041 {
          width: 8px;
          height: 8px;
          flex: 0 0 8px;
          border-radius: 50%;
          background: var(--secondary-text-color);
        }
        .menu-dot-v041.good { background: var(--success-color, #2e7d32); }
        .menu-dot-v041.warn { background: var(--warning-color, #ed6c02); }
        .menu-dot-v041.bad { background: var(--error-color, #d32f2f); }
        .menu-divider-v041 {
          height: 1px;
          margin: 10px 8px;
          background: var(--divider-color);
        }
        .menu-footer-v041 {
          margin-top: 18px;
          padding: 12px;
          color: var(--secondary-text-color);
          font-size: 13px;
          line-height: 1.4;
        }
        .menu-footer-v041 strong,
        .menu-footer-v041 span { display: block; }
        .menu-footer-v041 strong {
          color: var(--primary-text-color);
          font-size: 14px;
          margin-bottom: 2px;
        }
        @media (max-width: 390px) {
          .menu-drawer-v041 { width: min(88vw, 328px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .menu-backdrop-v041,
          .menu-drawer-v041 { transition: none; }
        }
      `;
      root.append(style);
    }

    this._installMenuV041();
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v041.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v042.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.4.2";

if (Panel && !Panel.prototype.__starkUiV042) {
  Panel.prototype.__starkUiV042 = true;

  // Home Assistant owns the top-left menu. The panel must request the native
  // HA sidebar/system menu instead of rendering its own application drawer.
  Panel.prototype._installMenuV041 = function () {
    const root = this.shadowRoot;
    if (!root) return;

    root.querySelectorAll(".menu-backdrop-v041,.menu-drawer-v041").forEach((node) => node.remove());
    this._menuOpen = false;

    const oldTrigger = root.querySelector(".back,.menu-trigger-v041,.ha-menu-trigger-v042");
    if (!oldTrigger) return;

    const trigger = oldTrigger.cloneNode(true);
    trigger.classList.remove("menu-trigger-v041");
    trigger.classList.add("ha-menu-trigger-v042");
    trigger.setAttribute("aria-label", "Меню Home Assistant");
    trigger.setAttribute("title", "Меню Home Assistant");
    trigger.removeAttribute("aria-expanded");
    trigger.innerHTML = '<ha-icon icon="mdi:menu"></ha-icon>';
    oldTrigger.replaceWith(trigger);

    trigger.addEventListener("click", () => {
      this.dispatchEvent(
        new CustomEvent("hass-toggle-menu", {
          bubbles: true,
          composed: true,
        })
      );
    });
  };

  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS · UI v${UI_VERSION}`;

    // Defensive cleanup for an in-place frontend update from UI 0.4.1.
    root.querySelectorAll(".menu-backdrop-v041,.menu-drawer-v041").forEach((node) => node.remove());
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v042.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v043.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.4.3";

if (Panel && !Panel.prototype.__starkUiV043) {
  Panel.prototype.__starkUiV043 = true;

  const previousKeyFromUniqueId = Panel.prototype._keyFromUniqueId;
  const previousExtendedAvailable = Panel.prototype._extendedAvailable;
  const previousHeadline = Panel.prototype._overviewHeadline;
  const previousBindEvents = Panel.prototype._bindEvents;
  const previousRender = Panel.prototype._render;

  // UI 0.4.3 hardening: PFC status is a real backend diagnostic entity and
  // must participate in the frontend entity map even though older bundles did
  // not include it in ENTITY_KEYS.
  Panel.prototype._keyFromUniqueId = function (uniqueId) {
    if (uniqueId?.endsWith("_pfc_status")) return "pfc_status";
    return previousKeyFromUniqueId.call(this, uniqueId);
  };

  // Do not infer extended-channel health from only three values. Treat the
  // detailed telemetry surface as available when any confirmed extended field
  // is live for the selected UPS.
  Panel.prototype._extendedAvailable = function (device) {
    const keys = [
      "positive_bus_voltage",
      "negative_bus_voltage",
      "ups_temperature",
      "pfc_temperature",
      "ambient_temperature",
      "charger_temperature",
      "battery_piece_number",
      "battery_group_number",
      "battery_remain_time",
      "protocol_id",
      "dctodc_status",
      "pfc_status",
      "inverter_status",
      "input_relay_status",
      "output_relay_status",
    ];
    if (keys.some((key) => this._available(this._state(device, key)))) return true;
    return previousExtendedAvailable.call(this, device);
  };

  // The backend owns the stale threshold. The UI only reports the current
  // stale state and observed age, so a future threshold change cannot make the
  // explanatory text lie.
  Panel.prototype._overviewHeadline = function (device) {
    const headline = previousHeadline.call(this, device);
    if (this._isOn(device, "data_stale") === true) {
      const age = this._format(device, "data_age", "Неизвестно");
      headline.detail = age === "Неизвестно"
        ? "Возраст последнего snapshot неизвестен"
        : `Последний snapshot: ${age} назад`;
    }
    return headline;
  };

  Panel.prototype._setRefreshFeedbackV043 = function (state) {
    this._refreshFeedbackV043 = state;
    const button = this.shadowRoot?.querySelector(".refresh");
    if (!button) return;

    button.classList.toggle("is-refreshing-v043", state === "busy");
    button.classList.toggle("is-ok-v043", state === "ok");
    button.classList.toggle("is-error-v043", state === "error");
    button.disabled = state === "busy";
    button.setAttribute("aria-busy", state === "busy" ? "true" : "false");

    const icon = button.querySelector("ha-icon");
    if (icon) {
      icon.setAttribute(
        "icon",
        state === "busy"
          ? "mdi:loading"
          : state === "ok"
            ? "mdi:check"
            : state === "error"
              ? "mdi:alert-circle-outline"
              : "mdi:refresh"
      );
    }

    const label = state === "busy"
      ? "Обновление UPS…"
      : state === "ok"
        ? "Запрос обновления принят"
        : state === "error"
          ? "Ошибка обновления UPS"
          : "Обновить все ИБП";
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
  };

  // Replace the old fire-and-forget refresh listener with a single listener
  // that provides visual progress/success/error feedback and prevents repeated
  // taps while the coordinator refresh is in flight.
  Panel.prototype._bindEvents = function () {
    previousBindEvents.call(this);

    const root = this.shadowRoot;
    const oldButton = root?.querySelector(".refresh");
    if (!root || !oldButton) return;

    const button = oldButton.cloneNode(true);
    oldButton.replaceWith(button);
    this._setRefreshFeedbackV043(this._refreshFeedbackV043 || null);

    button.addEventListener("click", async () => {
      if (this._refreshFeedbackV043 === "busy" || !this._hass) return;
      const entityId = this._devices
        .map((device) => this._entityId(device, "refresh_now"))
        .find((candidate) => {
          const state = candidate ? this._hass.states?.[candidate] : null;
          return state && !["unknown", "unavailable"].includes(String(state.state).toLowerCase());
        });
      if (!entityId) {
        this._setRefreshFeedbackV043("error");
        window.setTimeout(() => {
          if (this._refreshFeedbackV043 !== "error") return;
          this._setRefreshFeedbackV043(null);
        }, 1400);
        return;
      }

      this._setRefreshFeedbackV043("busy");
      try {
        await this._hass.callService("button", "press", { entity_id: entityId });
        this._setRefreshFeedbackV043("ok");
        window.setTimeout(() => {
          if (this._refreshFeedbackV043 !== "ok") return;
          this._setRefreshFeedbackV043(null);
        }, 850);
      } catch (err) {
        console.warn("Stark SolarPower refresh failed", err);
        this._setRefreshFeedbackV043("error");
        window.setTimeout(() => {
          if (this._refreshFeedbackV043 !== "error") return;
          this._setRefreshFeedbackV043(null);
        }, 1400);
      }
    });
  };

  Panel.prototype._renderFingerprintV043 = function () {
    const devices = Array.isArray(this._devices) ? this._devices : [];
    const states = [];
    for (const device of devices) {
      const entities = device?.entities || {};
      for (const [key, entityId] of Object.entries(entities)) {
        const stateObj = this._hass?.states?.[entityId];
        states.push([
          device.id,
          key,
          entityId,
          stateObj?.state ?? null,
          stateObj?.last_updated ?? null,
          stateObj?.attributes?.event_type ?? null,
          stateObj?.attributes?.unit_of_measurement ?? null,
        ]);
      }
    }
    return JSON.stringify([
      this._view,
      this._diagnosticDeviceId,
      this._loadingRegistry,
      this._registryLoaded,
      this._registryError,
      devices.map((device) => [device.id, device.name, device.model]),
      states,
    ]);
  };

  Panel.prototype._render = function () {
    // Home Assistant may update hundreds of unrelated entities while this
    // panel is open. Avoid rebuilding the complete Shadow DOM unless the
    // selected view/device or a Stark entity actually changed.
    const fingerprint = this._renderFingerprintV043();
    if (this._renderFingerprintCacheV043 === fingerprint && this.shadowRoot?.childElementCount) {
      return;
    }
    this._renderFingerprintCacheV043 = fingerprint;

    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS · UI v${UI_VERSION}`;

    // Battery copy must describe the observed capacity, not label every
    // non-battery-mode state as fully charged.
    if (this._view === "overview") {
      const selectedId = this._selectedUpsId?.();
      const device = this._devices.find((item) => item.id === selectedId) || this._devices[0];
      const battery = device ? this._numeric(device, "battery_capacity") : null;
      const mode = device ? this._mode(device) : null;
      const copy = root.querySelector(".overview-v040 .battery-node small");
      if (copy) {
        copy.textContent = mode === "battery_mode"
          ? "Питает нагрузку"
          : battery === null
            ? "Состояние неизвестно"
            : battery >= 95
              ? "Заряжен"
              : "Доступен";
      }
    }

    if (!root.querySelector("style[data-stark-ui-v043]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV043 = "true";
      style.textContent = `
        /* Normal data stays neutral. Semantic colors are reserved for status. */
        .ups-hero-v040.good,
        .overview-state-tile.good {
          color: var(--primary-text-color) !important;
        }
        .hero-metric-v040:nth-child(3) ha-icon,
        .hero-metric-v040:nth-child(4) ha-icon {
          color: var(--primary-color) !important;
        }
        .battery-node {
          background: color-mix(in srgb, var(--primary-color) 7%, var(--card-background-color)) !important;
        }
        .battery-node ha-icon {
          color: var(--primary-color) !important;
        }
        .battery-flow .battery-node {
          background: color-mix(in srgb, var(--warning-color,#ed6c02) 9%, var(--card-background-color)) !important;
        }
        .battery-flow .battery-node ha-icon {
          color: var(--warning-color,#ed6c02) !important;
        }

        /* Compact the hero without reducing mobile-readable typography. */
        .ups-power-diagram { margin-top: 22px !important; margin-bottom: 18px !important; }
        .diagram-node { min-height: 102px !important; }
        .battery-link { height: 30px !important; }
        .battery-node { min-height: 94px !important; }
        .hero-metric-v040 { min-height: 70px !important; }

        .refresh.is-refreshing-v043 ha-icon {
          animation: stark-refresh-spin-v043 .8s linear infinite;
        }
        .refresh.is-ok-v043 { color: var(--success-color,#2e7d32) !important; }
        .refresh.is-error-v043 { color: var(--error-color,#d32f2f) !important; }
        @keyframes stark-refresh-spin-v043 { to { transform: rotate(360deg); } }

        @media (max-width:430px) {
          .diagram-node { min-height: 98px !important; }
          .battery-node { min-height: 90px !important; }
          .hero-metric-v040 { min-height: 68px !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          .refresh.is-refreshing-v043 ha-icon { animation: none !important; }
        }
      `;
      root.append(style);
    }

    this._setRefreshFeedbackV043(this._refreshFeedbackV043 || null);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v043.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v050.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.5.0";
const UPS_ARTWORK =
  "/stark_solarpower_panel/assets/stark-country-1000-online.png?v=0.5.0";

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (Panel && !Panel.prototype.__starkUiV050) {
  Panel.prototype.__starkUiV050 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._lineQualityV050 = function (voltage, trusted) {
    if (!trusted || voltage === null) {
      return { label: "Не подтверждено", tone: "unknown" };
    }
    if (voltage >= 210 && voltage <= 230) {
      return { label: "Норма", tone: "good" };
    }
    if ((voltage >= 205 && voltage < 210) || (voltage > 230 && voltage <= 235)) {
      return { label: "Внимание", tone: "warn" };
    }
    if ((voltage >= 198 && voltage < 205) || (voltage > 235 && voltage <= 242)) {
      return { label: "Отклонение", tone: "warn" };
    }
    return { label: "Авария", tone: "bad" };
  };

  Panel.prototype._freshnessV050 = function (device) {
    const cloud = this._isOn(device, "cloud_connected");
    const stale = this._freshnessFlag(device);
    const age = this._format(device, "data_age", "Неизвестно");

    if (cloud === false) {
      return {
        label: "Источник недоступен",
        tone: "bad",
        icon: "mdi:cloud-off-outline",
      };
    }
    if (cloud === null) {
      return {
        label: "Источник неизвестен",
        tone: "unknown",
        icon: "mdi:cloud-question-outline",
      };
    }
    if (stale === true) {
      return {
        label: "Данные устарели",
        tone: "warn",
        icon: "mdi:clock-alert-outline",
      };
    }
    if (stale === null) {
      return {
        label: "Свежесть неизвестна",
        tone: "unknown",
        icon: "mdi:clock-outline",
      };
    }
    return {
      label: age === "Неизвестно" ? "Данные актуальны" : `Обновлено ${age} назад`,
      tone: "good",
      icon: "mdi:clock-check-outline",
    };
  };

  Panel.prototype._heroCopyV050 = function (device) {
    const headline = this._overviewHeadline(device);
    const mode = this._mode(device);
    const battery = this._numeric(device, "battery_capacity");

    if (mode === "line_mode" && headline.tone === "good") {
      const batteryCopy =
        battery === null
          ? "Состояние АКБ неизвестно"
          : battery >= 95
            ? "АКБ заряжена"
            : `АКБ ${Math.round(battery)} %`;
      return {
        title: "От сети",
        detail: `Выход стабилен · ${batteryCopy}`,
        tone: "good",
      };
    }
    return headline;
  };

  Panel.prototype._reserveV050 = function (device, trusted) {
    const mode = this._mode(device);
    const battery = this._numeric(device, "battery_capacity");
    const onBattery = mode === "battery_mode" || this._isOn(device, "on_battery") === true;

    if (!trusted) {
      return {
        label: "Оценка резерва недоступна",
        tone: "unknown",
        icon: "mdi:battery-unknown",
      };
    }
    if (battery === null) {
      return {
        label: "Состояние резерва неизвестно",
        tone: "unknown",
        icon: "mdi:battery-unknown",
      };
    }
    if (onBattery) {
      return {
        label: `Питание от АКБ · ${Math.round(battery)} %`,
        tone: battery <= 20 ? "bad" : "warn",
        icon: "mdi:battery-arrow-down-outline",
      };
    }
    if (battery <= 20) {
      return {
        label: `Низкий заряд · ${Math.round(battery)} %`,
        tone: "bad",
        icon: "mdi:battery-alert-variant-outline",
      };
    }
    return {
      label: `Резерв готов · АКБ ${Math.round(battery)} %`,
      tone: "good",
      icon: "mdi:battery-check-outline",
    };
  };

  Panel.prototype._metricCardV050 = function (device, key, label, icon, captionKey) {
    const entityId = this._entityId(device, key);
    const caption = captionKey ? this._format(device, captionKey) : "";
    return `<div class="metric-card-v050" ${entityId ? `data-entity="${esc(entityId)}"` : ""}>
      <div class="metric-icon-v050"><ha-icon icon="${esc(icon)}"></ha-icon></div>
      <div class="metric-copy-v050">
        <span>${esc(label)}</span>
        <strong>${esc(this._format(device, key))}</strong>
        ${caption ? `<small>${esc(caption)}</small>` : ""}
      </div>
    </div>`;
  };

  Panel.prototype._statePillV050 = function (label, tone) {
    return `<span class="state-pill-v050 ${esc(tone)}"><i></i>${esc(label)}</span>`;
  };

  Panel.prototype._renderStateSummaryV050 = function (device, trusted, onBattery) {
    const inputVoltage = this._numeric(device, "input_voltage");
    const battery = this._numeric(device, "battery_capacity");
    const quality = this._lineQualityV050(inputVoltage, trusted && !onBattery);

    const lineState = !trusted
      ? { label: "Не подтверждена", tone: "unknown" }
      : onBattery
        ? { label: "Нет входа", tone: "warn" }
        : inputVoltage === null
          ? { label: "Неизвестна", tone: "unknown" }
          : { label: "Активна", tone: "good" };

    const batteryState = !trusted
      ? { label: "Не подтверждена", tone: "unknown" }
      : battery === null
        ? { label: "Неизвестна", tone: "unknown" }
        : onBattery
          ? { label: "Питает нагрузку", tone: battery <= 20 ? "bad" : "warn" }
          : battery <= 20
            ? { label: "Низкий заряд", tone: "bad" }
            : { label: "Резерв готов", tone: "good" };

    const inputEntity = this._entityId(device, "input_voltage");
    const batteryEntity = this._entityId(device, "battery_capacity");

    return `<article class="state-card-v050 card-v050">
      <h3>Состояние</h3>
      <div class="state-row-v050 line" ${inputEntity ? `data-entity="${esc(inputEntity)}"` : ""}>
        <div class="state-row-head-v050">
          <div><ha-icon icon="mdi:transmission-tower"></ha-icon><strong>Неотключаемая линия</strong></div>
          ${this._statePillV050(lineState.label, lineState.tone)}
        </div>
        <div class="state-values-v050 three">
          <div><span>Напряжение</span><strong>${esc(this._format(device, "input_voltage"))}</strong></div>
          <div><span>Частота</span><strong>${esc(this._format(device, "input_frequency"))}</strong></div>
          <div><span>Качество</span><strong class="tone-${esc(quality.tone)}">${esc(quality.label)}</strong></div>
        </div>
      </div>
      <div class="state-row-v050 battery" ${batteryEntity ? `data-entity="${esc(batteryEntity)}"` : ""}>
        <div class="state-row-head-v050">
          <div><ha-icon icon="mdi:battery"></ha-icon><strong>АКБ</strong></div>
          ${this._statePillV050(batteryState.label, batteryState.tone)}
        </div>
        <div class="state-values-v050 three">
          <div><span>Заряд</span><strong>${battery === null ? "—" : `${Math.round(battery)} %`}</strong></div>
          <div><span>Напряжение</span><strong>${esc(this._format(device, "battery_voltage"))}</strong></div>
          <div><span>Режим</span><strong>${esc(this._modeLabel(device))}</strong></div>
        </div>
      </div>
    </article>`;
  };

  Panel.prototype._renderOverview = function () {
    const selectedId = this._selectedUpsId?.();
    const device = this._devices.find((item) => item.id === selectedId) || this._devices[0];
    if (!device) return this._empty("UPS не найдены");

    const headline = this._heroCopyV050(device);
    const freshness = this._freshnessV050(device);
    const cloud = this._isOn(device, "cloud_connected");
    const stale = this._freshnessFlag(device);
    const trusted = cloud === true && stale === false;
    const mode = this._mode(device);
    const onBattery = mode === "battery_mode" || this._isOn(device, "on_battery") === true;
    const reserve = this._reserveV050(device, trusted);
    const battery = this._numeric(device, "battery_capacity");
    const load = this._numeric(device, "output_load");

    const inputEntity = this._entityId(device, "input_voltage");
    const outputEntity = this._entityId(device, "output_voltage");
    const batteryEntity = this._entityId(device, "battery_capacity");
    const loadEntity = this._entityId(device, "output_load");
    const modeEntity = this._entityId(device, "mode");

    return `<section class="overview-v050">
      <article class="ups-hero-v050 card-v050 ${esc(headline.tone)}">
        <div class="hero-head-v050">
          <div class="hero-copy-v050">
            <span>ПИТАНИЕ</span>
            <h2>${esc(headline.title)}</h2>
            <p>${esc(headline.detail)}</p>
          </div>
          <div class="freshness-v050 ${esc(freshness.tone)}">
            <ha-icon icon="${esc(freshness.icon)}"></ha-icon>
            <span>${esc(freshness.label)}</span>
          </div>
        </div>

        <div class="hero-scene-v050 ${onBattery ? "battery-flow-v050" : "line-flow-v050"}">
          <div class="scene-window-v050" aria-hidden="true"></div>
          <div class="scene-rack-v050" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <svg class="flow-lines-v050" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path class="line-grid-v050" d="M17 43 H38 Q44 43 44 51 H49" />
            <path class="line-output-v050" d="M51 51 H56 Q56 43 62 43 H83" />
            <path class="line-battery-v050" d="M50 82 V64" />
          </svg>
          <div class="scene-node-v050 grid" ${inputEntity ? `data-entity="${esc(inputEntity)}"` : ""}>
            <ha-icon icon="mdi:transmission-tower"></ha-icon>
            <div><span>Линия</span><strong>${esc(this._format(device, "input_voltage"))}</strong></div>
          </div>
          <div class="scene-node-v050 load" ${loadEntity ? `data-entity="${esc(loadEntity)}"` : ""}>
            <ha-icon icon="mdi:monitor-dashboard"></ha-icon>
            <div><span>Нагрузка</span><strong>${load === null ? "—" : `${Math.round(load)} %`}</strong></div>
          </div>
          <img class="ups-art-v050" src="${UPS_ARTWORK}" alt="Stark Country 1000 ONLINE (16A)" loading="eager" decoding="async" ${modeEntity ? `data-entity="${esc(modeEntity)}"` : ""}>
          <div class="scene-node-v050 battery" ${batteryEntity ? `data-entity="${esc(batteryEntity)}"` : ""}>
            <ha-icon icon="mdi:battery"></ha-icon>
            <div><span>АКБ</span><strong>${battery === null ? "—" : `${Math.round(battery)} %`}</strong></div>
          </div>
        </div>

        <div class="reserve-strip-v050 ${esc(reserve.tone)}" ${batteryEntity ? `data-entity="${esc(batteryEntity)}"` : ""}>
          <ha-icon icon="${esc(reserve.icon)}"></ha-icon>
          <strong>${esc(reserve.label)}</strong>
        </div>
      </article>

      <div class="metrics-row-v050">
        ${this._metricCardV050(device, "input_voltage", "ВХОД", "mdi:power-plug", "input_frequency")}
        ${this._metricCardV050(device, "output_voltage", "ВЫХОД", "mdi:sine-wave", "output_frequency")}
        ${this._metricCardV050(device, "output_load", "НАГРУЗКА", "mdi:gauge", "output_current")}
      </div>

      ${this._renderStateSummaryV050(device, trusted, onBattery)}

      <article class="events-card-v050 card-v050">
        <div class="section-head-v050"><h3>Последние события</h3><span>read-only</span></div>
        <div class="overview-events-list">
          ${this._eventRow(device, "battery_mode_events", "Режим АКБ")}
          ${this._eventRow(device, "cloud_telemetry_events", "Облако")}
          ${this._eventRow(device, "data_freshness_events", "Свежесть данных")}
          ${this._eventRow(device, "fault_mode_events", "Аварийный режим")}
        </div>
      </article>
    </section>
    <p class="hint hint-v050">Нажмите и удерживайте показатель, чтобы открыть штатный more-info Home Assistant.</p>`;
  };

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    if (!root.querySelector("style[data-stark-ui-v050]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV050 = "true";
      style.textContent = `
        :host {
          --stark-ice: color-mix(in srgb, var(--primary-color) 9%, var(--card-background-color));
          --stark-line: color-mix(in srgb, var(--primary-color) 74%, #55d7ff);
          color-scheme: light dark;
        }
        .app {
          background: var(--primary-background-color);
          padding-top: 4px !important;
        }
        .app-header {
          min-height: 74px !important;
          margin-bottom: 12px !important;
          border-bottom: 1px solid color-mix(in srgb, var(--divider-color) 55%, transparent);
        }
        .app-header h1 { font-size: 23px !important; font-weight: 800 !important; letter-spacing: -.025em !important; }
        .subtitle { font-size: 14px !important; font-weight: 560 !important; }
        .back,.refresh {
          border: 1px solid color-mix(in srgb, var(--divider-color) 72%, transparent) !important;
          border-radius: 16px !important;
          background: var(--card-background-color) !important;
          box-shadow: 0 7px 20px rgba(23,45,76,.08) !important;
        }
        .global-device-context {
          gap: 0 !important;
          padding: 3px !important;
          border: 1px solid var(--divider-color);
          border-radius: 22px !important;
          overflow: hidden;
          background: var(--card-background-color);
          box-shadow: 0 5px 16px rgba(23,45,76,.045);
        }
        .global-device-context button {
          border: 0 !important;
          border-radius: 18px !important;
          background: transparent !important;
        }
        .global-device-context button.active {
          background: var(--stark-ice) !important;
          box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary-color) 22%, transparent);
        }
        .device-health-dot { width: 8px !important; height: 8px !important; flex-basis: 8px !important; }

        .overview-v050 { width: min(100%, 820px); margin: 0 auto; display: grid; gap: 14px; }
        .card-v050 {
          min-width: 0;
          border: 1px solid color-mix(in srgb, var(--divider-color) 84%, transparent);
          border-radius: 28px;
          background: var(--card-background-color);
          box-shadow: 0 10px 30px rgba(23,45,76,.065);
        }
        .ups-hero-v050 {
          position: relative;
          overflow: hidden;
          padding: 18px;
          background:
            radial-gradient(circle at 92% 7%, color-mix(in srgb, var(--primary-color) 10%, transparent) 0 14%, transparent 14.5%),
            linear-gradient(145deg, color-mix(in srgb, var(--primary-color) 5%, var(--card-background-color)), var(--card-background-color) 48%, color-mix(in srgb, #80d8ff 10%, var(--card-background-color)));
        }
        .hero-head-v050 { position: relative; z-index: 4; display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 12px; align-items: start; }
        .hero-copy-v050 { min-width: 0; }
        .hero-copy-v050>span { display: block; color: var(--secondary-text-color); font-size: 14px; line-height: 1.2; font-weight: 800; letter-spacing: .075em; }
        .hero-copy-v050 h2 { margin: 7px 0 0; font-size: clamp(34px, 9vw, 46px); line-height: 1; letter-spacing: -.04em; overflow-wrap: anywhere; }
        .hero-copy-v050 p { margin: 7px 0 0; color: var(--secondary-text-color); font-size: 16px; line-height: 1.3; }
        .ups-hero-v050.good .hero-copy-v050 h2 { color: var(--success-color,#2eae55); }
        .ups-hero-v050.warn .hero-copy-v050 h2 { color: var(--warning-color,#ed8b00); }
        .ups-hero-v050.bad .hero-copy-v050 h2 { color: var(--error-color,#d93b3b); }
        .freshness-v050 { min-height: 42px; max-width: 210px; display: inline-flex; align-items: center; gap: 7px; padding: 8px 12px; border: 1px solid color-mix(in srgb,currentColor 18%,transparent); border-radius: 999px; background: color-mix(in srgb,var(--card-background-color) 82%,transparent); box-shadow: 0 5px 16px rgba(23,45,76,.055); font-size: 14px; line-height: 1.2; font-weight: 700; text-align: right; }
        .freshness-v050 ha-icon { --mdc-icon-size: 19px; flex: 0 0 auto; }
        .freshness-v050.good { color: var(--success-color,#2eae55); }
        .freshness-v050.warn { color: var(--warning-color,#ed8b00); }
        .freshness-v050.bad { color: var(--error-color,#d93b3b); }
        .freshness-v050.unknown { color: var(--secondary-text-color); }

        .hero-scene-v050 { position: relative; height: 346px; margin: 10px -18px 0; overflow: hidden; isolation: isolate; }
        .hero-scene-v050::before { content:""; position:absolute; inset:34% 0 0; z-index:-3; background: linear-gradient(180deg,transparent,color-mix(in srgb,var(--primary-color) 4%,var(--card-background-color))); border-top: 1px solid color-mix(in srgb,var(--divider-color) 35%,transparent); }
        .scene-window-v050 { position:absolute; left:3%; top:16%; width:24%; height:62%; z-index:-2; border-radius:4px; opacity:.62; background: linear-gradient(90deg,transparent 48%,rgba(255,255,255,.72) 49% 52%,transparent 53%),linear-gradient(0deg,transparent 48%,rgba(255,255,255,.72) 49% 52%,transparent 53%),linear-gradient(145deg,rgba(210,240,255,.74),rgba(255,255,255,.35)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.58); }
        .scene-rack-v050 { position:absolute; right:2%; top:8%; width:22%; height:73%; z-index:-2; padding:9px 7px; display:grid; grid-template-rows:repeat(4,1fr); gap:8px; border-radius:7px; border:2px solid color-mix(in srgb,var(--secondary-text-color) 18%,transparent); background:color-mix(in srgb,var(--secondary-text-color) 7%,transparent); opacity:.58; }
        .scene-rack-v050 i { display:block; border-radius:3px; background:repeating-linear-gradient(0deg,color-mix(in srgb,var(--secondary-text-color) 15%,transparent) 0 2px,transparent 2px 5px); border:1px solid color-mix(in srgb,var(--secondary-text-color) 11%,transparent); }
        .flow-lines-v050 { position:absolute; inset:0; z-index:1; width:100%; height:100%; overflow:visible; pointer-events:none; }
        .flow-lines-v050 path { fill:none; stroke:var(--stark-line); stroke-width:1.1; vector-effect:non-scaling-stroke; stroke-linecap:round; filter:drop-shadow(0 0 4px color-mix(in srgb,var(--primary-color) 64%,transparent)); }
        .flow-lines-v050 .line-battery-v050 { stroke:color-mix(in srgb,var(--success-color,#2eae55) 76%,#69f0ae); }
        .battery-flow-v050 .line-grid-v050 { stroke:var(--secondary-text-color); opacity:.35; filter:none; }
        .battery-flow-v050 .line-output-v050,.battery-flow-v050 .line-battery-v050 { stroke:var(--warning-color,#ed8b00); }
        .ups-art-v050 { position:absolute; z-index:2; left:50%; bottom:30px; width:min(43%,280px); max-height:77%; object-fit:contain; transform:translateX(-50%); filter:drop-shadow(0 16px 14px rgba(24,39,57,.19)); user-select:none; -webkit-user-drag:none; }
        .scene-node-v050 { position:absolute; z-index:3; min-width:130px; min-height:72px; display:flex; align-items:center; gap:9px; padding:10px 12px; border:1px solid rgba(255,255,255,.78); border-radius:19px; background:color-mix(in srgb,var(--card-background-color) 86%,transparent); box-shadow:0 8px 24px rgba(23,45,76,.095); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
        .scene-node-v050.grid { left:2%; top:34%; }
        .scene-node-v050.load { right:2%; top:34%; }
        .scene-node-v050.battery { left:50%; bottom:5px; transform:translateX(-50%); min-width:142px; }
        .scene-node-v050 ha-icon { --mdc-icon-size:28px; color:var(--primary-color); flex:0 0 auto; }
        .scene-node-v050.battery ha-icon { color:var(--success-color,#2eae55); }
        .battery-flow-v050 .scene-node-v050.battery ha-icon { color:var(--warning-color,#ed8b00); }
        .scene-node-v050 span,.scene-node-v050 strong { display:block; }
        .scene-node-v050 span { color:var(--secondary-text-color); font-size:14px; line-height:1.15; }
        .scene-node-v050 strong { margin-top:2px; font-size:18px; line-height:1.15; }
        .reserve-strip-v050 { min-height:58px; display:flex; align-items:center; gap:12px; padding:10px 16px; border:1px solid color-mix(in srgb,var(--primary-color) 28%,transparent); border-radius:20px; background:color-mix(in srgb,var(--primary-color) 7%,var(--card-background-color)); color:var(--primary-color); }
        .reserve-strip-v050 ha-icon { --mdc-icon-size:28px; }
        .reserve-strip-v050 strong { font-size:17px; line-height:1.2; }
        .reserve-strip-v050.good { color:var(--primary-color); }
        .reserve-strip-v050.warn { color:var(--warning-color,#ed8b00); border-color:color-mix(in srgb,var(--warning-color,#ed8b00) 30%,transparent); background:color-mix(in srgb,var(--warning-color,#ed8b00) 8%,var(--card-background-color)); }
        .reserve-strip-v050.bad { color:var(--error-color,#d93b3b); border-color:color-mix(in srgb,var(--error-color,#d93b3b) 28%,transparent); background:color-mix(in srgb,var(--error-color,#d93b3b) 7%,var(--card-background-color)); }
        .reserve-strip-v050.unknown { color:var(--secondary-text-color); border-color:var(--divider-color); background:color-mix(in srgb,var(--secondary-text-color) 5%,var(--card-background-color)); }

        .metrics-row-v050 { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; }
        .metric-card-v050 { min-width:0; min-height:116px; display:flex; align-items:center; gap:11px; padding:14px; border:1px solid var(--divider-color); border-radius:23px; background:var(--card-background-color); box-shadow:0 7px 22px rgba(23,45,76,.055); }
        .metric-icon-v050 { width:48px; height:48px; flex:0 0 48px; display:grid; place-items:center; border-radius:50%; background:var(--stark-ice); color:var(--primary-color); }
        .metric-icon-v050 ha-icon { --mdc-icon-size:27px; }
        .metric-copy-v050 { min-width:0; }
        .metric-copy-v050 span,.metric-copy-v050 strong,.metric-copy-v050 small { display:block; }
        .metric-copy-v050 span { color:var(--secondary-text-color); font-size:14px; font-weight:800; line-height:1.15; }
        .metric-copy-v050 strong { margin-top:5px; font-size:24px; line-height:1; letter-spacing:-.02em; overflow-wrap:anywhere; }
        .metric-copy-v050 small { margin-top:6px; color:var(--secondary-text-color); font-size:14px; line-height:1.2; overflow-wrap:anywhere; }

        .state-card-v050,.events-card-v050 { padding:18px; }
        .state-card-v050 h3,.section-head-v050 h3 { margin:0; font-size:24px; line-height:1.15; letter-spacing:-.02em; }
        .state-row-v050 { margin-top:14px; padding:15px 16px; border:1px solid var(--divider-color); border-radius:21px; }
        .state-row-v050.line { border-color:color-mix(in srgb,var(--primary-color) 42%,var(--divider-color)); background:color-mix(in srgb,var(--primary-color) 3%,var(--card-background-color)); }
        .state-row-head-v050 { display:flex; align-items:center; justify-content:space-between; gap:12px; }
        .state-row-head-v050>div { min-width:0; display:flex; align-items:center; gap:9px; }
        .state-row-head-v050>div ha-icon { --mdc-icon-size:25px; color:var(--primary-color); flex:0 0 auto; }
        .state-row-v050.battery .state-row-head-v050>div ha-icon { color:var(--success-color,#2eae55); }
        .state-row-head-v050>div strong { font-size:18px; line-height:1.2; overflow-wrap:anywhere; }
        .state-pill-v050 { min-height:34px; flex:0 0 auto; display:inline-flex; align-items:center; gap:7px; padding:6px 11px; border-radius:999px; font-size:14px; font-weight:700; white-space:nowrap; }
        .state-pill-v050 i { width:8px; height:8px; border-radius:50%; background:currentColor; }
        .state-pill-v050.good { color:var(--success-color,#2eae55); background:color-mix(in srgb,var(--success-color,#2eae55) 10%,transparent); }
        .state-pill-v050.warn { color:var(--warning-color,#ed8b00); background:color-mix(in srgb,var(--warning-color,#ed8b00) 11%,transparent); }
        .state-pill-v050.bad { color:var(--error-color,#d93b3b); background:color-mix(in srgb,var(--error-color,#d93b3b) 10%,transparent); }
        .state-pill-v050.unknown { color:var(--secondary-text-color); background:color-mix(in srgb,var(--secondary-text-color) 9%,transparent); }
        .state-values-v050 { margin-top:14px; display:grid; gap:0; }
        .state-values-v050.three { grid-template-columns:repeat(3,minmax(0,1fr)); }
        .state-values-v050>div { min-width:0; padding:0 12px; border-left:1px solid var(--divider-color); }
        .state-values-v050>div:first-child { padding-left:0; border-left:0; }
        .state-values-v050>div:last-child { padding-right:0; }
        .state-values-v050 span,.state-values-v050 strong { display:block; }
        .state-values-v050 span { color:var(--secondary-text-color); font-size:14px; line-height:1.2; }
        .state-values-v050 strong { margin-top:4px; font-size:18px; line-height:1.2; overflow-wrap:anywhere; }
        .tone-good { color:var(--success-color,#2eae55); }
        .tone-warn { color:var(--warning-color,#ed8b00); }
        .tone-bad { color:var(--error-color,#d93b3b); }
        .tone-unknown { color:var(--secondary-text-color); }
        .section-head-v050 { display:flex; align-items:center; justify-content:space-between; gap:12px; }
        .section-head-v050>span { color:var(--secondary-text-color); font-size:14px; }
        .events-card-v050 .overview-events-list { margin-top:10px; }
        .events-card-v050 .event-row { min-height:58px !important; padding:10px 2px !important; }
        .hint-v050 { width:min(100%,820px); margin:0 auto; padding-bottom:5px; }

        .diagnostic-card,.history-card { border-radius:24px !important; box-shadow:0 8px 26px rgba(23,45,76,.06) !important; }
        .tabs.bottom-nav { box-shadow:0 -5px 22px rgba(23,45,76,.08) !important; }
        .bottom-nav .tab.active { background:var(--stark-ice) !important; }

        @media (max-width:620px) {
          .hero-head-v050 { grid-template-columns:minmax(0,1fr); }
          .freshness-v050 { justify-self:start; max-width:100%; min-height:38px; }
          .hero-scene-v050 { height:330px; margin-top:4px; }
          .metrics-row-v050 { grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }
          .metric-card-v050 { min-height:114px; flex-direction:column; align-items:flex-start; gap:8px; padding:12px; }
          .metric-icon-v050 { width:42px; height:42px; flex-basis:42px; }
          .metric-copy-v050 strong { font-size:21px; }
        }
        @media (max-width:430px) {
          .app { padding-left:max(10px,env(safe-area-inset-left)) !important; padding-right:max(10px,env(safe-area-inset-right)) !important; }
          .app-header h1 { font-size:21px !important; }
          .subtitle { font-size:13px !important; }
          .ups-hero-v050 { padding:15px; border-radius:25px; }
          .hero-copy-v050 h2 { font-size:38px; }
          .hero-copy-v050 p { font-size:15px; }
          .hero-scene-v050 { height:306px; margin-left:-15px; margin-right:-15px; }
          .ups-art-v050 { width:46%; max-height:74%; bottom:28px; }
          .scene-node-v050 { min-width:112px; min-height:65px; gap:7px; padding:8px 9px; border-radius:17px; }
          .scene-node-v050.grid { left:1%; top:34%; }
          .scene-node-v050.load { right:1%; top:34%; }
          .scene-node-v050.battery { min-width:126px; bottom:3px; }
          .scene-node-v050 ha-icon { --mdc-icon-size:24px; }
          .scene-node-v050 span { font-size:13px; }
          .scene-node-v050 strong { font-size:16px; }
          .reserve-strip-v050 { min-height:54px; padding:9px 13px; }
          .reserve-strip-v050 strong { font-size:16px; }
          .metrics-row-v050 { gap:7px; }
          .metric-card-v050 { min-height:108px; border-radius:20px; padding:10px; }
          .metric-icon-v050 { width:39px; height:39px; flex-basis:39px; }
          .metric-icon-v050 ha-icon { --mdc-icon-size:23px; }
          .metric-copy-v050 span,.metric-copy-v050 small { font-size:13px; }
          .metric-copy-v050 strong { font-size:19px; }
          .state-card-v050,.events-card-v050 { padding:15px; border-radius:25px; }
          .state-card-v050 h3,.section-head-v050 h3 { font-size:22px; }
          .state-row-v050 { padding:13px; }
          .state-row-head-v050>div strong { font-size:16px; }
          .state-pill-v050 { min-height:32px; padding:5px 9px; font-size:13px; }
          .state-values-v050>div { padding-left:8px; padding-right:8px; }
          .state-values-v050 span { font-size:12px; }
          .state-values-v050 strong { font-size:16px; }
        }
        @media (max-width:370px) {
          .hero-scene-v050 { height:286px; }
          .scene-node-v050 { min-width:101px; }
          .scene-node-v050 ha-icon { display:none; }
          .metric-card-v050 { padding:9px; }
          .metric-icon-v050 { width:36px; height:36px; flex-basis:36px; }
          .metric-copy-v050 strong { font-size:17px; }
          .state-values-v050 span { font-size:11px; }
          .state-values-v050 strong { font-size:14px; }
        }
        @media (min-width:760px) {
          .hero-scene-v050 { height:400px; }
          .ups-art-v050 { width:min(38%,300px); }
        }
        @media (prefers-reduced-motion:reduce) {
          * { scroll-behavior:auto !important; }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v050.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v051.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.5.1";
const UPS_ARTWORK =
  "/stark_solarpower_panel/assets/stark-country-1000-online.png?v=0.5.1";
const HERO_INTERNET =
  "/stark_solarpower_panel/assets/stark-hero-internet-v051.webp?v=0.5.1";
const HERO_BOILER =
  "/stark_solarpower_panel/assets/stark-hero-boiler-v051.webp?v=0.5.1";

const NAV_ITEMS = [
  ["overview", "mdi:home", "Обзор"],
  ["ups", "mdi:battery-charging", "ИБП"],
  ["events", "mdi:bell", "События"],
  ["history", "mdi:chart-line", "История"],
  ["diagnostics", "mdi:stethoscope", "Диагн."],
];

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (Panel && !Panel.prototype.__starkUiV051) {
  Panel.prototype.__starkUiV051 = true;

  const previousRender = Panel.prototype._render;
  const previousOverview = Panel.prototype._renderOverview;

  Panel.prototype._selectedDeviceV051 = function () {
    const selectedId = this._selectedUpsId?.();
    return this._devices.find((item) => item.id === selectedId) || this._devices[0] || null;
  };

  Panel.prototype._heroBackgroundV051 = function (device) {
    return device?.name?.toLocaleLowerCase("ru").includes("кот") ? HERO_BOILER : HERO_INTERNET;
  };

  Panel.prototype._metricCardV051 = function (device, key, label, icon, captionKey) {
    const entityId = this._entityId(device, key);
    const caption = captionKey ? this._format(device, captionKey) : "";
    return `<div class="metric-card-v051" ${entityId ? `data-entity="${esc(entityId)}"` : ""}>
      <div class="metric-icon-v051"><ha-icon icon="${esc(icon)}"></ha-icon></div>
      <div class="metric-copy-v051">
        <span>${esc(label)}</span>
        <strong>${esc(this._format(device, key))}</strong>
        ${caption ? `<small>${esc(caption)}</small>` : ""}
      </div>
    </div>`;
  };

  Panel.prototype._statePillV051 = function (label, tone) {
    return `<span class="state-pill-v051 ${esc(tone)}">${esc(label)}</span>`;
  };

  Panel.prototype._renderStateSummaryV051 = function (device, trusted, onBattery) {
    const inputVoltage = this._numeric(device, "input_voltage");
    const local = this._transportInfo(device)?.source === "local";
    const battery = local ? this._localPanelValue(device, "battery.charge") : this._numeric(device, "battery_capacity");
    const quality = this._lineQualityV050(inputVoltage, trusted && !onBattery);
    const lineState = !trusted
      ? { label: "Не подтверждена", tone: "unknown" }
      : onBattery
        ? { label: "Нет входа", tone: "warn" }
        : inputVoltage === null
          ? { label: "Неизвестна", tone: "unknown" }
          : { label: "Активна", tone: "good" };
    const batteryState = !trusted
      ? { label: "Не подтверждена", tone: "unknown" }
      : battery === null
        ? { label: "Неизвестна", tone: "unknown" }
        : onBattery
          ? { label: "Питает нагрузку", tone: battery <= 20 && !local ? "bad" : "warn" }
          : battery <= 20
            ? { label: local ? "Низкая оценка NUT" : "Низкий заряд", tone: local ? "warn" : "bad" }
            : { label: local ? "Оценка NUT" : "Резерв готов", tone: local ? "unknown" : "good" };

    return `<article class="state-card-v051 card-v051">
      <h3>Состояние</h3>
      <div class="state-row-v051 line" ${this._entityId(device, "input_voltage") ? `data-entity="${esc(this._entityId(device, "input_voltage"))}"` : ""}>
        <div class="state-row-head-v051">
          <div><ha-icon icon="mdi:transmission-tower"></ha-icon><strong>Неотключаемая линия</strong></div>
          ${this._statePillV051(lineState.label, lineState.tone)}
        </div>
        <div class="state-values-v051 four">
          <div><span>Вход</span><strong>${esc(this._format(device, "input_voltage"))}</strong></div>
          <div><span>Выход</span><strong>${esc(this._format(device, "output_voltage"))}</strong></div>
          <div><span>Частота</span><strong>${esc(this._format(device, "input_frequency"))}</strong></div>
          <div><span>Качество</span><strong class="tone-${esc(quality.tone)}">${esc(quality.label)}</strong></div>
        </div>
      </div>
      <div class="state-row-v051 battery" ${!local && this._entityId(device, "battery_capacity") ? `data-entity="${esc(this._entityId(device, "battery_capacity"))}"` : ""}>
        <div class="state-row-head-v051">
          <div><ha-icon icon="mdi:battery"></ha-icon><strong>АКБ</strong></div>
          ${this._statePillV051(batteryState.label, batteryState.tone)}
        </div>
        <div class="state-values-v051 three">
          <div><span>${local ? "Заряд · оценка NUT" : "Заряд"}</span><strong>${!trusted || battery === null ? "—" : `${Math.round(battery)} %`}</strong></div>
          <div><span>Напряжение</span><strong>${esc(this._format(device, "battery_voltage"))}</strong></div>
          <div><span>Состояние</span><strong>${esc(!trusted ? "Не подтверждено" : onBattery ? "В работе" : this._mode(device) === "line_mode" ? "Не питает нагрузку" : "Неизвестно")}</strong></div>
        </div>
      </div>
    </article>`;
  };

  Panel.prototype._renderOverviewV051 = function () {
    const device = this._selectedDeviceV051();
    if (!device) return this._empty("UPS не найдены");

    const headline = this._heroCopyV050(device);
    const freshness = this._freshnessV050(device);
    const trusted = this._connectionStatusV066(device).channel.tone === "good" && this._freshnessFlag(device) === false;
    const mode = this._mode(device);
    const onBattery = mode === "battery_mode" || this._isOn(device, "on_battery") === true;
    const reserve = this._reserveV050(device, trusted);
    const battery = this._numeric(device, "battery_capacity");
    const load = this._numeric(device, "output_load");
    const background = this._heroBackgroundV051(device);

    return `<section class="overview-v051">
      <article class="ups-hero-v051 card-v051 ${esc(headline.tone)} ${onBattery ? "battery-flow-v051" : "line-flow-v051"}" style="--hero-background-v051:url('${esc(background)}')">
        <div class="hero-head-v051">
          <div class="hero-copy-v051">
            <span>ПИТАНИЕ</span>
            <h2>${esc(headline.title)}</h2>
            <p>${esc(headline.detail)}</p>
          </div>
          <div class="freshness-v051 ${esc(freshness.tone)}">
            <ha-icon icon="${esc(freshness.icon)}"></ha-icon>
            <span>${esc(freshness.label)}</span>
          </div>
        </div>

        <div class="hero-scene-v051">
          <svg class="flow-lines-v051" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path class="line-grid-v051" d="M17 46 H35 Q41 46 41 55 H47" />
            <path class="line-output-v051" d="M53 55 H59 Q59 46 65 46 H83" />
            <path class="line-battery-v051" d="M50 91 V75" />
          </svg>
          <div class="scene-node-v051 grid" ${this._entityId(device, "input_voltage") ? `data-entity="${esc(this._entityId(device, "input_voltage"))}"` : ""}>
            <ha-icon icon="mdi:transmission-tower"></ha-icon>
            <div><span>Сеть</span><strong>${esc(this._format(device, "input_voltage"))}</strong></div>
          </div>
          <div class="scene-node-v051 load" ${this._entityId(device, "output_load") ? `data-entity="${esc(this._entityId(device, "output_load"))}"` : ""}>
            <ha-icon icon="mdi:monitor-dashboard"></ha-icon>
            <div><span>Нагрузка</span><strong>${load === null ? "—" : `${Math.round(load)} %`}</strong></div>
          </div>
          <img class="ups-art-v051" src="${UPS_ARTWORK}" alt="Stark Country 1000 ONLINE (16A)" loading="eager" decoding="async" ${this._entityId(device, "mode") ? `data-entity="${esc(this._entityId(device, "mode"))}"` : ""}>
          <div class="scene-node-v051 battery" ${this._entityId(device, "battery_capacity") ? `data-entity="${esc(this._entityId(device, "battery_capacity"))}"` : ""}>
            <ha-icon icon="mdi:battery"></ha-icon>
            <div><span>АКБ</span><strong>${battery === null ? "—" : `${Math.round(battery)} %`}</strong></div>
          </div>
        </div>

        <div class="reserve-strip-v051 ${esc(reserve.tone)}" ${this._entityId(device, "battery_capacity") ? `data-entity="${esc(this._entityId(device, "battery_capacity"))}"` : ""}>
          <ha-icon icon="${esc(reserve.icon)}"></ha-icon>
          <strong>${esc(reserve.label)}</strong>
        </div>
      </article>

      <div class="metrics-row-v051">
        ${this._metricCardV051(device, "input_voltage", "ВХОД", "mdi:power-plug", "input_frequency")}
        ${this._metricCardV051(device, "output_voltage", "ВЫХОД", "mdi:sine-wave", "output_frequency")}
        ${this._metricCardV051(device, "output_load", "НАГРУЗКА", "mdi:gauge", "output_current")}
      </div>

      ${this._renderStateSummaryV051(device, trusted, onBattery)}
    </section>`;
  };

  Panel.prototype._detailRowV051 = function (device, key, label) {
    const local = this._transportInfo(device)?.source === "local";
    if (local) {
      const fields = {ups_temperature: ["ups.temperature", "Температура ИБП · NUT"],
        firmware: ["ups.firmware", "Прошивка · NUT"], output_current: ["output.current", "Выходной ток · NUT RAW"],
        battery_remain_time: ["battery.runtime", "Автономность · оценка NUT"]};
      if (key === "data_age" || fields[key]) {
        const age = this._localObservationAge(device);
        const text = key === "data_age" ? (age === null ? "—" : this._formatDuration(age)) : this._localPanelText(device, fields[key][0]);
        return '<div class="detail-row-v051"><span>' + esc(key === "data_age" ? "Давность опроса NUT" : fields[key][1]) + '</span><strong>' + esc(text) + '</strong></div>';
      }
    }
    const entityId = this._entityId(device, key);
    if (!entityId) return "";
    return `<div class="detail-row-v051" data-entity="${esc(entityId)}"><span>${esc(label)}</span><strong>${esc(this._format(device, key))}</strong></div>`;
  };

  Panel.prototype._renderUpsV051 = function () {
    const device = this._selectedDeviceV051();
    if (!device) return this._empty("UPS не найдены");
    const trusted = this._connectionStatusV066(device).channel.tone === "good" && this._freshnessFlag(device) === false;
    const onBattery = this._mode(device) === "battery_mode" || this._isOn(device, "on_battery") === true;
    return `<section class="single-view-v051">
      <article class="detail-card-v051 card-v051">
        <div class="detail-head-v051"><div><span>ИБП</span><h2>${esc(device.name)}</h2><p>${esc(device.model || "STARK Country Online")}</p></div>${this._statePillV051(trusted ? this._modeLabel(device) : "Не подтверждено", trusted ? (this._mode(device) === "fault_mode" ? "bad" : this._mode(device) === "line_mode" ? "good" : "warn") : "unknown")}</div>
        ${this._renderStateSummaryV051(device, trusted, onBattery)}
        <h3>Рабочие параметры</h3>
        <div class="detail-list-v051">
          ${this._transportInfo(device)?.source === "local" ? this._detailRowV051(device, "battery_remain_time", "Автономность") : this._detailRowV051(device, "output_current", "Выходной ток")}
          ${this._detailRowV051(device, "ups_temperature", "Температура ИБП")}
          ${this._detailRowV051(device, "firmware", "Прошивка")}
          ${this._detailRowV051(device, "data_age", "Возраст данных")}
        </div>
      </article>
    </section>`;
  };

  Panel.prototype._renderEventsV051 = function () {
    const device = this._selectedDeviceV051();
    if (!device) return this._empty("UPS не найдены");
    const info = this._transportInfo(device);
    const cloud = info ? info.cloud_connected : this._isOn(device, "cloud_connected");
    const local = info?.source === "local" && info.local_connected === true;
    const remote = (info ? info.source === "cloud" : true) && cloud === true;
    const source = local ? "NUT" : remote ? "Облако" : "Источник не подтверждён";
    const stale = this._freshnessFlag(device);
    const mode = (local || remote) && stale === false ? this._mode(device) : null;
    const power = ["line_mode", "battery_mode", "fault_mode", "bypass_mode", "standby_mode", "shutdown_mode"].includes(mode)
      ? this._modeLabel(device) : "Не подтверждено";
    const freshness = stale === true ? "Данные устарели"
      : stale === false && (local || remote) ? "Данные актуальны" : "Свежесть не подтверждена";
    const cloudLabel = info?.connection_mode === "hybrid" ? "Облако (резерв)" : "Облако";
    const cloudStatus = info?.connection_mode === "local" || (info?.connection_mode === "hybrid" && cloud == null)
      ? "Не опрашивается" : cloud === true ? "Подключено" : cloud === false ? "Недоступно" : "Неизвестно";
    return `<section class="single-view-v051">
      <article class="events-card-v051 card-v051">
        <div class="detail-head-v051"><div><span>СОБЫТИЯ</span><h2>${esc(device.name)}</h2><p>Сейчас: ${esc(source)} · ${esc(power)} · ${esc(freshness)}</p><p>${esc(cloudLabel)}: ${esc(cloudStatus)}</p><p>Последние зарегистрированные события (время HA)</p></div></div>
        <div class="events-list-v051">
          ${this._eventRow(device, "battery_mode_events", "Режим АКБ")}
          ${this._eventRow(device, "cloud_telemetry_events", "Облако · история")}
          ${this._eventRow(device, "data_freshness_events", "Свежесть данных")}
          ${this._eventRow(device, "fault_mode_events", "Аварийный режим")}
          ${this._eventRow(device, "extended_telemetry_events", "Расширенная телеметрия · история")}
        </div>
      </article>
    </section>`;
  };

  Panel.prototype._renderHistory = function () {
    const device = this._selectedDeviceV051();
    if (!device) return this._empty("UPS не найдены");
    const items = [
      ["input_voltage", "Входное напряжение", "mdi:transmission-tower"],
      ["output_voltage", "Выходное напряжение", "mdi:sine-wave"],
      ["output_load", "Нагрузка", "mdi:gauge"],
      ["battery_capacity", this._transportInfo(device) ? "Заряд АКБ · история облака" : "Заряд АКБ", "mdi:battery"],
    ];
    return `<section class="single-view-v051"><article class="history-card history-card-v051">
      <div class="detail-head-v051"><div><span>ИСТОРИЯ</span><h2>${esc(device.name)}</h2><p>Открывается штатная история Home Assistant</p></div></div>
      <div class="history-metrics">
        ${items.map(([key, label, icon]) => {
          const entityId = this._entityId(device, key);
          return entityId ? `<button class="history-link" data-entity="${esc(entityId)}"><ha-icon icon="${esc(icon)}"></ha-icon><span>${esc(label)}</span><strong>${esc(key === "battery_capacity" && this._transportInfo(device)?.source !== "cloud" && this._transportInfo(device) ? "—" : this._format(device, key))}</strong><ha-icon icon="mdi:chart-line"></ha-icon></button>` : "";
        }).join("")}
      </div>
    </article></section>`;
  };

  Panel.prototype._renderOverview = function () {
    if (this._view === "ups") return this._renderUpsV051();
    if (this._view === "events") return this._renderEventsV051();
    if (this._view === "overview") return this._renderOverviewV051();
    return previousOverview.call(this);
  };

  Panel.prototype._installNavigationV051 = function () {
    const root = this.shadowRoot;
    const nav = root?.querySelector(".tabs.bottom-nav, .tabs");
    if (!root || !nav) return;
    nav.classList.add("bottom-nav", "bottom-nav-v051");
    nav.innerHTML = NAV_ITEMS.map(([view, icon, label]) => `<button class="tab ${this._view === view ? "active" : ""}" data-view-v051="${view}" aria-label="${esc(label)}" ${this._view === view ? 'aria-current="page"' : ""}><ha-icon icon="${icon}"></ha-icon><span>${esc(label)}</span></button>`).join("");
    nav.querySelectorAll("button[data-view-v051]").forEach((button) => {
      button.addEventListener("click", () => {
        this._view = button.dataset.viewV051;
        this._queueRender();
      });
    });
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
    this._installNavigationV051();

    if (!root.querySelector("style[data-stark-ui-v051]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV051 = "true";
      style.textContent = `
        .global-device-context { min-height: 58px !important; margin-bottom: 12px !important; padding: 2px !important; border-radius: 18px !important; }
        .global-device-context button { min-height: 54px !important; border-radius: 15px !important; font-size: 16px !important; }
        .global-device-context .device-health-dot { display: none !important; }

        .overview-v051,.single-view-v051 { width:min(100%,820px); margin:0 auto; display:grid; gap:12px; }
        .card-v051 { min-width:0; border:1px solid color-mix(in srgb,var(--divider-color) 82%,transparent); border-radius:26px; background:var(--card-background-color); box-shadow:0 9px 28px rgba(23,45,76,.065); }
        .ups-hero-v051 { position:relative; overflow:hidden; padding:16px; background-image:linear-gradient(180deg,rgba(255,255,255,.92) 0%,rgba(255,255,255,.62) 23%,rgba(255,255,255,.08) 56%,rgba(255,255,255,.18) 100%),var(--hero-background-v051); background-size:cover; background-position:center; isolation:isolate; }
        .ups-hero-v051::after { content:""; position:absolute; inset:0; z-index:-1; background:linear-gradient(90deg,rgba(235,248,255,.12),transparent 38%,rgba(235,248,255,.08)); pointer-events:none; }
        .hero-head-v051 { position:relative; z-index:6; display:flex; align-items:flex-start; justify-content:space-between; gap:10px; min-height:91px; }
        .hero-copy-v051>span { display:block; color:var(--secondary-text-color); font-size:13px; font-weight:800; letter-spacing:.13em; }
        .hero-copy-v051 h2 { margin:4px 0 0; color:var(--success-color,#2eae55); font-size:38px; line-height:.98; letter-spacing:-.045em; }
        .hero-copy-v051 p { margin:8px 0 0; color:#525a61; font-size:15px; line-height:1.2; font-weight:520; }
        .ups-hero-v051.warn .hero-copy-v051 h2 { color:var(--warning-color,#ed8b00); }
        .ups-hero-v051.bad .hero-copy-v051 h2 { color:var(--error-color,#d93b3b); }
        .ups-hero-v051.unknown .hero-copy-v051 h2 { color:var(--secondary-text-color); }
        .freshness-v051 { min-height:36px; max-width:48%; display:flex; align-items:center; gap:6px; padding:7px 10px; border:1px solid rgba(255,255,255,.86); border-radius:999px; background:rgba(255,255,255,.88); box-shadow:0 3px 12px rgba(23,45,76,.08); font-size:12px; font-weight:750; line-height:1.15; }
        .freshness-v051 ha-icon { --mdc-icon-size:20px; flex:0 0 auto; }
        .freshness-v051.good { color:var(--success-color,#2eae55); }
        .freshness-v051.warn { color:var(--warning-color,#ed8b00); }
        .freshness-v051.bad { color:var(--error-color,#d93b3b); }
        .freshness-v051.unknown { color:var(--secondary-text-color); }

        .hero-scene-v051 { position:relative; height:220px; margin:0 -12px; isolation:isolate; }
        .flow-lines-v051 { position:absolute; inset:0; z-index:2; width:100%; height:100%; pointer-events:none; filter:drop-shadow(0 0 4px rgba(58,198,255,.84)); }
        .flow-lines-v051 path { fill:none; stroke:var(--stark-line); stroke-width:1.2; stroke-linecap:round; stroke-linejoin:round; vector-effect:non-scaling-stroke; }
        .flow-lines-v051 path.line-battery-v051 { stroke:var(--success-color,#2eae55); }
        .battery-flow-v051 .line-grid-v051 { opacity:.22; stroke:var(--secondary-text-color); filter:none; }
        .battery-flow-v051 .line-battery-v051 { stroke:var(--warning-color,#ed8b00); }
        .ups-art-v051 { position:absolute; z-index:3; left:50%; bottom:25px; width:min(39%,190px); max-height:83%; object-fit:contain; transform:translateX(-50%); filter:drop-shadow(0 11px 12px rgba(15,27,38,.28)); }
        .scene-node-v051 { position:absolute; z-index:4; min-width:104px; min-height:62px; display:flex; align-items:center; gap:7px; padding:8px 10px; border:1px solid rgba(255,255,255,.88); border-radius:17px; background:rgba(255,255,255,.92); box-shadow:0 7px 20px rgba(23,45,76,.10); color:#15191d; backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); }
        .scene-node-v051.grid { left:0; top:38%; }
        .scene-node-v051.load { right:0; top:38%; }
        .scene-node-v051.battery { left:50%; bottom:-1px; min-width:122px; transform:translateX(-50%); }
        .scene-node-v051 ha-icon { --mdc-icon-size:25px; color:var(--primary-color); flex:0 0 auto; }
        .scene-node-v051.battery ha-icon { color:var(--success-color,#2eae55); }
        .battery-flow-v051 .scene-node-v051.battery ha-icon { color:var(--warning-color,#ed8b00); }
        .scene-node-v051 span,.scene-node-v051 strong { display:block; }
        .scene-node-v051 span { color:#606970; font-size:13px; line-height:1.1; }
        .scene-node-v051 strong { margin-top:3px; color:#171b1f; font-size:16px; line-height:1.05; }
        .reserve-strip-v051 { position:relative; z-index:6; min-height:49px; display:flex; align-items:center; gap:10px; padding:8px 14px; border:1px solid color-mix(in srgb,var(--primary-color) 28%,transparent); border-radius:17px; background:rgba(243,251,255,.94); color:var(--primary-color); }
        .reserve-strip-v051 ha-icon { --mdc-icon-size:25px; }
        .reserve-strip-v051 strong { font-size:15px; line-height:1.15; }
        .reserve-strip-v051.warn { color:var(--warning-color,#ed8b00); border-color:color-mix(in srgb,var(--warning-color,#ed8b00) 30%,transparent); }
        .reserve-strip-v051.bad { color:var(--error-color,#d93b3b); border-color:color-mix(in srgb,var(--error-color,#d93b3b) 30%,transparent); }
        .reserve-strip-v051.unknown { color:var(--secondary-text-color); border-color:var(--divider-color); }

        .metrics-row-v051 { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; }
        .metric-card-v051 { min-width:0; min-height:92px; display:flex; align-items:flex-start; gap:8px; padding:11px; border:1px solid var(--divider-color); border-radius:21px; background:var(--card-background-color); box-shadow:0 5px 18px rgba(23,45,76,.05); }
        .metric-icon-v051 { width:39px; height:39px; flex:0 0 39px; display:grid; place-items:center; border-radius:50%; background:var(--stark-ice); color:var(--primary-color); }
        .metric-icon-v051 ha-icon { --mdc-icon-size:23px; }
        .metric-copy-v051 { min-width:0; padding-top:2px; }
        .metric-copy-v051 span,.metric-copy-v051 strong,.metric-copy-v051 small { display:block; }
        .metric-copy-v051 span { color:var(--secondary-text-color); font-size:12px; font-weight:800; line-height:1.1; }
        .metric-copy-v051 strong { margin-top:5px; color:var(--primary-text-color); font-size:19px; line-height:1; letter-spacing:-.02em; overflow-wrap:anywhere; }
        .metric-copy-v051 small { margin-top:7px; color:var(--secondary-text-color); font-size:12px; line-height:1.1; overflow-wrap:anywhere; }

        .state-card-v051 { padding:14px; }
        .state-card-v051 h3 { margin:0 0 10px; font-size:22px; line-height:1.1; }
        .state-row-v051 { padding:11px 12px; border:1px solid var(--divider-color); border-radius:18px; }
        .state-row-v051+.state-row-v051 { margin-top:9px; }
        .state-row-v051.line { border-color:color-mix(in srgb,var(--primary-color) 38%,var(--divider-color)); background:color-mix(in srgb,var(--primary-color) 3%,var(--card-background-color)); }
        .state-row-head-v051 { display:flex; align-items:center; justify-content:space-between; gap:9px; }
        .state-row-head-v051>div { min-width:0; display:flex; align-items:center; gap:7px; }
        .state-row-head-v051 ha-icon { --mdc-icon-size:22px; color:var(--primary-color); }
        .state-row-v051.battery .state-row-head-v051 ha-icon { color:var(--success-color,#2eae55); }
        .state-row-head-v051 strong { font-size:15px; line-height:1.15; }
        .state-pill-v051 { flex:0 0 auto; padding:6px 9px; border-radius:999px; font-size:12px; font-weight:750; white-space:nowrap; }
        .state-pill-v051.good { color:var(--success-color,#2eae55); background:color-mix(in srgb,var(--success-color,#2eae55) 10%,transparent); }
        .state-pill-v051.warn { color:var(--warning-color,#ed8b00); background:color-mix(in srgb,var(--warning-color,#ed8b00) 10%,transparent); }
        .state-pill-v051.bad { color:var(--error-color,#d93b3b); background:color-mix(in srgb,var(--error-color,#d93b3b) 10%,transparent); }
        .state-pill-v051.unknown { color:var(--secondary-text-color); background:color-mix(in srgb,var(--secondary-text-color) 9%,transparent); }
        .state-values-v051 { display:grid; margin-top:10px; }
        .state-values-v051.four { grid-template-columns:repeat(4,minmax(0,1fr)); }
        .state-values-v051.three { grid-template-columns:repeat(3,minmax(0,1fr)); }
        .state-values-v051>div { min-width:0; padding:0 8px; border-left:1px solid var(--divider-color); }
        .state-values-v051>div:first-child { padding-left:0; border-left:0; }
        .state-values-v051>div:last-child { padding-right:0; }
        .state-values-v051 span,.state-values-v051 strong { display:block; }
        .state-values-v051 span { color:var(--secondary-text-color); font-size:11px; line-height:1.1; }
        .state-values-v051 strong { margin-top:4px; color:var(--primary-text-color); font-size:14px; line-height:1.15; overflow-wrap:anywhere; }
        .state-values-v051 .tone-good { color:var(--success-color,#2eae55); }
        .state-values-v051 .tone-warn { color:var(--warning-color,#ed8b00); }
        .state-values-v051 .tone-bad { color:var(--error-color,#d93b3b); }
        .state-values-v051 .tone-unknown { color:var(--secondary-text-color); }

        .detail-card-v051,.events-card-v051 { padding:16px; }
        .detail-card-v051 .state-card-v051 { margin:14px 0; box-shadow:none; }
        .detail-head-v051 { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
        .detail-head-v051>div>span { color:var(--secondary-text-color); font-size:12px; font-weight:800; letter-spacing:.1em; }
        .detail-head-v051 h2 { margin:4px 0 0; font-size:24px; }
        .detail-head-v051 p { margin:5px 0 0; color:var(--secondary-text-color); font-size:13px; line-height:1.3; }
        .detail-card-v051>h3 { margin:16px 0 7px; color:var(--secondary-text-color); font-size:14px; }
        .detail-list-v051 { border-top:1px solid var(--divider-color); }
        .detail-row-v051 { min-height:47px; display:flex; align-items:center; justify-content:space-between; gap:12px; border-bottom:1px solid var(--divider-color); }
        .detail-row-v051 span { color:var(--secondary-text-color); font-size:13px; }
        .detail-row-v051 strong { font-size:13px; text-align:right; }
        .events-list-v051 { margin-top:15px; }
        .events-list-v051 .event-row { min-height:58px !important; }
        .history-card-v051 { padding:16px !important; }
        .history-card-v051 .history-metrics { margin-top:14px; }

        .tabs.bottom-nav-v051 { grid-template-columns:repeat(5,minmax(0,1fr)) !important; gap:1px !important; }
        .bottom-nav-v051 .tab { min-height:60px !important; padding:5px 1px !important; border-radius:13px !important; font-size:12px !important; }
        .bottom-nav-v051 .tab ha-icon { --mdc-icon-size:24px !important; }

        @media (max-width:430px) {
          .app { padding-left:max(10px,env(safe-area-inset-left)) !important; padding-right:max(10px,env(safe-area-inset-right)) !important; }
          .app-header { min-height:68px !important; margin-bottom:8px !important; }
          .app-header h1 { font-size:21px !important; }
          .subtitle { font-size:12px !important; }
          .global-device-context { min-height:55px !important; margin-bottom:10px !important; }
          .global-device-context button { min-height:51px !important; font-size:15px !important; }
          .ups-hero-v051 { padding:14px; border-radius:23px; }
          .hero-head-v051 { min-height:86px; }
          .hero-copy-v051 h2 { font-size:35px; }
          .hero-copy-v051 p { font-size:14px; }
          .freshness-v051 { max-width:47%; padding:6px 8px; font-size:11px; }
          .hero-scene-v051 { height:205px; margin:0 -10px; }
          .ups-art-v051 { width:41%; bottom:22px; }
          .scene-node-v051 { min-width:96px; min-height:58px; padding:7px 8px; }
          .scene-node-v051 span { font-size:12px; }
          .scene-node-v051 strong { font-size:15px; }
          .scene-node-v051 ha-icon { --mdc-icon-size:22px; }
          .scene-node-v051.battery { min-width:112px; }
          .reserve-strip-v051 { min-height:46px; padding:7px 11px; }
          .reserve-strip-v051 strong { font-size:14px; }
          .metric-card-v051 { min-height:88px; padding:9px; flex-direction:column; gap:6px; }
          .metric-icon-v051 { width:35px; height:35px; flex-basis:35px; }
          .metric-copy-v051 strong { font-size:17px; }
          .metric-copy-v051 small { margin-top:5px; }
          .state-card-v051 { padding:12px; }
          .state-card-v051 h3 { font-size:20px; }
          .state-row-v051 { padding:10px; }
          .state-row-head-v051 strong { font-size:14px; }
          .state-pill-v051 { font-size:11px; }
          .state-values-v051>div { padding-left:5px; padding-right:5px; }
          .state-values-v051 span { font-size:10px; }
          .state-values-v051 strong { font-size:12px; }
        }
        @media (max-width:370px) {
          .freshness-v051 { max-width:45%; }
          .scene-node-v051 { min-width:87px; }
          .scene-node-v051 ha-icon { display:none; }
          .bottom-nav-v051 .tab { font-size:10px !important; }
        }
        @media (min-width:760px) {
          .hero-scene-v051 { height:330px; }
          .ups-art-v051 { width:min(34%,250px); }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v051.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v052.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.5.2";

if (Panel && !Panel.prototype.__starkUiV052) {
  Panel.prototype.__starkUiV052 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    if (!root.querySelector("style[data-stark-ui-v052]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV052 = "true";
      style.textContent = `
        /* UI 0.5.2: field alignment with the accepted iPhone target. */
        :host { margin-top:0 !important; padding-top:0 !important; }
        .app { padding-top:2px !important; }
        .app-header {
          min-height:62px !important;
          margin:0 0 6px !important;
          padding:2px 0 3px !important;
        }
        .global-device-context {
          min-height:48px !important;
          margin-bottom:8px !important;
          padding:2px !important;
          border-radius:17px !important;
        }
        .global-device-context button {
          min-height:44px !important;
          padding:5px 8px !important;
          border-radius:14px !important;
          font-size:15px !important;
        }

        .ups-hero-v051 {
          background-image:
            linear-gradient(180deg,rgba(255,255,255,.82) 0%,rgba(255,255,255,.46) 24%,rgba(255,255,255,.02) 58%,rgba(255,255,255,.10) 100%),
            var(--hero-background-v051) !important;
        }
        .hero-head-v051 { min-height:82px !important; }
        .hero-copy-v051 p { white-space:nowrap; }
        .freshness-v051 {
          width:auto !important;
          max-width:none !important;
          flex:0 0 auto;
          padding:6px 9px !important;
          white-space:nowrap;
        }
        .freshness-v051 span { white-space:nowrap; }
        .hero-scene-v051 { height:225px !important; }
        .flow-lines-v051 {
          filter:drop-shadow(0 0 5px rgba(30,188,255,.98)) drop-shadow(0 0 2px rgba(255,255,255,.95)) !important;
        }
        .flow-lines-v051 path { stroke-width:1.55 !important; }
        .ups-art-v051 {
          width:min(46%,205px) !important;
          max-height:78% !important;
          bottom:62px !important;
        }
        .scene-node-v051.grid,.scene-node-v051.load { top:41% !important; }
        .scene-node-v051.battery { bottom:-7px !important; }

        .metric-card-v051 {
          min-height:76px !important;
          flex-direction:row !important;
          align-items:center !important;
          gap:7px !important;
          padding:8px !important;
          border-radius:19px !important;
        }
        .metric-icon-v051 {
          width:36px !important;
          height:36px !important;
          flex:0 0 36px !important;
        }
        .metric-copy-v051 { padding-top:0 !important; }
        .metric-copy-v051 span { font-size:11px !important; }
        .metric-copy-v051 strong { margin-top:4px !important; font-size:17px !important; }
        .metric-copy-v051 small { margin-top:4px !important; font-size:11px !important; }

        .state-card-v051 { padding:10px !important; }
        .state-card-v051 h3 { margin-bottom:8px !important; font-size:18px !important; }
        .state-row-v051 { padding:9px !important; border-radius:16px !important; }
        .state-row-v051+.state-row-v051 { margin-top:7px !important; }
        .state-row-head-v051 strong { font-size:14px !important; }
        .state-values-v051 { margin-top:8px !important; }
        .state-values-v051 span { font-size:11px !important; }
        .state-values-v051 strong { font-size:12px !important; }

        .tabs.bottom-nav-v051 {
          padding-top:4px !important;
          padding-bottom:calc(4px + env(safe-area-inset-bottom)) !important;
        }
        .bottom-nav-v051 .tab {
          min-height:52px !important;
          padding:3px 1px !important;
          font-size:12px !important;
        }
        .bottom-nav-v051 .tab ha-icon { --mdc-icon-size:22px !important; }

        @media (max-width:430px) {
          .app-header { min-height:60px !important; }
          .hero-copy-v051 h2 { font-size:35px !important; }
          .hero-copy-v051 p { font-size:13px !important; }
          .freshness-v051 { min-height:34px !important; font-size:11px !important; }
          .freshness-v051 ha-icon { --mdc-icon-size:18px !important; }
          .hero-scene-v051 { margin-left:-10px !important; margin-right:-10px !important; }
          .scene-node-v051 { min-width:94px !important; min-height:56px !important; }
        }
        @media (max-width:370px) {
          .hero-copy-v051 p { white-space:normal; }
          .freshness-v051 { padding-left:7px !important; padding-right:7px !important; }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v052.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v053.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.5.3";

if (Panel && !Panel.prototype.__starkUiV053) {
  Panel.prototype.__starkUiV053 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    if (!root.querySelector("style[data-stark-ui-v053]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV053 = "true";
      style.textContent = `
        /*
         * UI 0.5.3: keep the panel header below the iOS Dynamic Island.
         * panel_custom already owns the Home Assistant shell; only this
         * integration panel consumes the remaining top safe-area inset.
         */
        :host {
          --stark-safe-top-v053:
            max(
              10px,
              var(
                --safe-area-inset-top,
                env(safe-area-inset-top, 0px)
              )
            );
          margin-top:0 !important;
          padding-top:0 !important;
        }
        .app {
          padding-top:var(--stark-safe-top-v053) !important;
        }
        .app-header {
          margin-top:0 !important;
        }

        @media (display-mode:browser) and (min-width:760px) {
          :host { --stark-safe-top-v053:10px; }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v053.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v054.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.5.4";
const PARENT_ROUTE = "/dashboard-infrastructure/overview";
const MIN_SCALE = 0.75;
const MAX_SCALE = 2;
const SCALE_STEP = 0.1;

function clampScale(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, number));
}

function touchDistance(first, second) {
  return Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY);
}

function touchMidpoint(first, second, viewport) {
  const rect = viewport.getBoundingClientRect();
  return {
    x: (first.clientX + second.clientX) / 2 - rect.left,
    y: (first.clientY + second.clientY) / 2 - rect.top,
  };
}

if (Panel && !Panel.prototype.__starkUiV054) {
  Panel.prototype.__starkUiV054 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._zoomStorageKeyV054 = function () {
    const deviceId = this._selectedUpsId?.() || this._diagnosticDeviceId || this._devices?.[0]?.id || "default";
    return `nikas:specialized-panel:stark-solarpower:zoom:${deviceId}`;
  };

  Panel.prototype._loadZoomV054 = function () {
    const key = this._zoomStorageKeyV054();
    if (this.__starkZoomKeyV054 === key && Number.isFinite(this.__starkZoomV054)) {
      return clampScale(this.__starkZoomV054);
    }
    this.__starkZoomKeyV054 = key;
    try {
      this.__starkZoomV054 = clampScale(window.localStorage.getItem(key) || 1);
    } catch (_error) {
      this.__starkZoomV054 = 1;
    }
    return this.__starkZoomV054;
  };

  Panel.prototype._storeZoomV054 = function () {
    try {
      window.localStorage.setItem(this._zoomStorageKeyV054(), String(clampScale(this.__starkZoomV054)));
    } catch (_error) {
      // Private browsing/storage policy must never make the panel unusable.
    }
  };

  Panel.prototype._installBackV054 = function () {
    const root = this.shadowRoot;
    const oldControl = root?.querySelector(".app-header .back, .app-header .menu-trigger-v041");
    if (!root || !oldControl) return;

    const back = oldControl.cloneNode(true);
    back.classList.remove("menu-trigger-v041");
    back.classList.add("back", "shell-back-v054");
    back.setAttribute("aria-label", "Назад к инфраструктуре");
    back.setAttribute("title", "Назад к инфраструктуре");
    back.removeAttribute("aria-expanded");
    back.innerHTML = '<ha-icon icon="mdi:arrow-left"></ha-icon>';
    oldControl.replaceWith(back);
    back.addEventListener("click", () => {
      this._menuOpen = false;
      if (typeof this._navigateTo === "function") this._navigateTo(PARENT_ROUTE);
      else {
        window.history.pushState(null, "", PARENT_ROUTE);
        window.dispatchEvent(new Event("location-changed"));
      }
    });

    root.querySelectorAll(".menu-backdrop-v041,.menu-drawer-v041").forEach((node) => node.remove());
  };

  Panel.prototype._installZoomV054 = function () {
    const root = this.shadowRoot;
    const app = root?.querySelector("main.app");
    const header = app?.querySelector(":scope > .app-header");
    const selector = app?.querySelector(":scope > .global-device-context");
    const nav = app?.querySelector(":scope > .tabs.bottom-nav, :scope > .tabs");
    if (!root || !app || !header || !nav) return;

    const toolbar = document.createElement("div");
    toolbar.className = "zoom-toolbar-v054";
    toolbar.setAttribute("aria-label", "Масштаб рабочей области");
    toolbar.innerHTML = `
      <span class="zoom-label-v054">Масштаб</span>
      <div class="zoom-controls-v054">
        <button type="button" data-zoom-out aria-label="Уменьшить масштаб">−</button>
        <button type="button" class="zoom-value-v054" data-zoom-reset aria-label="Сбросить масштаб до 100%">100%</button>
        <button type="button" data-zoom-in aria-label="Увеличить масштаб">+</button>
      </div>`;

    const viewport = document.createElement("section");
    viewport.className = "zoom-viewport-v054";
    viewport.setAttribute("aria-label", "Рабочая область Stark SolarPower");
    const content = document.createElement("div");
    content.className = "zoom-content-v054";
    viewport.append(content);

    const excluded = new Set([header, selector, nav]);
    Array.from(app.children).forEach((child) => {
      if (!excluded.has(child)) content.append(child);
    });

    const anchor = selector || header;
    anchor.insertAdjacentElement("afterend", toolbar);
    toolbar.insertAdjacentElement("afterend", viewport);
    app.append(nav);

    const value = toolbar.querySelector(".zoom-value-v054");
    const applyScale = (nextScale, focalPoint = null, persist = false) => {
      const previousScale = clampScale(this.__starkZoomV054 || 1);
      const scale = clampScale(nextScale);
      const point = focalPoint || {
        x: viewport.clientWidth / 2,
        y: viewport.clientHeight / 2,
      };
      const contentX = (viewport.scrollLeft + point.x) / previousScale;
      const contentY = (viewport.scrollTop + point.y) / previousScale;

      this.__starkZoomV054 = scale;
      content.style.zoom = String(scale);
      value.textContent = `${Math.round(scale * 100)}%`;
      value.setAttribute("aria-label", `Масштаб ${Math.round(scale * 100)}%. Сбросить до 100%`);

      requestAnimationFrame(() => {
        viewport.scrollLeft = Math.max(0, contentX * scale - point.x);
        viewport.scrollTop = Math.max(0, contentY * scale - point.y);
      });
      if (persist) this._storeZoomV054();
    };

    applyScale(this._loadZoomV054());

    toolbar.querySelector("[data-zoom-out]")?.addEventListener("click", () => {
      applyScale(this.__starkZoomV054 - SCALE_STEP, null, true);
    });
    toolbar.querySelector("[data-zoom-in]")?.addEventListener("click", () => {
      applyScale(this.__starkZoomV054 + SCALE_STEP, null, true);
    });
    toolbar.querySelector("[data-zoom-reset]")?.addEventListener("click", () => {
      applyScale(1, { x: 0, y: 0 }, true);
    });

    let pinch = null;
    viewport.addEventListener("touchstart", (event) => {
      if (event.touches.length !== 2) return;
      const [first, second] = event.touches;
      const midpoint = touchMidpoint(first, second, viewport);
      const scale = clampScale(this.__starkZoomV054 || 1);
      pinch = {
        distance: Math.max(1, touchDistance(first, second)),
        scale,
        contentX: (viewport.scrollLeft + midpoint.x) / scale,
        contentY: (viewport.scrollTop + midpoint.y) / scale,
      };
      event.preventDefault();
    }, { passive: false });

    viewport.addEventListener("touchmove", (event) => {
      if (!pinch || event.touches.length !== 2) return;
      const [first, second] = event.touches;
      const midpoint = touchMidpoint(first, second, viewport);
      const scale = clampScale(pinch.scale * touchDistance(first, second) / pinch.distance);
      this.__starkZoomV054 = scale;
      content.style.zoom = String(scale);
      value.textContent = `${Math.round(scale * 100)}%`;
      viewport.scrollLeft = Math.max(0, pinch.contentX * scale - midpoint.x);
      viewport.scrollTop = Math.max(0, pinch.contentY * scale - midpoint.y);
      event.preventDefault();
    }, { passive: false });

    const finishPinch = () => {
      if (!pinch) return;
      pinch = null;
      this._storeZoomV054();
      value.setAttribute("aria-label", `Масштаб ${Math.round(this.__starkZoomV054 * 100)}%. Сбросить до 100%`);
    };
    viewport.addEventListener("touchend", finishPinch, { passive: true });
    viewport.addEventListener("touchcancel", finishPinch, { passive: true });
  };

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    this._installBackV054();
    this._installZoomV054();

    if (!root.querySelector("style[data-stark-ui-v054]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV054 = "true";
      style.textContent = `
        /* Shared specialized-panel shell: native chrome around one zoomable work viewport. */
        .app-header { padding-top:5px !important; }
        .shell-back-v054 { color:var(--primary-text-color) !important; }
        .zoom-toolbar-v054 {
          width:min(100%,820px);
          min-height:44px;
          margin:0 auto 8px;
          display:flex;
          align-items:center;
          justify-content:flex-end;
          gap:10px;
          color:var(--secondary-text-color);
        }
        .zoom-label-v054 { font-size:12px; font-weight:700; letter-spacing:.02em; }
        .zoom-controls-v054 {
          display:grid;
          grid-template-columns:44px 66px 44px;
          min-height:44px;
          overflow:hidden;
          border:1px solid var(--divider-color);
          border-radius:15px;
          background:var(--card-background-color);
          box-shadow:0 4px 14px rgba(23,45,76,.06);
        }
        .zoom-controls-v054 button {
          min-width:44px;
          min-height:44px;
          padding:0;
          border:0;
          border-right:1px solid var(--divider-color);
          border-radius:0;
          background:transparent;
          color:var(--primary-text-color);
          font:inherit;
          font-size:22px;
          font-weight:700;
          line-height:1;
          -webkit-tap-highlight-color:transparent;
        }
        .zoom-controls-v054 button:last-child { border-right:0; }
        .zoom-controls-v054 button:active { background:var(--stark-ice); }
        .zoom-controls-v054 .zoom-value-v054 {
          color:var(--primary-color);
          font-size:13px;
          font-variant-numeric:tabular-nums;
        }
        .zoom-viewport-v054 {
          width:100%;
          max-width:100%;
          min-height:180px;
          max-height:calc(100dvh - 242px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
          overflow:auto;
          overscroll-behavior:contain;
          touch-action:pan-x pan-y;
          -webkit-overflow-scrolling:touch;
        }
        .zoom-content-v054 {
          width:100%;
          min-width:100%;
          transform-origin:0 0;
        }
        .zoom-content-v054 > :last-child { margin-bottom:8px; }

        @media (max-width:430px) {
          .zoom-toolbar-v054 { min-height:40px; margin-bottom:7px; }
          .zoom-label-v054 { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
          .zoom-controls-v054 { grid-template-columns:42px 62px 42px; min-height:42px; }
          .zoom-controls-v054 button { min-width:42px; min-height:42px; }
          .zoom-viewport-v054 {
            max-height:calc(100dvh - 228px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
          }
        }
        @media (min-width:760px) {
          .zoom-viewport-v054 { max-height:calc(100dvh - 238px); }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v054.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v055.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.5.5";
const MIN_SCALE = 0.75;
const MAX_SCALE = 2;

function clampScale(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, number));
}

function touchDistance(first, second) {
  return Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY);
}

function touchMidpoint(first, second, viewport) {
  const rect = viewport.getBoundingClientRect();
  return {
    x: (first.clientX + second.clientX) / 2 - rect.left,
    y: (first.clientY + second.clientY) / 2 - rect.top,
  };
}

if (Panel && !Panel.prototype.__starkUiV055) {
  Panel.prototype.__starkUiV055 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._removeZoomShellsV055 = function () {
    const app = this.shadowRoot?.querySelector("main.app");
    if (!app) return;

    // UI 0.5.4 could wrap an already-rendered work viewport again when an
    // optimized HA state update skipped the base innerHTML replacement.
    // Unwrap from the deepest viewport outward and rebuild exactly one shell.
    const wrappers = Array.from(
      app.querySelectorAll(".zoom-viewport-v054, .zoom-viewport-v055")
    ).reverse();

    wrappers.forEach((viewport) => {
      const content = viewport.querySelector(
        ":scope > .zoom-content-v054, :scope > .zoom-content-v055"
      );
      if (content) {
        while (content.firstChild) viewport.before(content.firstChild);
      }
      viewport.remove();
    });

    app.querySelectorAll(".zoom-toolbar-v054").forEach((toolbar) => toolbar.remove());
  };

  Panel.prototype._installPinchViewportV055 = function () {
    const root = this.shadowRoot;
    const app = root?.querySelector("main.app");
    const header = app?.querySelector(":scope > .app-header");
    const selector = app?.querySelector(":scope > .global-device-context");
    const nav = app?.querySelector(":scope > .tabs.bottom-nav, :scope > .tabs");
    if (!root || !app || !header || !nav) return;

    const viewport = document.createElement("section");
    viewport.className = "zoom-viewport-v055";
    viewport.setAttribute("aria-label", "Рабочая область Stark SolarPower. Масштабирование двумя пальцами");
    const content = document.createElement("div");
    content.className = "zoom-content-v055";
    viewport.append(content);

    const excluded = new Set([header, selector, nav]);
    Array.from(app.children).forEach((child) => {
      if (!excluded.has(child)) content.append(child);
    });

    const anchor = selector || header;
    anchor.insertAdjacentElement("afterend", viewport);
    app.append(nav);

    const initialScale = clampScale(this._loadZoomV054?.() || this.__starkZoomV054 || 1);
    this.__starkZoomV054 = initialScale;
    content.style.zoom = String(initialScale);

    let pinch = null;
    viewport.addEventListener("touchstart", (event) => {
      if (event.touches.length !== 2) return;
      const [first, second] = event.touches;
      const midpoint = touchMidpoint(first, second, viewport);
      const scale = clampScale(this.__starkZoomV054 || 1);
      pinch = {
        distance: Math.max(1, touchDistance(first, second)),
        scale,
        contentX: (viewport.scrollLeft + midpoint.x) / scale,
        contentY: (viewport.scrollTop + midpoint.y) / scale,
      };
      event.preventDefault();
    }, { passive: false });

    viewport.addEventListener("touchmove", (event) => {
      if (!pinch || event.touches.length !== 2) return;
      const [first, second] = event.touches;
      const midpoint = touchMidpoint(first, second, viewport);
      const scale = clampScale(pinch.scale * touchDistance(first, second) / pinch.distance);
      this.__starkZoomV054 = scale;
      content.style.zoom = String(scale);
      viewport.scrollLeft = Math.max(0, pinch.contentX * scale - midpoint.x);
      viewport.scrollTop = Math.max(0, pinch.contentY * scale - midpoint.y);
      event.preventDefault();
    }, { passive: false });

    const finishPinch = () => {
      if (!pinch) return;
      pinch = null;
      this._storeZoomV054?.();
    };
    viewport.addEventListener("touchend", finishPinch, { passive: true });
    viewport.addEventListener("touchcancel", finishPinch, { passive: true });
  };

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    this._removeZoomShellsV055();
    this._installPinchViewportV055();

    if (!root.querySelector("style[data-stark-ui-v055]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV055 = "true";
      style.textContent = `
        /* UI 0.5.5: gesture-only zoom, exactly one work viewport. */
        .zoom-toolbar-v054 { display:none !important; }
        .zoom-viewport-v055 {
          width:100%;
          max-width:100%;
          min-height:180px;
          max-height:calc(100dvh - 188px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
          overflow:auto;
          overscroll-behavior:contain;
          touch-action:pan-x pan-y;
          -webkit-overflow-scrolling:touch;
        }
        .zoom-content-v055 {
          width:100%;
          min-width:100%;
          transform-origin:0 0;
        }
        .zoom-content-v055 > :last-child { margin-bottom:8px; }

        @media (max-width:430px) {
          .zoom-viewport-v055 {
            max-height:calc(100dvh - 180px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
          }
        }
        @media (min-width:760px) {
          .zoom-viewport-v055 { max-height:calc(100dvh - 188px); }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v055.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v056.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.5.6";
const SNAP_MIN = 0.97;
const SNAP_MAX = 1.03;
const DOUBLE_TAP_DELAY_MS = 360;
const TAP_DURATION_MS = 280;
const TAP_MOVE_PX = 14;

function midpoint(first, second) {
  return {
    x: (first.clientX + second.clientX) / 2,
    y: (first.clientY + second.clientY) / 2,
  };
}

function pointDistance(first, second) {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

if (Panel && !Panel.prototype.__starkUiV056) {
  Panel.prototype.__starkUiV056 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._installSystemMenuV056 = function () {
    const root = this.shadowRoot;
    const oldControl = root?.querySelector(
      ".app-header .shell-back-v054, .app-header .back, .app-header .menu-trigger-v041"
    );
    if (!root || !oldControl) return;

    const menu = oldControl.cloneNode(true);
    menu.classList.remove("shell-back-v054", "back", "menu-trigger-v041");
    menu.classList.add("system-menu-v056");
    menu.setAttribute("aria-label", "Открыть меню Home Assistant");
    menu.setAttribute("title", "Меню Home Assistant");
    menu.removeAttribute("aria-expanded");
    menu.innerHTML = '<ha-icon icon="mdi:menu"></ha-icon>';
    oldControl.replaceWith(menu);

    menu.addEventListener("click", () => {
      this.dispatchEvent(new CustomEvent("hass-toggle-menu", {
        bubbles: true,
        composed: true,
      }));
    });
  };

  Panel.prototype._showZoomResetV056 = function (viewport) {
    let toast = viewport.querySelector(":scope > .zoom-reset-toast-v056");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "zoom-reset-toast-v056";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      viewport.prepend(toast);
    }
    toast.textContent = "Масштаб 100%";
    toast.classList.remove("visible");
    requestAnimationFrame(() => toast.classList.add("visible"));
    window.clearTimeout(this.__starkZoomToastTimerV056);
    this.__starkZoomToastTimerV056 = window.setTimeout(() => {
      toast?.classList.remove("visible");
    }, 1100);
  };

  Panel.prototype._resetZoomV056 = function (viewport, content, notify = true) {
    this.__starkZoomV054 = 1;
    content.style.zoom = "1";
    viewport.scrollTo({ left: 0, top: 0, behavior: "smooth" });
    this._storeZoomV054?.();
    if (notify) this._showZoomResetV056(viewport);
  };

  Panel.prototype._installZoomResetV056 = function () {
    const viewport = this.shadowRoot?.querySelector(".zoom-viewport-v055");
    const content = viewport?.querySelector(":scope > .zoom-content-v055");
    if (!viewport || !content) return;

    let gesture = null;
    viewport.addEventListener("touchstart", (event) => {
      if (event.touches.length !== 2) return;
      const [first, second] = event.touches;
      gesture = {
        startedAt: performance.now(),
        midpoint: midpoint(first, second),
        distance: Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY),
        moved: false,
      };
    }, { passive: true });

    viewport.addEventListener("touchmove", (event) => {
      if (!gesture || event.touches.length !== 2) return;
      const [first, second] = event.touches;
      const currentMidpoint = midpoint(first, second);
      const currentDistance = Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY);
      if (
        pointDistance(gesture.midpoint, currentMidpoint) > TAP_MOVE_PX ||
        Math.abs(currentDistance - gesture.distance) > TAP_MOVE_PX
      ) {
        gesture.moved = true;
      }
    }, { passive: true });

    const finishGesture = (event) => {
      if (!gesture || event.touches.length !== 0) return;
      const completed = gesture;
      gesture = null;
      const now = performance.now();
      const scale = Number(this.__starkZoomV054 || 1);

      if (scale >= SNAP_MIN && scale <= SNAP_MAX && scale !== 1) {
        this._resetZoomV056(viewport, content, true);
      }

      const isTwoFingerTap = !completed.moved && now - completed.startedAt <= TAP_DURATION_MS;
      if (!isTwoFingerTap) {
        this.__starkLastTwoFingerTapV056 = null;
        return;
      }

      const previousTap = this.__starkLastTwoFingerTapV056;
      if (
        previousTap &&
        now - previousTap.at <= DOUBLE_TAP_DELAY_MS &&
        pointDistance(previousTap.midpoint, completed.midpoint) <= 48
      ) {
        this.__starkLastTwoFingerTapV056 = null;
        this._resetZoomV056(viewport, content, true);
        return;
      }

      this.__starkLastTwoFingerTapV056 = { at: now, midpoint: completed.midpoint };
    };

    viewport.addEventListener("touchend", finishGesture, { passive: true });
    viewport.addEventListener("touchcancel", () => {
      gesture = null;
      this.__starkLastTwoFingerTapV056 = null;
    }, { passive: true });
  };

  Panel.prototype._strengthenBatteryLineV056 = function () {
    const line = this.shadowRoot?.querySelector(".flow-lines-v051 .line-battery-v051");
    if (!line) return;
    // Continue beneath both endpoint cards so the visible gap never looks
    // disconnected when responsive geometry or user zoom changes.
    line.setAttribute("d", "M50 97 V62");
  };

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    this._installSystemMenuV056();
    this._installZoomResetV056();
    this._strengthenBatteryLineV056();

    if (!root.querySelector("style[data-stark-ui-v056]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV056 = "true";
      style.textContent = `
        /* UI 0.5.6: native HA menu, gesture reset and continuous battery path. */
        .system-menu-v056 {
          grid-column:1 !important;
          justify-self:start !important;
          width:44px !important;
          min-width:44px !important;
          height:44px !important;
          min-height:44px !important;
          display:grid !important;
          place-items:center !important;
          padding:0 !important;
          border:1px solid color-mix(in srgb,var(--divider-color) 72%,transparent) !important;
          border-radius:16px !important;
          background:var(--card-background-color) !important;
          color:var(--primary-text-color) !important;
          box-shadow:0 7px 20px rgba(23,45,76,.08) !important;
        }
        .system-menu-v056 ha-icon { --mdc-icon-size:25px !important; }
        .zoom-viewport-v055 { position:relative; }
        .zoom-reset-toast-v056 {
          position:sticky;
          top:10px;
          z-index:30;
          width:max-content;
          max-width:calc(100% - 24px);
          margin:0 12px -36px auto;
          padding:8px 12px;
          border:1px solid color-mix(in srgb,var(--primary-color) 22%,transparent);
          border-radius:999px;
          background:color-mix(in srgb,var(--card-background-color) 92%,transparent);
          color:var(--primary-color);
          box-shadow:0 5px 18px rgba(23,45,76,.12);
          font-size:13px;
          font-weight:750;
          pointer-events:none;
          opacity:0;
          transform:translateY(-6px);
          transition:opacity .16s ease,transform .16s ease;
          backdrop-filter:blur(10px);
          -webkit-backdrop-filter:blur(10px);
        }
        .zoom-reset-toast-v056.visible { opacity:1; transform:translateY(0); }
        .flow-lines-v051 path.line-battery-v051 {
          opacity:1 !important;
          stroke-width:2.15 !important;
          filter:drop-shadow(0 0 5px var(--success-color,#2eae55)) drop-shadow(0 0 2px rgba(255,255,255,.95));
        }
        .battery-flow-v051 .flow-lines-v051 path.line-battery-v051 {
          filter:drop-shadow(0 0 5px var(--warning-color,#ed8b00)) drop-shadow(0 0 2px rgba(255,255,255,.95));
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v056.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v057.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.5.7";
const MIN_SCALE = 0.75;
const MAX_SCALE = 2;
const SNAP_MIN = 0.97;
const SNAP_MAX = 1.03;
const DOUBLE_TAP_DELAY_MS = 360;
const TAP_DURATION_MS = 280;
const TAP_MOVE_PX = 14;

function clampScale(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, number));
}

function distance(first, second) {
  return Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY);
}

function clientMidpoint(first, second) {
  return {
    x: (first.clientX + second.clientX) / 2,
    y: (first.clientY + second.clientY) / 2,
  };
}

function viewportMidpoint(first, second, viewport) {
  const point = clientMidpoint(first, second);
  const rect = viewport.getBoundingClientRect();
  return { x: point.x - rect.left, y: point.y - rect.top };
}

function pointDistance(first, second) {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

if (Panel && !Panel.prototype.__starkUiV057) {
  Panel.prototype.__starkUiV057 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._removeZoomShellsV057 = function () {
    this.__starkCanvasResizeObserverV057?.disconnect();
    this.__starkCanvasResizeObserverV057 = null;
    this.__starkCanvasResizeCleanupV057?.();
    this.__starkCanvasResizeCleanupV057 = null;
    window.cancelAnimationFrame(this.__starkCanvasFrameV057);

    const app = this.shadowRoot?.querySelector("main.app");
    if (!app) return;

    const wrappers = Array.from(
      app.querySelectorAll(".zoom-viewport-v054, .zoom-viewport-v055, .zoom-viewport-v057")
    ).reverse();

    wrappers.forEach((viewport) => {
      const content = viewport.classList.contains("zoom-viewport-v057")
        ? viewport.querySelector(":scope > .zoom-stage-v057 > .zoom-content-v057")
        : viewport.querySelector(":scope > .zoom-content-v054, :scope > .zoom-content-v055");
      if (content) {
        while (content.firstChild) viewport.before(content.firstChild);
      }
      viewport.remove();
    });

    app.querySelectorAll(".zoom-toolbar-v054").forEach((toolbar) => toolbar.remove());
  };

  Panel.prototype._retainFixedCanvasV057 = function (canvas) {
    const app = this.shadowRoot?.querySelector("main.app");
    if (!app || !canvas) return;

    // Older build-time layers still reconcile their historical wrappers
    // before this patch runs. Unwrap only those temporary parents while
    // preserving the mounted v0.5.7 canvas, listeners and scroll position.
    const temporaryWrappers = Array.from(
      app.querySelectorAll(".zoom-viewport-v054, .zoom-viewport-v055")
    ).reverse();
    temporaryWrappers.forEach((viewport) => {
      const content = viewport.querySelector(
        ":scope > .zoom-content-v054, :scope > .zoom-content-v055"
      );
      if (content) {
        while (content.firstChild) viewport.before(content.firstChild);
      }
      viewport.remove();
    });
    app.querySelectorAll(".zoom-toolbar-v054").forEach((toolbar) => toolbar.remove());
    const nav = app.querySelector(":scope > .tabs.bottom-nav, :scope > .tabs");
    if (nav) app.append(nav);
  };

  Panel.prototype._installFixedCanvasV057 = function () {
    const root = this.shadowRoot;
    const app = root?.querySelector("main.app");
    const header = app?.querySelector(":scope > .app-header");
    const selector = app?.querySelector(":scope > .global-device-context");
    const nav = app?.querySelector(":scope > .tabs.bottom-nav, :scope > .tabs");
    if (!root || !app || !header || !nav) return;

    const viewport = document.createElement("section");
    viewport.className = "zoom-viewport-v057";
    viewport.setAttribute("aria-label", "Единая масштабируемая рабочая область Stark SolarPower");

    const stage = document.createElement("div");
    stage.className = "zoom-stage-v057";
    const content = document.createElement("div");
    content.className = "zoom-content-v057";
    stage.append(content);
    viewport.append(stage);

    const excluded = new Set([header, selector, nav]);
    Array.from(app.children).forEach((child) => {
      if (!excluded.has(child)) content.append(child);
    });

    const anchor = selector || header;
    anchor.insertAdjacentElement("afterend", viewport);
    app.append(nav);

    let scale = clampScale(this._loadZoomV054?.() || this.__starkZoomV054 || 1);
    let baseWidth = Math.max(1, viewport.clientWidth || viewport.getBoundingClientRect().width);
    let baseHeight = 1;

    const horizontalOffset = (targetScale = scale) => Math.max(0, (baseWidth - baseWidth * targetScale) / 2);

    const measureBase = () => {
      const nextWidth = Math.max(1, viewport.clientWidth || viewport.getBoundingClientRect().width);
      if (Math.abs(nextWidth - baseWidth) > 0.5) {
        baseWidth = nextWidth;
        content.style.width = `${baseWidth}px`;
      }
      baseHeight = Math.max(1, content.scrollHeight);
    };

    const applyGeometry = (remeasure = false) => {
      if (remeasure) measureBase();
      const offset = horizontalOffset();
      stage.style.width = `${Math.max(baseWidth, baseWidth * scale)}px`;
      stage.style.height = `${Math.max(1, baseHeight * scale)}px`;
      content.style.left = `${offset}px`;
      content.style.transform = `scale(${scale})`;
      this.__starkZoomV054 = scale;
    };

    const setScaleAtPoint = (nextScale, point, persist = false) => {
      const previousScale = scale;
      const previousOffset = horizontalOffset(previousScale);
      const focal = point || { x: viewport.clientWidth / 2, y: viewport.clientHeight / 2 };
      const contentX = (viewport.scrollLeft + focal.x - previousOffset) / previousScale;
      const contentY = (viewport.scrollTop + focal.y) / previousScale;

      scale = clampScale(nextScale);
      applyGeometry(false);
      const nextOffset = horizontalOffset(scale);
      viewport.scrollLeft = Math.max(0, contentX * scale + nextOffset - focal.x);
      viewport.scrollTop = Math.max(0, contentY * scale - focal.y);
      if (persist) this._storeZoomV054?.();
    };

    const resetScale = (notify = true) => {
      scale = 1;
      applyGeometry(false);
      this.__starkZoomV054 = 1;
      this._storeZoomV054?.();
      viewport.scrollTo({ left: 0, top: 0, behavior: "smooth" });
      if (notify) this._showZoomResetV056?.(viewport);
    };

    content.style.width = `${baseWidth}px`;
    content.style.zoom = "";
    measureBase();
    applyGeometry(false);

    const scheduleMeasure = (resetOrigin = false) => {
      window.cancelAnimationFrame(this.__starkCanvasFrameV057);
      this.__starkCanvasFrameV057 = window.requestAnimationFrame(() => {
        const previousWidth = baseWidth;
        measureBase();
        applyGeometry(false);
        if (resetOrigin && Math.abs(previousWidth - baseWidth) > 0.5) {
          viewport.scrollLeft = 0;
          viewport.scrollTop = 0;
        }
      });
    };

    if (typeof ResizeObserver === "function") {
      const observer = new ResizeObserver(() => scheduleMeasure(false));
      observer.observe(content);
      this.__starkCanvasResizeObserverV057 = observer;
    }

    const handleViewportResize = () => scheduleMeasure(true);
    window.addEventListener("resize", handleViewportResize, { passive: true });
    window.visualViewport?.addEventListener("resize", handleViewportResize, { passive: true });
    this.__starkCanvasResizeCleanupV057 = () => {
      window.removeEventListener("resize", handleViewportResize);
      window.visualViewport?.removeEventListener("resize", handleViewportResize);
    };
    window.requestAnimationFrame(() => scheduleMeasure(false));

    let pinch = null;
    let tapGesture = null;

    viewport.addEventListener("touchstart", (event) => {
      if (event.touches.length !== 2) return;
      const [first, second] = event.touches;
      const point = viewportMidpoint(first, second, viewport);
      pinch = {
        distance: Math.max(1, distance(first, second)),
        scale,
        point,
      };
      tapGesture = {
        startedAt: performance.now(),
        midpoint: clientMidpoint(first, second),
        distance: distance(first, second),
        moved: false,
      };
      event.preventDefault();
    }, { passive: false });

    viewport.addEventListener("touchmove", (event) => {
      if (!pinch || event.touches.length !== 2) return;
      const [first, second] = event.touches;
      const point = viewportMidpoint(first, second, viewport);
      const currentDistance = distance(first, second);
      const nextScale = pinch.scale * currentDistance / pinch.distance;
      setScaleAtPoint(nextScale, point, false);

      if (
        tapGesture &&
        (pointDistance(tapGesture.midpoint, clientMidpoint(first, second)) > TAP_MOVE_PX ||
          Math.abs(currentDistance - tapGesture.distance) > TAP_MOVE_PX)
      ) {
        tapGesture.moved = true;
      }
      event.preventDefault();
    }, { passive: false });

    viewport.addEventListener("touchend", (event) => {
      if (event.touches.length !== 0 || (!pinch && !tapGesture)) return;
      const completedTap = tapGesture;
      pinch = null;
      tapGesture = null;
      const now = performance.now();

      if (scale >= SNAP_MIN && scale <= SNAP_MAX && scale !== 1) {
        resetScale(true);
      } else {
        this.__starkZoomV054 = scale;
        this._storeZoomV054?.();
      }

      const isTwoFingerTap = completedTap &&
        !completedTap.moved &&
        now - completedTap.startedAt <= TAP_DURATION_MS;
      if (!isTwoFingerTap) {
        this.__starkLastTwoFingerTapV057 = null;
        return;
      }

      const previousTap = this.__starkLastTwoFingerTapV057;
      if (
        previousTap &&
        now - previousTap.at <= DOUBLE_TAP_DELAY_MS &&
        pointDistance(previousTap.midpoint, completedTap.midpoint) <= 48
      ) {
        this.__starkLastTwoFingerTapV057 = null;
        resetScale(true);
        return;
      }
      this.__starkLastTwoFingerTapV057 = { at: now, midpoint: completedTap.midpoint };
    }, { passive: true });

    viewport.addEventListener("touchcancel", () => {
      pinch = null;
      tapGesture = null;
      this.__starkLastTwoFingerTapV057 = null;
    }, { passive: true });
  };

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    if (!root.querySelector("style[data-stark-ui-v057]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV057 = "true";
      style.textContent = `
        /* UI 0.5.7: one fixed-layout canvas scaled as a single live image. */
        .zoom-viewport-v057 {
          position:relative;
          width:100%;
          max-width:100%;
          min-height:180px;
          max-height:calc(100dvh - 188px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
          overflow:auto;
          overscroll-behavior:contain;
          touch-action:pan-x pan-y;
          -webkit-overflow-scrolling:touch;
        }
        .zoom-stage-v057 {
          position:relative;
          min-width:1px;
          min-height:1px;
          overflow:visible;
        }
        .zoom-content-v057 {
          position:absolute;
          top:0;
          width:100%;
          min-width:0;
          transform-origin:0 0;
          will-change:transform;
          contain:layout style;
        }
        .zoom-content-v057 > :last-child { margin-bottom:8px; }

        @media (max-width:430px) {
          .zoom-viewport-v057 {
            max-height:calc(100dvh - 180px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
          }
        }
        @media (min-width:760px) {
          .zoom-viewport-v057 { max-height:calc(100dvh - 188px); }
        }
      `;
      root.append(style);
    }

    // v0.4.3 deliberately skips the base DOM rebuild for unrelated HA state
    // updates. Keep the existing canvas (and its scroll position/listeners)
    // in that case; rebuild only after a real domain/view render replaced it.
    const existingCanvas = root.querySelector(".zoom-viewport-v057");
    if (existingCanvas) {
      this._retainFixedCanvasV057(existingCanvas);
    } else {
      this._removeZoomShellsV057();
      this._installFixedCanvasV057();
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v057.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v058.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.5.8";
const PAN_THRESHOLD_PX = 5;
const GESTURE_GUARD_MS = 700;

function cancelEntityHold(target) {
  const entity = target?.closest?.("[data-entity]");
  if (!entity) return;
  const event = typeof PointerEvent === "function"
    ? new PointerEvent("pointercancel", { bubbles: true, composed: true })
    : new Event("pointercancel", { bubbles: true, composed: true });
  entity.dispatchEvent(event);
}

if (Panel && !Panel.prototype.__starkUiV058) {
  Panel.prototype.__starkUiV058 = true;

  const previousRender = Panel.prototype._render;
  const previousShowMoreInfo = Panel.prototype._showMoreInfo;

  Panel.prototype._showMoreInfo = function (entityId) {
    const guardedUntil = Number(this.__starkGestureGuardUntilV058 || 0);
    if (guardedUntil === Number.POSITIVE_INFINITY || performance.now() < guardedUntil) return;
    previousShowMoreInfo.call(this, entityId);
  };

  Panel.prototype._installCanvasPanV058 = function () {
    const root = this.shadowRoot;
    const viewport = root?.querySelector(".zoom-viewport-v057");
    if (!root || !viewport || viewport.dataset.starkPanV058 === "true") return;
    viewport.dataset.starkPanV058 = "true";

    let pan = null;
    let multiTouchActive = false;

    const beginPan = (touch, target) => {
      pan = {
        x: touch.clientX,
        y: touch.clientY,
        scrollLeft: viewport.scrollLeft,
        scrollTop: viewport.scrollTop,
        target,
        moved: false,
      };
    };

    viewport.addEventListener("touchstart", (event) => {
      if (event.touches.length >= 2) {
        multiTouchActive = true;
        pan = null;
        this.__starkGestureGuardUntilV058 = Number.POSITIVE_INFINITY;
        Array.from(event.touches).forEach((touch) => {
          const target = root.elementFromPoint?.(touch.clientX, touch.clientY) ||
            document.elementFromPoint(touch.clientX, touch.clientY);
          cancelEntityHold(target);
        });
        return;
      }
      if (event.touches.length === 1 && !multiTouchActive) {
        beginPan(event.touches[0], event.target);
      }
    }, { passive: true });

    viewport.addEventListener("touchmove", (event) => {
      if (event.touches.length >= 2) {
        multiTouchActive = true;
        pan = null;
        this.__starkGestureGuardUntilV058 = Number.POSITIVE_INFINITY;
        return;
      }
      if (!pan || event.touches.length !== 1) return;

      const touch = event.touches[0];
      const dx = touch.clientX - pan.x;
      const dy = touch.clientY - pan.y;
      if (!pan.moved && Math.hypot(dx, dy) < PAN_THRESHOLD_PX) return;

      if (!pan.moved) {
        pan.moved = true;
        this.__starkGestureGuardUntilV058 = Number.POSITIVE_INFINITY;
        cancelEntityHold(pan.target);
      }

      viewport.scrollLeft = pan.scrollLeft - dx;
      viewport.scrollTop = pan.scrollTop - dy;
      event.preventDefault();
    }, { passive: false });

    viewport.addEventListener("touchend", (event) => {
      if (multiTouchActive) {
        if (event.touches.length === 1) {
          beginPan(event.touches[0], event.target);
          return;
        }
        if (event.touches.length === 0) {
          multiTouchActive = false;
          pan = null;
          this.__starkGestureGuardUntilV058 = performance.now() + GESTURE_GUARD_MS;
        }
        return;
      }

      if (event.touches.length === 0 && pan) {
        if (pan.moved) {
          this.__starkGestureGuardUntilV058 = performance.now() + GESTURE_GUARD_MS;
        }
        pan = null;
      }
    }, { passive: true });

    viewport.addEventListener("touchcancel", () => {
      multiTouchActive = false;
      pan = null;
      this.__starkGestureGuardUntilV058 = performance.now() + GESTURE_GUARD_MS;
    }, { passive: true });

    viewport.addEventListener("click", (event) => {
      const guardedUntil = Number(this.__starkGestureGuardUntilV058 || 0);
      if (guardedUntil === Number.POSITIVE_INFINITY || performance.now() < guardedUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, { capture: true });
  };

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    if (!root.querySelector("style[data-stark-ui-v058]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV058 = "true";
      style.textContent = `
        /* UI 0.5.8: deterministic one-finger canvas pan and gesture guards. */
        .zoom-viewport-v057 {
          touch-action:none !important;
          cursor:grab;
        }
        .zoom-viewport-v057:active { cursor:grabbing; }
      `;
      root.append(style);
    }

    this._installCanvasPanV058();
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v058.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v059.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.5.9";

function clampScale(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(2, Math.max(0.75, number));
}

function renderedScale(content, fallback = 1) {
  const match = String(content?.style?.transform || "").match(/scale\(([^)]+)\)/);
  return clampScale(match ? match[1] : fallback);
}

if (Panel && !Panel.prototype.__starkUiV059) {
  Panel.prototype.__starkUiV059 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._canvasViewKeyV059 = function () {
    return this._selectedUpsId?.() || this._diagnosticDeviceId || this._devices?.[0]?.id || "default";
  };

  Panel.prototype._captureCanvasViewV059 = function (viewport) {
    const content = viewport?.querySelector(":scope > .zoom-stage-v057 > .zoom-content-v057");
    if (!viewport || !content) return null;

    const scale = renderedScale(content, this.__starkZoomV054 || 1);
    const offset = Number.parseFloat(content.style.left || "0") || 0;
    const focalX = viewport.clientWidth / 2;
    const focalY = viewport.clientHeight / 2;
    const state = {
      scale,
      contentX: (viewport.scrollLeft + focalX - offset) / scale,
      contentY: (viewport.scrollTop + focalY) / scale,
      scrollLeft: viewport.scrollLeft,
      scrollTop: viewport.scrollTop,
    };

    const key = viewport.dataset.starkViewKeyV059 || this._canvasViewKeyV059();
    this.__starkCanvasViewsV059 ||= new Map();
    this.__starkCanvasViewsV059.set(key, state);
    return state;
  };

  Panel.prototype._restoreCanvasViewV059 = function (viewport, state) {
    const content = viewport?.querySelector(":scope > .zoom-stage-v057 > .zoom-content-v057");
    if (!viewport || !content || !state) return;

    const scale = renderedScale(content, state.scale);
    const offset = Number.parseFloat(content.style.left || "0") || 0;
    const focalX = viewport.clientWidth / 2;
    const focalY = viewport.clientHeight / 2;
    const left = state.contentX * scale + offset - focalX;
    const top = state.contentY * scale - focalY;

    viewport.scrollLeft = Math.max(0, Number.isFinite(left) ? left : state.scrollLeft || 0);
    viewport.scrollTop = Math.max(0, Number.isFinite(top) ? top : state.scrollTop || 0);
  };

  Panel.prototype._render = function () {
    const oldViewport = this.shadowRoot?.querySelector(".zoom-viewport-v057");
    if (oldViewport) this._captureCanvasViewV059(oldViewport);

    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    const viewport = root.querySelector(".zoom-viewport-v057");
    if (!viewport) return;

    const key = this._canvasViewKeyV059();
    viewport.dataset.starkViewKeyV059 = key;

    // A telemetry update may legitimately rebuild the live DOM. Restore the
    // same logical point after the replacement canvas has measured its stage.
    if (oldViewport && oldViewport !== viewport) {
      const state = this.__starkCanvasViewsV059?.get(key);
      if (!state) return;

      this._restoreCanvasViewV059(viewport, state);
      window.requestAnimationFrame(() => {
        this._restoreCanvasViewV059(viewport, state);
        window.requestAnimationFrame(() => this._restoreCanvasViewV059(viewport, state));
      });
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v059.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v060.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.6.0";
const MIN_SCALE = 0.75;
const MAX_SCALE = 2;
const SNAP_MIN = 0.97;
const SNAP_MAX = 1.03;
const PAN_THRESHOLD_PX = 5;
const GESTURE_GUARD_MS = 700;
const DOUBLE_TAP_DELAY_MS = 360;
const TAP_DURATION_MS = 280;
const TAP_MOVE_PX = 14;

function clampScale(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, number));
}

function distance(first, second) {
  return Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY);
}

function midpoint(first, second, viewport = null) {
  const point = {
    x: (first.clientX + second.clientX) / 2,
    y: (first.clientY + second.clientY) / 2,
  };
  if (!viewport) return point;
  const rect = viewport.getBoundingClientRect();
  return { x: point.x - rect.left, y: point.y - rect.top };
}

function pointDistance(first, second) {
  return Math.hypot(second.x - first.x, second.y - first.y);
}

function cancelEntityHold(target) {
  const entity = target?.closest?.("[data-entity]");
  if (!entity) return;
  const event = typeof PointerEvent === "function"
    ? new PointerEvent("pointercancel", { bubbles: true, composed: true })
    : new Event("pointercancel", { bubbles: true, composed: true });
  entity.dispatchEvent(event);
}

if (Panel && !Panel.prototype.__starkUiV060) {
  Panel.prototype.__starkUiV060 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._canvasStateKeyV060 = function () {
    return this._selectedUpsId?.() || this._diagnosticDeviceId || this._devices?.[0]?.id || "default";
  };

  Panel.prototype._rememberCanvasStateV060 = function (key, state) {
    this.__starkCanvasStatesV060 ||= new Map();
    this.__starkCanvasStatesV060.set(key, { ...state });
  };

  Panel.prototype._installTransformPanV060 = function (sourceViewport) {
    const root = this.shadowRoot;
    const oldStage = sourceViewport?.querySelector(":scope > .zoom-stage-v057");
    const content = oldStage?.querySelector(":scope > .zoom-content-v057");
    if (!root || !sourceViewport || !oldStage || !content) return null;

    // Detach every anonymous listener from the scroll-based engines while
    // retaining the live work DOM. Future compatibility layers see the same
    // historical class but skip installing their pan handler via the marker.
    this.__starkCanvasResizeObserverV057?.disconnect();
    this.__starkCanvasResizeObserverV057 = null;
    this.__starkCanvasResizeCleanupV057?.();
    this.__starkCanvasResizeCleanupV057 = null;
    window.cancelAnimationFrame(this.__starkCanvasFrameV057);

    this.__starkCanvasResizeObserverV060?.disconnect();
    this.__starkCanvasResizeObserverV060 = null;
    this.__starkCanvasResizeCleanupV060?.();
    this.__starkCanvasResizeCleanupV060 = null;

    const viewport = sourceViewport.cloneNode(false);
    viewport.className = "zoom-viewport-v057 zoom-viewport-v060";
    viewport.dataset.starkPanV058 = "true";
    viewport.dataset.starkTransformPanV060 = "true";
    viewport.setAttribute("aria-label", "Единая масштабируемая и перемещаемая рабочая область Stark SolarPower");

    const stage = oldStage.cloneNode(false);
    stage.className = "zoom-stage-v057 zoom-stage-v060";
    stage.append(content);
    viewport.append(stage);
    sourceViewport.replaceWith(viewport);

    const key = this._canvasStateKeyV060();
    viewport.dataset.starkStateKeyV060 = key;
    const stored = this.__starkCanvasStatesV060?.get(key);
    const state = {
      scale: clampScale(stored?.scale ?? this._loadZoomV054?.() ?? this.__starkZoomV054 ?? 1),
      x: Number.isFinite(stored?.x) ? stored.x : 0,
      y: Number.isFinite(stored?.y) ? stored.y : 0,
    };

    let baseWidth = 1;
    let baseHeight = 1;

    const measure = () => {
      baseWidth = Math.max(1, viewport.clientWidth || viewport.getBoundingClientRect().width);
      content.style.width = `${baseWidth}px`;
      baseHeight = Math.max(1, content.scrollHeight, content.getBoundingClientRect().height / state.scale);
    };

    const clampPosition = () => {
      const viewportWidth = Math.max(1, viewport.clientWidth);
      const viewportHeight = Math.max(1, viewport.clientHeight);
      const scaledWidth = baseWidth * state.scale;
      const scaledHeight = baseHeight * state.scale;

      if (scaledWidth <= viewportWidth) state.x = (viewportWidth - scaledWidth) / 2;
      else state.x = Math.min(0, Math.max(viewportWidth - scaledWidth, state.x));

      if (scaledHeight <= viewportHeight) state.y = 0;
      else state.y = Math.min(0, Math.max(viewportHeight - scaledHeight, state.y));
    };

    const apply = (remeasure = false) => {
      if (remeasure) measure();
      clampPosition();
      stage.style.width = `${Math.max(baseWidth, viewport.clientWidth)}px`;
      stage.style.height = `${Math.max(baseHeight, viewport.clientHeight)}px`;
      content.style.left = "0px";
      content.style.transform = `translate3d(${state.x}px,${state.y}px,0) scale(${state.scale})`;
      this.__starkZoomV054 = state.scale;
      this._rememberCanvasStateV060(key, state);
    };

    const persist = () => {
      this.__starkZoomV054 = state.scale;
      this._storeZoomV054?.();
      this._rememberCanvasStateV060(key, state);
    };

    const reset = (notify = true) => {
      state.scale = 1;
      state.x = 0;
      state.y = 0;
      apply(false);
      persist();
      if (notify) this._showZoomResetV056?.(viewport);
    };

    content.style.zoom = "";
    content.style.transformOrigin = "0 0";
    measure();
    apply(false);

    let pan = null;
    let pinch = null;
    let tapGesture = null;
    let multiTouchActive = false;

    const beginPan = (touch, target) => {
      pan = {
        clientX: touch.clientX,
        clientY: touch.clientY,
        x: state.x,
        y: state.y,
        target,
        moved: false,
      };
    };

    viewport.addEventListener("touchstart", (event) => {
      if (event.touches.length >= 2) {
        const [first, second] = event.touches;
        const point = midpoint(first, second, viewport);
        multiTouchActive = true;
        pan = null;
        pinch = {
          distance: Math.max(1, distance(first, second)),
          scale: state.scale,
          contentX: (point.x - state.x) / state.scale,
          contentY: (point.y - state.y) / state.scale,
        };
        tapGesture = {
          startedAt: performance.now(),
          midpoint: midpoint(first, second),
          distance: distance(first, second),
          moved: false,
        };
        this.__starkGestureGuardUntilV058 = Number.POSITIVE_INFINITY;
        Array.from(event.touches).forEach((touch) => {
          const target = root.elementFromPoint?.(touch.clientX, touch.clientY) ||
            document.elementFromPoint(touch.clientX, touch.clientY);
          cancelEntityHold(target);
        });
        event.preventDefault();
        return;
      }

      if (event.touches.length === 1 && !multiTouchActive) {
        beginPan(event.touches[0], event.target);
      }
    }, { passive: false });

    viewport.addEventListener("touchmove", (event) => {
      if (event.touches.length >= 2 && pinch) {
        const [first, second] = event.touches;
        const point = midpoint(first, second, viewport);
        const currentDistance = distance(first, second);
        state.scale = clampScale(pinch.scale * currentDistance / pinch.distance);
        state.x = point.x - pinch.contentX * state.scale;
        state.y = point.y - pinch.contentY * state.scale;
        apply(false);

        if (
          tapGesture &&
          (pointDistance(tapGesture.midpoint, midpoint(first, second)) > TAP_MOVE_PX ||
            Math.abs(currentDistance - tapGesture.distance) > TAP_MOVE_PX)
        ) {
          tapGesture.moved = true;
        }
        event.preventDefault();
        return;
      }

      if (!pan || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dx = touch.clientX - pan.clientX;
      const dy = touch.clientY - pan.clientY;
      if (!pan.moved && Math.hypot(dx, dy) < PAN_THRESHOLD_PX) return;

      if (!pan.moved) {
        pan.moved = true;
        this.__starkGestureGuardUntilV058 = Number.POSITIVE_INFINITY;
        cancelEntityHold(pan.target);
      }
      state.x = pan.x + dx;
      state.y = pan.y + dy;
      apply(false);
      event.preventDefault();
    }, { passive: false });

    viewport.addEventListener("touchend", (event) => {
      if (multiTouchActive && event.touches.length === 1) {
        pinch = null;
        beginPan(event.touches[0], event.target);
        return;
      }

      if (event.touches.length !== 0) return;
      const completedTap = tapGesture;
      const wasMultiTouch = multiTouchActive;
      const panMoved = Boolean(pan?.moved);
      multiTouchActive = false;
      pinch = null;
      tapGesture = null;
      pan = null;

      if (state.scale >= SNAP_MIN && state.scale <= SNAP_MAX && state.scale !== 1) {
        reset(true);
      } else {
        apply(false);
        persist();
      }

      const now = performance.now();
      if (wasMultiTouch) {
        this.__starkGestureGuardUntilV058 = now + GESTURE_GUARD_MS;
        const isTwoFingerTap = completedTap && !completedTap.moved &&
          now - completedTap.startedAt <= TAP_DURATION_MS;
        if (isTwoFingerTap) {
          const previousTap = this.__starkLastTwoFingerTapV060;
          if (
            previousTap && now - previousTap.at <= DOUBLE_TAP_DELAY_MS &&
            pointDistance(previousTap.midpoint, completedTap.midpoint) <= 48
          ) {
            this.__starkLastTwoFingerTapV060 = null;
            reset(true);
          } else {
            this.__starkLastTwoFingerTapV060 = { at: now, midpoint: completedTap.midpoint };
          }
        } else {
          this.__starkLastTwoFingerTapV060 = null;
        }
      } else if (panMoved) {
        this.__starkGestureGuardUntilV058 = now + GESTURE_GUARD_MS;
      }
    }, { passive: true });

    viewport.addEventListener("touchcancel", () => {
      multiTouchActive = false;
      pinch = null;
      tapGesture = null;
      pan = null;
      apply(false);
      persist();
      this.__starkGestureGuardUntilV058 = performance.now() + GESTURE_GUARD_MS;
    }, { passive: true });

    viewport.addEventListener("click", (event) => {
      const guardedUntil = Number(this.__starkGestureGuardUntilV058 || 0);
      if (guardedUntil === Number.POSITIVE_INFINITY || performance.now() < guardedUntil) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, { capture: true });

    if (typeof ResizeObserver === "function") {
      const observer = new ResizeObserver(() => apply(true));
      observer.observe(content);
      this.__starkCanvasResizeObserverV060 = observer;
    }

    const handleResize = () => apply(true);
    window.addEventListener("resize", handleResize, { passive: true });
    window.visualViewport?.addEventListener("resize", handleResize, { passive: true });
    this.__starkCanvasResizeCleanupV060 = () => {
      window.removeEventListener("resize", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
    window.requestAnimationFrame(() => apply(true));

    return viewport;
  };

  Panel.prototype._render = function () {
    const oldViewport = this.shadowRoot?.querySelector(".zoom-viewport-v060");
    if (oldViewport) {
      const key = oldViewport.dataset.starkStateKeyV060 || this._canvasStateKeyV060();
      const stored = this.__starkCanvasStatesV060?.get(key);
      if (stored) this._rememberCanvasStateV060(key, stored);
    }

    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;
    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    const viewport = root.querySelector(".zoom-viewport-v057");
    if (!viewport) return;
    if (!viewport.classList.contains("zoom-viewport-v060")) {
      this._installTransformPanV060(viewport);
    }

    if (!root.querySelector("style[data-stark-ui-v060]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV060 = "true";
      style.textContent = `
        /* UI 0.6.0: transform-owned pan; no browser scroll/rubber-band state. */
        .zoom-viewport-v060 {
          position:relative;
          overflow:hidden !important;
          overscroll-behavior:none !important;
          overflow-anchor:none !important;
          touch-action:none !important;
        }
        .zoom-stage-v060 {
          position:relative;
          overflow:hidden !important;
        }
        .zoom-stage-v060 > .zoom-content-v057 {
          position:absolute;
          top:0;
          transform-origin:0 0 !important;
          will-change:transform;
          overflow-anchor:none !important;
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v060.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v061.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.6.1";

if (Panel && !Panel.prototype.__starkUiV061) {
  Panel.prototype.__starkUiV061 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    // Input, output and load already exist in the live hero and the factual
    // state summary. Remove the repeated overview row from both layout and
    // the entity interaction surface.
    root.querySelector(".overview-v051 > .metrics-row-v051")?.remove();

    if (!root.querySelector("style[data-stark-ui-v061]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV061 = "true";
      style.textContent = `
        /* UI 0.6.1: one-screen mobile Overview without repeated metrics. */
        .overview-v051 { gap:8px !important; }
        .overview-v051 > .metrics-row-v051 { display:none !important; }

        .hero-head-v051 { min-height:78px !important; }
        .hero-scene-v051 { height:215px !important; }
        .scene-node-v051.battery { bottom:8px !important; }
        .reserve-strip-v051 {
          min-height:44px !important;
          padding-top:6px !important;
          padding-bottom:6px !important;
        }

        .overview-v051 > .state-card-v051 { padding:8px !important; }
        .overview-v051 > .state-card-v051 h3 {
          margin-bottom:7px !important;
          font-size:17px !important;
        }
        .overview-v051 > .state-card-v051 .state-row-v051 {
          padding:7px 8px !important;
          border-radius:15px !important;
        }
        .overview-v051 > .state-card-v051 .state-row-v051 + .state-row-v051 {
          margin-top:6px !important;
        }
        .overview-v051 > .state-card-v051 .state-values-v051 {
          margin-top:5px !important;
        }

        @media (max-width:430px) {
          .ups-hero-v051 { padding:12px !important; }
          .hero-scene-v051 {
            height:208px !important;
            margin-left:-8px !important;
            margin-right:-8px !important;
          }
          .scene-node-v051.battery { bottom:7px !important; }
          .reserve-strip-v051 { min-height:43px !important; }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v061.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v062.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.6.2";

if (Panel && !Panel.prototype.__starkUiV062) {
  Panel.prototype.__starkUiV062 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    const overview = root.querySelector(".overview-v051");
    const hero = overview?.querySelector(":scope > .ups-hero-v051");
    const reserve = hero?.querySelector(":scope > .reserve-strip-v051");
    if (hero && reserve) hero.insertAdjacentElement("afterend", reserve);

    // The battery node now sits above the UPS, so its live path runs down
    // from the charge card toward the cabinet instead of below the cabinet.
    const batteryLine = root.querySelector(".flow-lines-v051 .line-battery-v051");
    if (batteryLine) batteryLine.setAttribute("d", "M50 22 V38");

    if (!root.querySelector("style[data-stark-ui-v062]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV062 = "true";
      style.textContent = `
        /* UI 0.6.2: taller photographic scene with floor-mounted UPS. */
        .ups-hero-v051 {
          background-position:center 54% !important;
        }
        .hero-scene-v051 {
          height:260px !important;
        }
        .ups-art-v051 {
          width:min(54%,230px) !important;
          max-height:85% !important;
          bottom:5px !important;
        }
        .scene-node-v051.grid,
        .scene-node-v051.load {
          top:46% !important;
        }
        .scene-node-v051.battery {
          top:4px !important;
          bottom:auto !important;
        }
        .overview-v051 > .reserve-strip-v051 {
          width:100%;
          min-height:44px !important;
          box-sizing:border-box;
          padding:7px 14px !important;
          border-radius:17px;
          background:var(--card-background-color) !important;
          box-shadow:0 5px 18px rgba(23,45,76,.05);
        }

        @media (max-width:430px) {
          .hero-scene-v051 {
            height:252px !important;
          }
          .ups-art-v051 {
            width:min(55%,222px) !important;
            max-height:84% !important;
            bottom:4px !important;
          }
          .scene-node-v051.battery { top:3px !important; }
          .overview-v051 > .reserve-strip-v051 {
            min-height:43px !important;
            padding:6px 12px !important;
          }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v062.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v063.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.6.3";
const HERO_INTERNET =
  "/stark_solarpower_panel/assets/stark-hero-internet-v063.webp?v=0.6.3";
const HERO_BOILER =
  "/stark_solarpower_panel/assets/stark-hero-boiler-v063.webp?v=0.6.3";

if (Panel && !Panel.prototype.__starkUiV063) {
  Panel.prototype.__starkUiV063 = true;

  // v0.6.3 uses clean, edge-safe context plates. This override is installed
  // before the inherited renderer runs, so no stale background flashes first.
  Panel.prototype._heroBackgroundV051 = function (device) {
    return device?.name?.toLocaleLowerCase("ru").includes("кот")
      ? HERO_BOILER
      : HERO_INTERNET;
  };

  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    // Reserve readiness is already represented in the factual battery row.
    // Remove the repeated strip and give its height back to the photograph.
    root.querySelector(".overview-v051 > .reserve-strip-v051")?.remove();
    root.querySelector(".ups-hero-v051 > .reserve-strip-v051")?.remove();

    // The metric cards remain interactive; only the decorative flow drawing
    // is removed to keep the photographic composition calm and uncluttered.
    root.querySelector(".flow-lines-v051")?.remove();

    if (!root.querySelector("style[data-stark-ui-v063]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV063 = "true";
      style.textContent = `
        /* UI 0.6.3: clean full-height hero without decorative wiring. */
        .ups-hero-v051 {
          background-position:center 52% !important;
        }
        .ups-hero-v051::after {
          display:none !important;
        }
        .hero-head-v051 {
          min-height:92px !important;
        }
        .hero-scene-v051 {
          height:290px !important;
        }
        .flow-lines-v051 {
          display:none !important;
        }
        .ups-art-v051 {
          width:min(54%,230px) !important;
          max-height:84% !important;
          bottom:4px !important;
        }
        .scene-node-v051.grid,
        .scene-node-v051.load {
          top:50% !important;
        }
        .scene-node-v051.battery {
          top:5px !important;
          bottom:auto !important;
        }
        .overview-v051 > .reserve-strip-v051,
        .ups-hero-v051 > .reserve-strip-v051 {
          display:none !important;
        }

        @media (max-width:430px) {
          .hero-head-v051 {
            min-height:92px !important;
          }
          .hero-scene-v051 {
            height:290px !important;
          }
          .ups-art-v051 {
            width:min(55%,222px) !important;
            max-height:84% !important;
            bottom:4px !important;
          }
          .scene-node-v051.battery { top:5px !important; }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v063.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v064.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.6.4";

if (Panel && !Panel.prototype.__starkUiV064) {
  Panel.prototype.__starkUiV064 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);

    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    if (!root.querySelector("style[data-stark-ui-v064]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV064 = "true";
      style.textContent = `
        /* UI 0.6.4: spend the remaining phone-height reserve on the room. */
        .hero-scene-v051 {
          height:322px !important;
        }

        @media (max-width:430px) {
          .hero-scene-v051 {
            height:322px !important;
          }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v064.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v065.js
(() => {
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.6.5";
const MIN_SCALE = 0.75;
const MAX_SCALE = 2;
const SNAP_MIN = 0.97;
const SNAP_MAX = 1.03;
const PAN_THRESHOLD = 7;
const TAP_MOVE = 12;
const TAP_DURATION = 260;
const DOUBLE_TAP_DELAY = 360;
const GUARD_MS = 700;

const clampScale = (value) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(value) || 1));
const distance = (a, b) => Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
const midpoint = (a, b, viewport) => {
  const rect = viewport.getBoundingClientRect();
  return { x:(a.clientX + b.clientX) / 2 - rect.left, y:(a.clientY + b.clientY) / 2 - rect.top };
};
const pageMidpoint = (a, b) => ({ x:(a.clientX + b.clientX) / 2, y:(a.clientY + b.clientY) / 2 });
const pointDistance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

function cancelHold(target) {
  const entity = target?.closest?.("[data-entity]");
  if (!entity) return;
  const event = typeof PointerEvent === "function"
    ? new PointerEvent("pointercancel", { bubbles:true, composed:true })
    : new Event("pointercancel", { bubbles:true, composed:true });
  entity.dispatchEvent(event);
}

if (Panel && !Panel.prototype.__starkUiV065) {
  Panel.prototype.__starkUiV065 = true;
  const previousRender = Panel.prototype._render;

  Panel.prototype._stateKeyV065 = function () {
    return this._selectedUpsId?.() || this._diagnosticDeviceId || this._devices?.[0]?.id || "default";
  };

  Panel.prototype._loadStateV065 = function (key) {
    this.__starkStatesV065 ||= new Map();
    const memory = this.__starkStatesV065.get(key);
    if (memory) return { ...memory };
    let state = { scale:1, x:0, y:0 };
    try {
      const saved = JSON.parse(localStorage.getItem(`nikas:specialized-panel:stark-solarpower:transform:${key}`) || "null");
      if (saved && typeof saved === "object") {
        state = {
          scale:clampScale(saved.scale),
          x:Number.isFinite(saved.x) ? saved.x : 0,
          y:Number.isFinite(saved.y) ? saved.y : 0,
        };
      } else {
        state.scale = clampScale(localStorage.getItem(`nikas:specialized-panel:stark-solarpower:zoom:${key}`) || 1);
      }
    } catch (_error) { state = { scale:1, x:0, y:0 }; }
    if (state.scale <= 1) { state.x = 0; state.y = 0; }
    return state;
  };

  Panel.prototype._saveStateV065 = function (key, state) {
    this.__starkStatesV065 ||= new Map();
    this.__starkStatesV065.set(key, { scale:state.scale, x:state.x, y:state.y });
    try {
      localStorage.setItem(`nikas:specialized-panel:stark-solarpower:zoom:${key}`, state.scale.toFixed(3));
      localStorage.setItem(`nikas:specialized-panel:stark-solarpower:transform:${key}`, JSON.stringify({
        scale:state.scale,
        x:state.scale > 1 ? state.x : 0,
        y:state.scale > 1 ? state.y : 0,
      }));
    }
    catch (_error) { /* private WebView */ }
  };

  Panel.prototype._installStandardCanvasV065 = function (source) {
    const root = this.shadowRoot;
    const oldStage = source?.querySelector(":scope > .zoom-stage-v060, :scope > .zoom-stage-v057");
    const surface = oldStage?.querySelector(":scope > .zoom-content-v057");
    if (!root || !source || !oldStage || !surface) return;

    this.__starkCanvasResizeObserverV060?.disconnect();
    this.__starkCanvasResizeCleanupV060?.();
    this.__starkResizeObserverV065?.disconnect();
    this.__starkResizeCleanupV065?.();

    const viewport = source.cloneNode(false);
    viewport.className = "zoom-viewport-v065";
    viewport.setAttribute("aria-label", "Рабочая область Stark SolarPower");
    const stage = document.createElement("div");
    stage.className = "zoom-stage-v065";
    surface.className = "zoom-surface-v065";
    stage.append(surface);
    viewport.append(stage);
    source.replaceWith(viewport);

    let key = this._stateKeyV065();
    viewport.dataset.stateKeyV065 = key;
    const state = this._loadStateV065(key);
    // Keep the last real width inherited from the previous canvas layer.
    // On iOS a freshly replaced element can report clientWidth=0 for one
    // frame; overwriting the surface with 1px makes the whole panel vanish.
    let baseWidth = Math.max(1, Number.parseFloat(surface.style.width) || 0);
    let baseHeight = Math.max(1, surface.scrollHeight || 0);
    let pinch = null;
    let pan = null;
    let twoTap = null;
    let multi = false;

    const measure = () => {
      const directWidth = Math.max(
        viewport.clientWidth || 0,
        viewport.getBoundingClientRect().width || 0,
      );
      const selector = root.querySelector(".global-device-context");
      const selectorWidth = Math.max(
        selector?.clientWidth || 0,
        selector?.getBoundingClientRect().width || 0,
      );
      const hostWidth = Math.max(
        root.host?.clientWidth || 0,
        root.host?.getBoundingClientRect().width || 0,
      );
      const measuredWidth = directWidth > 1
        ? directWidth
        : selectorWidth > 1
          ? selectorWidth
          : hostWidth;
      if (measuredWidth > 1) baseWidth = measuredWidth;
      if (baseWidth > 1) surface.style.width = `${baseWidth}px`;
      const rendered = surface.getBoundingClientRect().height / Math.max(state.scale, .01);
      baseHeight = Math.max(1, surface.scrollHeight, Number.isFinite(rendered) ? rendered : 0);
    };
    const bounds = () => ({
      minX:Math.min(0, viewport.clientWidth - baseWidth * state.scale),
      minY:Math.min(0, viewport.clientHeight - baseHeight * state.scale),
      overflowX:baseWidth * state.scale > viewport.clientWidth + .5,
      overflowY:baseHeight * state.scale > viewport.clientHeight + .5,
    });
    const clampPosition = () => {
      if (state.scale <= 1) { state.x = 0; state.y = 0; return; }
      const b = bounds();
      state.x = b.overflowX ? Math.min(0, Math.max(b.minX, state.x)) : 0;
      state.y = b.overflowY ? Math.min(0, Math.max(b.minY, state.y)) : 0;
    };
    const apply = ({ remeasure=false, persist=false } = {}) => {
      if (remeasure) measure();
      clampPosition();
      const native = state.scale <= 1;
      if (viewport.classList.contains("native-scroll") !== native) {
        viewport.classList.toggle("native-scroll", native);
        viewport.classList.toggle("zoomed", !native);
      }
      const stageWidth = `${Math.max(viewport.clientWidth, baseWidth * state.scale)}px`;
      const stageHeight = `${Math.max(viewport.clientHeight, baseHeight * state.scale)}px`;
      const transform = native
        ? `scale(${state.scale})`
        : `translate3d(${state.x}px,${state.y}px,0) scale(${state.scale})`;
      if (stage.style.width !== stageWidth) stage.style.width = stageWidth;
      if (stage.style.height !== stageHeight) stage.style.height = stageHeight;
      if (surface.style.transform !== transform) surface.style.transform = transform;
      if (!native) {
        if (viewport.scrollLeft) viewport.scrollLeft = 0;
        if (viewport.scrollTop) viewport.scrollTop = 0;
      }
      this.__starkZoomV054 = state.scale;
      if (persist) this._saveStateV065(key, state);
    };
    const showToast = () => {
      let toast = viewport.querySelector(":scope > .zoom-toast-v065");
      if (!toast) {
        toast = document.createElement("div");
        toast.className = "zoom-toast-v065";
        toast.setAttribute("role", "status");
        toast.textContent = "Масштаб 100%";
        viewport.append(toast);
      }
      clearTimeout(this.__starkToastTimerV065);
      requestAnimationFrame(() => toast.classList.add("visible"));
      this.__starkToastTimerV065 = setTimeout(() => toast.classList.remove("visible"), 1250);
    };
    const reset = (notify=true) => {
      state.scale = 1; state.x = 0; state.y = 0;
      viewport.scrollTo({ left:0, top:0, behavior:"auto" });
      apply({ persist:true });
      if (notify) showToast();
    };
    const resetPosition = ({ persist=true } = {}) => {
      state.x = 0; state.y = 0;
      viewport.scrollTo({ left:0, top:0, behavior:"auto" });
      apply({ remeasure:true, persist });
    };
    const switchContext = (nextKey) => {
      const normalized = nextKey || "default";
      if (normalized === key) {
        resetPosition({ persist:true });
        return;
      }
      this._saveStateV065(key, state);
      key = normalized;
      viewport.dataset.stateKeyV065 = key;
      const next = this._loadStateV065(key);
      state.scale = next.scale;
      state.x = next.x;
      state.y = next.y;
      viewport.scrollTo({ left:0, top:0, behavior:"auto" });
      apply({ remeasure:true, persist:true });
    };
    const contentPoint = (focal) => state.scale <= 1
      ? { x:focal.x / state.scale, y:(viewport.scrollTop + focal.y) / state.scale }
      : { x:(focal.x - state.x) / state.scale, y:(focal.y - state.y) / state.scale };
    const setAround = (next, focal, anchor) => {
      state.scale = clampScale(next);
      if (state.scale > 1) {
        state.x = focal.x - anchor.x * state.scale;
        state.y = focal.y - anchor.y * state.scale;
        apply();
      } else {
        state.x = 0; state.y = 0;
        apply();
        viewport.scrollLeft = 0;
        viewport.scrollTop = Math.max(0, anchor.y * state.scale - focal.y);
      }
    };

    surface.style.zoom = "";
    surface.style.left = "0";
    surface.style.transformOrigin = "0 0";
    measure();
    apply();

    viewport.addEventListener("touchstart", (event) => {
      if (event.touches.length >= 2) {
        const [a,b] = event.touches;
        const focal = midpoint(a,b,viewport);
        multi = true; pan = null;
        pinch = { distance:Math.max(1,distance(a,b)), scale:state.scale, anchor:contentPoint(focal), startedAt:performance.now(), midpoint:pageMidpoint(a,b), moved:false };
        this.__starkGuardUntilV065 = Infinity;
        Array.from(event.touches).forEach((touch) => cancelHold(root.elementFromPoint?.(touch.clientX,touch.clientY) || document.elementFromPoint(touch.clientX,touch.clientY)));
        event.preventDefault();
      } else if (event.touches.length === 1 && state.scale > 1 && !multi) {
        const touch = event.touches[0];
        pan = { clientX:touch.clientX, clientY:touch.clientY, x:state.x, y:state.y, target:event.target, moved:false };
      }
    }, { passive:false });

    viewport.addEventListener("touchmove", (event) => {
      if (event.touches.length >= 2 && pinch) {
        const [a,b] = event.touches;
        const focal = midpoint(a,b,viewport);
        const currentDistance = distance(a,b);
        setAround(pinch.scale * currentDistance / pinch.distance, focal, pinch.anchor);
        if (pointDistance(pinch.midpoint,pageMidpoint(a,b)) > TAP_MOVE || Math.abs(currentDistance-pinch.distance) > TAP_MOVE) pinch.moved = true;
        event.preventDefault();
        return;
      }
      if (!pan || event.touches.length !== 1 || state.scale <= 1) return;
      const touch = event.touches[0];
      const dx = touch.clientX-pan.clientX, dy = touch.clientY-pan.clientY;
      if (!pan.moved && Math.hypot(dx,dy) < PAN_THRESHOLD) return;
      if (!pan.moved) { pan.moved=true; this.__starkGuardUntilV065=Infinity; cancelHold(pan.target); }
      const b = bounds();
      if (b.overflowX) state.x = pan.x + dx;
      if (b.overflowY) state.y = pan.y + dy;
      apply();
      event.preventDefault();
    }, { passive:false });

    viewport.addEventListener("touchend", (event) => {
      // Keep the original two-finger gesture until the second finger leaves.
      // Clearing `pinch` on the first lift made a two-finger tap impossible to
      // complete and therefore broke the two-finger double-tap reset.
      if (multi && event.touches.length === 1) {
        pan=null;
        event.preventDefault();
        return;
      }
      if (event.touches.length) return;
      const completed = pinch;
      const wasMulti = multi;
      const moved = Boolean(pan?.moved);
      pinch=null; pan=null; multi=false;
      if (state.scale >= SNAP_MIN && state.scale <= SNAP_MAX && state.scale !== 1) {
        state.scale=1; state.x=0; state.y=0; apply({persist:true}); showToast();
      } else apply({persist:true});
      const now=performance.now();
      if (wasMulti) {
        event.preventDefault();
        this.__starkGuardUntilV065=now+GUARD_MS;
        const isTap=completed && !completed.moved && now-completed.startedAt<=TAP_DURATION;
        if (isTap) {
          if (twoTap && now-twoTap.at<=DOUBLE_TAP_DELAY && pointDistance(twoTap.midpoint,completed.midpoint)<=48) { twoTap=null; reset(true); }
          else twoTap={at:now,midpoint:completed.midpoint};
        } else twoTap=null;
      } else if (moved) this.__starkGuardUntilV065=now+GUARD_MS;
    }, { passive:false });
    viewport.addEventListener("touchcancel", () => { pinch=null;pan=null;multi=false;apply({persist:true});this.__starkGuardUntilV065=performance.now()+GUARD_MS; }, { passive:true });
    viewport.addEventListener("click", (event) => {
      if (this.__starkGuardUntilV065===Infinity || performance.now()<Number(this.__starkGuardUntilV065||0)) { event.preventDefault();event.stopImmediatePropagation(); }
    }, { capture:true });

    root.querySelectorAll(".bottom-nav-v051 [data-view-v051]").forEach((button) => button.addEventListener("click", (event) => {
      if (this.__starkGuardUntilV065===Infinity || performance.now()<Number(this.__starkGuardUntilV065||0)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      state.x=0;state.y=0;viewport.scrollTo({left:0,top:0,behavior:"auto"});this._saveStateV065(key,state);
    }, { capture:true }));

    const resize = () => requestAnimationFrame(() => apply({remeasure:true}));
    if (typeof ResizeObserver === "function") { this.__starkResizeObserverV065=new ResizeObserver(resize);this.__starkResizeObserverV065.observe(surface); }
    window.addEventListener("resize",resize,{passive:true});
    window.visualViewport?.addEventListener("resize",resize,{passive:true});
    this.__starkResizeCleanupV065=()=>{window.removeEventListener("resize",resize);window.visualViewport?.removeEventListener("resize",resize);};
    this.__starkCanvasControllerV065={
      viewport,
      surface,
      state,
      refresh:()=>apply({remeasure:true}),
      resetPosition,
      switchContext,
      reset,
    };
    requestAnimationFrame(() => apply({remeasure:true}));
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    const root=this.shadowRoot;
    if (!root) return;
    const subtitle=root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent=`UPS Control Center · UI v${UI_VERSION}`;
    const viewport=root.querySelector(".zoom-viewport-v060,.zoom-viewport-v057");
    if (viewport) this._installStandardCanvasV065(viewport);
    if (!root.querySelector("style[data-stark-ui-v065]")) {
      const style=document.createElement("style");
      style.dataset.starkUiV065="true";
      style.textContent=`
        .app-header{display:grid!important;grid-template-columns:52px minmax(0,1fr) 52px!important;align-items:center!important;min-height:62px!important;gap:0!important;margin:0 0 8px!important;padding:0!important}
        .app-header .title-wrap{grid-column:2!important;justify-self:center!important;text-align:center!important;min-width:0!important}.app-header .title-icon{display:none!important}
        .app-header h1{font-size:21px!important;font-weight:800!important}.app-header .subtitle{font-size:12px!important;font-weight:560!important;color:var(--secondary-text-color)!important}
        .app-header .system-menu-v056,.app-header .refresh{width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important;border-radius:16px!important;border:1px solid var(--divider-color)!important;background:var(--card-background-color)!important;box-shadow:var(--ha-card-box-shadow,0 2px 8px rgba(0,0,0,.12))!important;padding:0!important;display:grid!important;place-items:center!important}
        .app-header .system-menu-v056{grid-column:1!important;grid-row:1!important;justify-self:start!important;color:var(--primary-text-color)!important}.app-header .refresh{grid-column:3!important;grid-row:1!important;justify-self:end!important;color:var(--primary-color)!important}
        .app-header .system-menu-v056 ha-icon,.app-header .refresh ha-icon{--mdc-icon-size:25px!important}
        .tabs.bottom-nav-v051{position:relative!important;inset:auto!important;width:100%!important;margin:0!important;padding:6px max(6px,env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) max(6px,env(safe-area-inset-left,0px))!important;border-radius:0!important;border-top:1px solid var(--divider-color)!important;background:var(--card-background-color)!important;box-shadow:0 -5px 22px rgba(23,45,76,.08)!important;z-index:30!important}
        .bottom-nav-v051 .tab{min-height:52px!important;height:auto!important;border-radius:14px!important;font-size:12px!important;font-weight:700!important;color:var(--secondary-text-color)!important;background:transparent!important;box-shadow:none!important}
        .bottom-nav-v051 .tab ha-icon{--mdc-icon-size:26px!important}.bottom-nav-v051 .tab span{font-size:12px!important;font-weight:700!important;line-height:14px!important;white-space:nowrap!important}
        .bottom-nav-v051 .tab.active{color:var(--primary-color)!important;background:color-mix(in srgb,var(--primary-color) 11%,transparent)!important;box-shadow:none!important}
        .zoom-viewport-v065{position:relative;min-width:0;min-height:0;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.zoom-viewport-v065.native-scroll{overflow-x:hidden!important;overflow-y:auto!important;touch-action:pan-y!important}.zoom-viewport-v065.zoomed{overflow:hidden!important;touch-action:none!important}
        .zoom-stage-v065{position:relative;min-width:100%;min-height:100%;overflow:visible}.zoom-surface-v065{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
        .zoom-toast-v065{position:absolute;left:50%;bottom:12px;transform:translate(-50%,8px);opacity:0;pointer-events:none;padding:8px 13px;border-radius:999px;background:rgba(20,24,31,.88);color:#fff;font-size:12px;font-weight:700;transition:.18s;z-index:50}.zoom-toast-v065.visible{opacity:1;transform:translate(-50%,0)}
        @media(max-width:390px){.app-header{grid-template-columns:48px minmax(0,1fr) 48px!important;min-height:60px!important}}
      `;
      root.append(style);
    }
  };
}
})();
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v065.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v066.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.6.6";
const UPS_ARTWORK =
  "/stark_solarpower_panel/assets/stark-country-1000-online.png?v=0.6.6";

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (Panel && !Panel.prototype.__starkUiV066) {
  Panel.prototype.__starkUiV066 = true;

  Panel.prototype._connectionStatusV066 = function (device) {
    const cloud = this._isOn(device, "cloud_connected");
    const stale = this._freshnessFlag(device);

    const info = this._transportInfo(device);
    if (info?.source === "local") return {
      channel: {label: info.local_connected === true ? "Локально · NUT" : "Нет связи NUT", tone: info.local_connected === true ? "good" : "bad", kind:"local"},
      freshness: stale === false ? {label:"Опрос NUT принят", tone:"current"} :
        stale === true ? {label:"Опрос NUT устарел", tone:"warn"} : {label:"Нет данных", tone:"unknown"}
    };
    if (info?.source === "none") return {
      channel: {label:"Нет актуального источника", tone:"bad", kind:info.connection_mode === "local" ? "local" : "cloud"},
      freshness: {label:"Нет данных", tone:"unknown"}
    };

    const channel = cloud === true
      ? (info ? { label:"Облако (резерв)", tone:"good" } : { label:"Облако", tone:"good" })
      : cloud === false
        ? { label:"Нет связи", tone:"bad" }
        : { label:"Нет данных", tone:"unknown" };
    const freshness = stale === false
      ? { label:"Данные актуальны", tone:"current" }
      : stale === true
        ? { label:"Данные устарели", tone:"warn" }
        : { label:"Нет данных", tone:"unknown" };

    return { channel, freshness };
  };

  Panel.prototype._powerStatusV066 = function (device) {
    const mode = this._mode(device);
    const onBattery = mode === "battery_mode" || this._isOn(device, "on_battery") === true;
    if (onBattery) {
      return {
        title:"От батареи",
        detail:`Нагрузка питается от АКБ · Выход ${this._format(device, "output_voltage")}`,
        tone:"warn",
      };
    }
    if (mode === "line_mode") {
      return {
        title:"От сети",
        detail:`Выход ${this._format(device, "output_voltage")} · ${this._format(device, "output_frequency")}`,
        tone:"good",
      };
    }
    if (mode === "fault_mode") {
      return {
        title:"Не определено",
        detail:"UPS сообщает аварийный режим",
        tone:"bad",
      };
    }
    return {
      title:"Не определено",
      detail:"Режим электропитания достоверно не установлен",
      tone:"unknown",
    };
  };

  Panel.prototype._renderOverviewV051 = function () {
    const device = this._selectedDeviceV051();
    if (!device) return this._empty("UPS не найдены");

    const power = this._powerStatusV066(device);
    const connection = this._connectionStatusV066(device);
    const battery = this._numeric(device, "battery_capacity");
    const load = this._numeric(device, "output_load");
    const background = this._heroBackgroundV051(device);

    return `<section class="overview-v051 overview-v066">
      <article class="ups-hero-v051 card-v051 ${esc(power.tone)}" style="--hero-background-v051:url('${esc(background)}')">
        <div class="hero-head-v051">
          <div class="hero-copy-v051">
            <span>ПИТАНИЕ</span>
            <h2>${esc(power.title)}</h2>
            <p>${esc(power.detail)}</p>
          </div>
          <div class="freshness-v051 connection-v066 ${esc(connection.channel.tone)}" role="status" aria-live="polite" aria-label="${esc(connection.channel.label)} · ${esc(connection.freshness.label)}">
            <span class="connection-lamp-v066" aria-hidden="true"></span>
            <span class="connection-copy-v066">
              <strong>${esc(connection.channel.label)}</strong>
              <small class="${esc(connection.freshness.tone)}">${esc(connection.freshness.label)}</small>
            </span>
          </div>
        </div>

        <div class="hero-scene-v051">
          <div class="scene-node-v051 grid" ${this._entityId(device, "input_voltage") ? `data-entity="${esc(this._entityId(device, "input_voltage"))}"` : ""}>
            <ha-icon icon="mdi:transmission-tower"></ha-icon>
            <div><span>Сеть</span><strong>${esc(this._format(device, "input_voltage"))}</strong></div>
          </div>
          <div class="scene-node-v051 load" ${this._entityId(device, "output_load") ? `data-entity="${esc(this._entityId(device, "output_load"))}"` : ""}>
            <ha-icon icon="mdi:monitor-dashboard"></ha-icon>
            <div><span>Нагрузка</span><strong>${load === null ? "—" : `${Math.round(load)} %`}</strong></div>
          </div>
          <img class="ups-art-v051" src="${UPS_ARTWORK}" alt="Stark Country 1000 ONLINE (16A)" loading="eager" decoding="sync" fetchpriority="high" ${this._entityId(device, "mode") ? `data-entity="${esc(this._entityId(device, "mode"))}"` : ""}>
          <div class="scene-node-v051 battery" ${this._entityId(device, "battery_capacity") ? `data-entity="${esc(this._entityId(device, "battery_capacity"))}"` : ""}>
            <ha-icon icon="mdi:battery"></ha-icon>
            <div><span>АКБ</span><strong>${battery === null ? "—" : `${Math.round(battery)} %`}</strong></div>
          </div>
        </div>
      </article>
    </section>`;
  };

  const previousRender = Panel.prototype._render;
  Panel.prototype._render = function () {
    previousRender.call(this);
    const root = this.shadowRoot;
    if (!root) return;

    const subtitle = root.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;

    if (!root.querySelector("style[data-stark-ui-v066]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV066 = "true";
      style.textContent = `
        /* UI 0.6.6: Overview contains one visual source of truth. */
        .overview-v066 { gap:0 !important; }
        .overview-v066 .ups-hero-v051 { min-height:0; }
        .overview-v066 .hero-scene-v051 { height:360px !important; }
        .overview-v066 .hero-copy-v051 { min-width:0; max-width:48%; }

        .connection-v066 {
          min-height:48px !important;
          max-width:52% !important;
          gap:10px !important;
          padding:12px 14px !important;
          border-radius:18px !important;
          color:var(--primary-text-color) !important;
        }
        .connection-lamp-v066 {
          width:10px;
          height:10px;
          flex:0 0 10px;
          border-radius:50%;
          background:var(--disabled-text-color);
          box-shadow:0 0 0 3px color-mix(in srgb,var(--disabled-text-color) 12%,transparent);
        }
        .connection-v066.good .connection-lamp-v066 { background:var(--success-color,#2eae55); box-shadow:0 0 0 3px color-mix(in srgb,var(--success-color,#2eae55) 12%,transparent); }
        .connection-v066.bad .connection-lamp-v066 { background:var(--error-color,#d93b3b); box-shadow:0 0 0 3px color-mix(in srgb,var(--error-color,#d93b3b) 12%,transparent); }
        .connection-copy-v066 { min-width:0; display:grid; gap:2px; text-align:left; }
        .connection-copy-v066 strong { color:var(--disabled-text-color); font-size:15px; font-weight:700; line-height:1.1; }
        .connection-v066.good .connection-copy-v066 strong { color:var(--success-color,#2eae55); }
        .connection-v066.bad .connection-copy-v066 strong { color:var(--error-color,#d93b3b); }
        .connection-copy-v066 small { color:var(--secondary-text-color); font-size:12px; font-weight:550; line-height:1.15; }
        .connection-copy-v066 small.warn { color:var(--warning-color,#ed8b00); font-weight:650; }
        .connection-copy-v066 small.unknown { color:var(--secondary-text-color); }

        @media (max-width:430px) {
          .overview-v066 .hero-scene-v051 { height:360px !important; }
          .connection-v066 { max-width:51% !important; }
          .overview-v066 .hero-copy-v051 p { max-width:230px; }
        }
      `;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v066.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v067.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.6.7";

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (Panel && !Panel.prototype.__starkUiV067) {
  Panel.prototype.__starkUiV067 = true;

  const previousOverview = Panel.prototype._renderOverviewV051;
  const previousRender = Panel.prototype._render;

  Panel.prototype._renderOverviewV051 = function () {
    const html = previousOverview.call(this);
    const device = this._selectedDeviceV051();
    if (!device || !html.includes('class="overview-v051 overview-v066"')) return html;

    const battery = this._numeric(device, "battery_capacity");
    const reserve = this._reserveV050(device, battery !== null);
    const entityId = this._entityId(device, "battery_capacity");

    // This style is part of the initial work-surface markup. The zoom engine
    // therefore measures the final geometry instead of observing a later CSS
    // height change and briefly collapsing/repositioning the iOS canvas.
    const stableStyle = `<style data-stark-overview-v067>
      section.overview-v066 { gap:10px !important; }
      section.overview-v066 .ups-hero-v051 { min-height:0; }
      section.overview-v066 .hero-scene-v051 { height:360px !important; }
      section.overview-v066 .hero-copy-v051 { min-width:0; max-width:48%; }
      section.overview-v066 .connection-v066 {
        min-height:48px !important;
        max-width:52% !important;
        gap:10px !important;
        padding:12px 14px !important;
        border-radius:18px !important;
        color:var(--primary-text-color) !important;
      }
      section.overview-v066 .connection-lamp-v066 {
        width:10px; height:10px; flex:0 0 10px; border-radius:50%;
        background:var(--disabled-text-color);
        box-shadow:0 0 0 3px color-mix(in srgb,var(--disabled-text-color) 12%,transparent);
      }
      section.overview-v066 .connection-v066.good .connection-lamp-v066 { background:var(--success-color,#2eae55); box-shadow:0 0 0 3px color-mix(in srgb,var(--success-color,#2eae55) 12%,transparent); }
      section.overview-v066 .connection-v066.bad .connection-lamp-v066 { background:var(--error-color,#d93b3b); box-shadow:0 0 0 3px color-mix(in srgb,var(--error-color,#d93b3b) 12%,transparent); }
      section.overview-v066 .connection-copy-v066 { min-width:0; display:grid; gap:2px; text-align:left; }
      section.overview-v066 .connection-copy-v066 strong { color:var(--disabled-text-color); font-size:15px; font-weight:700; line-height:1.1; }
      section.overview-v066 .connection-v066.good .connection-copy-v066 strong { color:var(--success-color,#2eae55); }
      section.overview-v066 .connection-v066.bad .connection-copy-v066 strong { color:var(--error-color,#d93b3b); }
      section.overview-v066 .connection-copy-v066 small { color:var(--secondary-text-color); font-size:12px; font-weight:550; line-height:1.15; }
      section.overview-v066 .connection-copy-v066 small.warn { color:var(--warning-color,#ed8b00); font-weight:650; }
      .reserve-strip-v067 {
        min-height:50px; display:flex; align-items:center; justify-content:center; gap:10px;
        padding:10px 14px; border:1px solid color-mix(in srgb,var(--success-color,#2eae55) 28%,transparent);
        border-radius:18px; background:color-mix(in srgb,var(--success-color,#2eae55) 7%,var(--card-background-color));
        color:var(--success-color,#2eae55); box-shadow:0 5px 18px rgba(23,45,76,.05);
      }
      .reserve-strip-v067 ha-icon { --mdc-icon-size:25px; flex:0 0 auto; }
      .reserve-strip-v067 strong { font-size:15px; line-height:1.15; }
      .reserve-strip-v067.warn { color:var(--warning-color,#ed8b00); border-color:color-mix(in srgb,var(--warning-color,#ed8b00) 30%,transparent); background:color-mix(in srgb,var(--warning-color,#ed8b00) 7%,var(--card-background-color)); }
      .reserve-strip-v067.bad { color:var(--error-color,#d93b3b); border-color:color-mix(in srgb,var(--error-color,#d93b3b) 30%,transparent); background:color-mix(in srgb,var(--error-color,#d93b3b) 7%,var(--card-background-color)); }
      .reserve-strip-v067.unknown { color:var(--secondary-text-color); border-color:var(--divider-color); background:var(--card-background-color); }
      @media (max-width:430px) {
        section.overview-v066 .hero-scene-v051 { height:360px !important; }
        section.overview-v066 .connection-v066 { max-width:51% !important; }
        section.overview-v066 .hero-copy-v051 p { max-width:230px; }
      }
    </style>`;

    const reserveStrip = `<div class="reserve-strip-v067 ${esc(reserve.tone)}" ${entityId ? `data-entity="${esc(entityId)}"` : ""}>
      <ha-icon icon="${esc(reserve.icon)}"></ha-icon>
      <strong>${esc(reserve.label)}</strong>
    </div>`;

    return stableStyle + html.replace("</section>", `${reserveStrip}</section>`);
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v067.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v068.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.6.8";
const TONES = ["good", "warn", "bad", "unknown", "current"];

function setText(root, selector, value) {
  const element = root?.querySelector(selector);
  if (!element) return false;
  const text = String(value ?? "");
  if (element.textContent !== text) element.textContent = text;
  return true;
}

function setTone(element, tone) {
  if (!element) return false;
  element.classList.remove(...TONES);
  if (tone) element.classList.add(tone);
  return true;
}

if (Panel && !Panel.prototype.__starkUiV068) {
  Panel.prototype.__starkUiV068 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._overviewStructureKeyV068 = function (device) {
    const entities = Object.entries(device?.entities || {})
      .map(([key, entityId]) => [key, entityId])
      .sort(([left], [right]) => left.localeCompare(right));
    return JSON.stringify([
      this._view,
      device?.id ?? null,
      device?.name ?? null,
      device?.model ?? null,
      entities,
    ]);
  };

  Panel.prototype._patchOverviewV068 = function (device) {
    const root = this.shadowRoot;
    const overview = root?.querySelector(".zoom-surface-v065 .overview-v066")
      || root?.querySelector(".overview-v066");
    if (!root || !overview || !device) return false;

    const power = this._powerStatusV066(device);
    const connection = this._connectionStatusV066(device);
    const battery = this._numeric(device, "battery_capacity");
    const load = this._numeric(device, "output_load");
    const reserve = this._reserveV050(device, battery !== null);

    setTone(overview.querySelector(".ups-hero-v051"), power.tone);
    setText(overview, ".hero-copy-v051 h2", power.title);
    setText(overview, ".hero-copy-v051 p", power.detail);

    const connectionPlaque = overview.querySelector(".connection-v066");
    setTone(connectionPlaque, connection.channel.tone);
    setText(overview, ".connection-copy-v066 strong", connection.channel.label);
    const freshness = overview.querySelector(".connection-copy-v066 small");
    setTone(freshness, connection.freshness.tone);
    if (freshness && freshness.textContent !== connection.freshness.label) {
      freshness.textContent = connection.freshness.label;
    }

    setText(overview, ".scene-node-v051.grid strong", this._format(device, "input_voltage"));
    setText(overview, ".scene-node-v051.load strong", load === null ? "—" : `${Math.round(load)} %`);
    setText(overview, ".scene-node-v051.battery strong", battery === null ? "—" : `${Math.round(battery)} %`);

    const reserveStrip = overview.querySelector(".reserve-strip-v067");
    setTone(reserveStrip, reserve.tone);
    const reserveIcon = reserveStrip?.querySelector("ha-icon");
    if (reserveIcon?.getAttribute("icon") !== reserve.icon) {
      reserveIcon?.setAttribute("icon", reserve.icon);
    }
    setText(overview, ".reserve-strip-v067 strong", reserve.label);

    setText(root, ".subtitle", `UPS Control Center · UI v${UI_VERSION}`);
    return true;
  };

  Panel.prototype._render = function () {
    const device = this._selectedDeviceV051?.();
    const structureKey = this._view === "overview" && device
      ? this._overviewStructureKeyV068(device)
      : null;

    // Telemetry updates must not replace the Overview DOM. Keeping the same
    // image, canvas and zoom nodes prevents iOS WebView flashes and preserves
    // the user's current scale, pan and native scroll position.
    if (
      structureKey
      && this._overviewStructureCacheV068 === structureKey
      && this._patchOverviewV068(device)
    ) {
      return;
    }

    previousRender.call(this);

    const renderedDevice = this._selectedDeviceV051?.();
    this._overviewStructureCacheV068 = this._view === "overview" && renderedDevice
      ? this._overviewStructureKeyV068(renderedDevice)
      : null;
    setText(this.shadowRoot, ".subtitle", `UPS Control Center · UI v${UI_VERSION}`);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v068.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v069.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.6.9";

function sameTreeShape(current, desired) {
  if (!current || !desired || current.nodeType !== desired.nodeType) return false;
  if (current.nodeType === Node.ELEMENT_NODE && current.tagName !== desired.tagName) return false;
  if (current.childNodes.length !== desired.childNodes.length) return false;
  for (let index = 0; index < current.childNodes.length; index += 1) {
    if (!sameTreeShape(current.childNodes[index], desired.childNodes[index])) return false;
  }
  return true;
}

function sameChildrenShape(current, desired) {
  if (current.childNodes.length !== desired.childNodes.length) return false;
  for (let index = 0; index < current.childNodes.length; index += 1) {
    if (!sameTreeShape(current.childNodes[index], desired.childNodes[index])) return false;
  }
  return true;
}

function syncAttributes(current, desired) {
  for (const attribute of Array.from(current.attributes)) {
    if (!desired.hasAttribute(attribute.name)) current.removeAttribute(attribute.name);
  }
  for (const attribute of Array.from(desired.attributes)) {
    if (current.getAttribute(attribute.name) !== attribute.value) {
      current.setAttribute(attribute.name, attribute.value);
    }
  }
}

function syncTree(current, desired) {
  if (current.nodeType === Node.TEXT_NODE) {
    if (current.nodeValue !== desired.nodeValue) current.nodeValue = desired.nodeValue;
    return;
  }
  if (current.nodeType === Node.ELEMENT_NODE) syncAttributes(current, desired);
  for (let index = 0; index < current.childNodes.length; index += 1) {
    syncTree(current.childNodes[index], desired.childNodes[index]);
  }
}

function syncChildren(current, desired) {
  for (let index = 0; index < current.childNodes.length; index += 1) {
    syncTree(current.childNodes[index], desired.childNodes[index]);
  }
}

if (Panel && !Panel.prototype.__starkUiV069) {
  Panel.prototype.__starkUiV069 = true;

  const previousRender = Panel.prototype._render;

  Panel.prototype._liveStructureKeyV069 = function () {
    const devices = (this._devices || []).map((device) => [
      device.id,
      device.name,
      device.model,
      Object.entries(device.entities || {})
        .map(([key, entityId]) => [key, entityId])
        .sort(([left], [right]) => left.localeCompare(right)),
    ]);
    return JSON.stringify([
      this._view,
      this._selectedUpsId?.() || null,
      Boolean(this._menuOpen),
      devices,
    ]);
  };

  Panel.prototype._renderLiveViewV069 = function () {
    if (this._view === "overview") return this._renderOverviewV051();
    if (this._view === "ups") return this._renderUpsV051();
    if (this._view === "history") return this._renderHistory();
    if (this._view === "events") return this._renderEventsV051();
    if (this._view === "diagnostics") return this._renderDiagnostics();
    return null;
  };

  Panel.prototype._patchLiveViewV069 = function () {
    const root = this.shadowRoot;
    const current = root?.querySelector(".zoom-surface-v065")
      || root?.querySelector(".zoom-content-v057");
    const markup = this._renderLiveViewV069();
    if (!root || !current || typeof markup !== "string") return false;

    const template = document.createElement("template");
    template.innerHTML = markup;
    // The permanent selector above the canvas supersedes the legacy local
    // Diagnostics selector, which the normal render pipeline also removes.
    template.content.querySelectorAll(".device-switcher").forEach((node) => node.remove());
    // The zoom installer moves app.children, not top-level whitespace nodes.
    // Mirror that exact shape for multi-root Diagnostics markup.
    Array.from(template.content.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && !node.nodeValue.trim()) node.remove();
    });

    if (!sameChildrenShape(current, template.content)) return false;
    syncChildren(current, template.content);

    const subtitle = root.querySelector(".subtitle");
    if (subtitle && subtitle.textContent !== `UPS Control Center · UI v${UI_VERSION}`) {
      subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
    }
    return true;
  };

  Panel.prototype._render = function () {
    const canPatch = Boolean(
      this._hass
      && !this._loadingRegistry
      && !this._registryError
      && this._devices?.length
    );
    const structureKey = canPatch ? this._liveStructureKeyV069() : null;

    if (
      structureKey
      && this._liveStructureCacheV069 === structureKey
      && this._patchLiveViewV069()
    ) {
      return;
    }

    // Force the older Overview-only guard to yield whenever the selected
    // view/device structure actually changed and a complete render is needed.
    this._overviewStructureCacheV068 = null;
    previousRender.call(this);

    this._liveStructureCacheV069 = canPatch ? this._liveStructureKeyV069() : null;
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v069.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v070.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.7.0";

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

if (Panel && !Panel.prototype.__starkUiV070) {
  Panel.prototype.__starkUiV070 = true;

  const previousOverview = Panel.prototype._renderOverviewV051;
  const previousRender = Panel.prototype._render;

  Panel.prototype._batteryFactV070 = function (device, key, label) {
    const entityId = this._entityId(device, key);
    return `<div class="battery-fact-v070" ${entityId ? `data-entity="${esc(entityId)}"` : ""}>
      <span>${esc(label)}</span>
      <strong>${esc(this._format(device, key, "—"))}</strong>
    </div>`;
  };

  Panel.prototype._renderOverviewV051 = function () {
    const html = previousOverview.call(this);
    const device = this._selectedDeviceV051();
    if (!device || !html.includes('class="overview-v051 overview-v066"')) return html;

    const stableStyle = `<style data-stark-overview-v070>
      section.overview-v066 .scene-node-v051.battery {
        top:72px !important;
        bottom:auto !important;
      }
      .battery-details-v070 {
        padding:12px 14px;
        border:1px solid color-mix(in srgb,var(--success-color,#2eae55) 24%,var(--divider-color));
        border-radius:22px;
        background:var(--card-background-color);
        box-shadow:0 5px 18px rgba(23,45,76,.05);
      }
      .battery-details-head-v070 {
        display:flex; align-items:center; gap:8px; margin-bottom:10px;
      }
      .battery-details-head-v070 ha-icon {
        --mdc-icon-size:23px; color:var(--success-color,#2eae55); flex:0 0 auto;
      }
      .battery-details-head-v070 strong {
        font-size:17px; line-height:1.1;
      }
      .battery-details-head-v070 small {
        margin-left:auto; color:var(--secondary-text-color); font-size:11px; line-height:1.1;
      }
      .battery-facts-v070 {
        display:grid; grid-template-columns:repeat(4,minmax(0,1fr));
      }
      .battery-fact-v070 {
        min-width:0; padding:0 9px; border-left:1px solid var(--divider-color);
      }
      .battery-fact-v070:first-child { padding-left:0; border-left:0; }
      .battery-fact-v070:last-child { padding-right:0; }
      .battery-fact-v070 span,.battery-fact-v070 strong { display:block; }
      .battery-fact-v070 span {
        min-height:24px; color:var(--secondary-text-color); font-size:11px; line-height:1.1;
      }
      .battery-fact-v070 strong {
        margin-top:4px; color:var(--primary-text-color); font-size:15px; line-height:1.1;
        overflow-wrap:anywhere;
      }
      @media(max-width:390px) {
        section.overview-v066 .scene-node-v051.battery { top:68px !important; }
        .battery-details-v070 { padding:11px 12px; }
        .battery-details-head-v070 small { display:none; }
        .battery-fact-v070 { padding:0 6px; }
        .battery-fact-v070 span { font-size:10px; }
        .battery-fact-v070 strong { font-size:14px; }
      }
    </style>`;

    const details = `<article class="battery-details-v070">
      <div class="battery-details-head-v070">
        <ha-icon icon="mdi:battery-heart-variant"></ha-icon>
        <strong>Батарея</strong>
        <small>Расширенная телеметрия</small>
      </div>
      <div class="battery-facts-v070">
        ${this._batteryFactV070(device, "battery_voltage", "Напряжение")}
        ${this._batteryFactV070(device, "battery_piece_number", "Количество АКБ")}
        ${this._batteryFactV070(device, "charger_temperature", "Темп. ЗУ")}
        ${this._batteryFactV070(device, "battery_remain_time", "Остаток RAW")}
      </div>
    </article>`;

    return stableStyle + html.replace("</section>", `${details}</section>`);
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v070.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v071.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.7.1";

if (Panel && !Panel.prototype.__starkUiV071) {
  Panel.prototype.__starkUiV071 = true;

  // Gesture completion and post-pinch navigation suppression are implemented
  // by the permanent canvas layer in v065; this layer only finalizes layout.

  const previousOverview = Panel.prototype._renderOverviewV051;
  const previousRender = Panel.prototype._render;

  Panel.prototype._renderOverviewV051 = function () {
    const html = previousOverview.call(this);
    if (!html.includes('class="overview-v051 overview-v066"')) return html;

    return `<style data-stark-overview-v071>
      /* Keep the capacity plaque visually separate from the cabinet. */
      section.overview-v066 .scene-node-v051.battery {
        top:58px !important;
        bottom:auto !important;
      }
      /* The long fallback state is one calm line; normal mode titles keep
         their established 35–38 px hierarchy. */
      section.overview-v066 .ups-hero-v051.unknown .hero-copy-v051 h2,
      section.overview-v066 .ups-hero-v051.bad .hero-copy-v051 h2 {
        white-space:nowrap;
        overflow-wrap:normal;
        font-size:clamp(23px,6.4vw,29px) !important;
        letter-spacing:-.035em;
      }
      @media(max-width:390px) {
        section.overview-v066 .scene-node-v051.battery { top:54px !important; }
      }
    </style>${html}`;
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v071.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v080.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.8.0";
const TONES = ["good", "warn", "bad", "unknown", "current"];

function sameTreeShape(current, desired) {
  if (!current || !desired || current.nodeType !== desired.nodeType) return false;
  if (current.nodeType === Node.ELEMENT_NODE && current.tagName !== desired.tagName) return false;
  if (current.childNodes.length !== desired.childNodes.length) return false;
  for (let index = 0; index < current.childNodes.length; index += 1) {
    if (!sameTreeShape(current.childNodes[index], desired.childNodes[index])) return false;
  }
  return true;
}

function sameChildrenShape(current, desired) {
  if (current.childNodes.length !== desired.childNodes.length) return false;
  for (let index = 0; index < current.childNodes.length; index += 1) {
    if (!sameTreeShape(current.childNodes[index], desired.childNodes[index])) return false;
  }
  return true;
}

function syncAttributes(current, desired) {
  for (const attribute of Array.from(current.attributes)) {
    if (attribute.name === "open" && current.tagName === "DETAILS") continue;
    if (!desired.hasAttribute(attribute.name)) current.removeAttribute(attribute.name);
  }
  for (const attribute of Array.from(desired.attributes)) {
    if (current.getAttribute(attribute.name) !== attribute.value) {
      current.setAttribute(attribute.name, attribute.value);
    }
  }
}

function syncTree(current, desired) {
  if (current.nodeType === Node.TEXT_NODE) {
    if (current.nodeValue !== desired.nodeValue) current.nodeValue = desired.nodeValue;
    return;
  }
  if (current.nodeType === Node.ELEMENT_NODE) syncAttributes(current, desired);
  for (let index = 0; index < current.childNodes.length; index += 1) {
    syncTree(current.childNodes[index], desired.childNodes[index]);
  }
}

function syncChildren(current, desired) {
  for (let index = 0; index < current.childNodes.length; index += 1) {
    syncTree(current.childNodes[index], desired.childNodes[index]);
  }
}

function cleanTemplate(markup) {
  const template = document.createElement("template");
  template.innerHTML = markup;
  template.content.querySelectorAll(".device-switcher").forEach((node) => node.remove());
  Array.from(template.content.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE && !node.nodeValue.trim()) node.remove();
  });
  return template;
}

if (Panel && !Panel.prototype.__starkUiV080) {
  Panel.prototype.__starkUiV080 = true;

  const legacyRender = Panel.prototype._render;

  Panel.prototype._viewCacheKeyV080 = function () {
    const device = this._selectedUpsId?.() || this._diagnosticDeviceId || this._devices?.[0]?.id || "default";
    return `${device}::${this._view || "overview"}`;
  };

  Panel.prototype._renderViewMarkupV080 = function () {
    return this._renderLiveViewV069?.() ?? null;
  };

  Panel.prototype._viewStructureKeyV080 = function () {
    const device = this._selectedDeviceV051?.();
    const entities = Object.entries(device?.entities || {})
      .map(([name, entityId]) => [name, entityId])
      .sort(([left], [right]) => left.localeCompare(right));
    return JSON.stringify([this._view, device?.id || null, entities]);
  };

  Panel.prototype._bindViewEntitiesV080 = function (scope) {
    scope?.querySelectorAll("[data-entity]").forEach((element) => {
      if (element.dataset.starkBoundV080) return;
      element.dataset.starkBoundV080 = "true";
      const entityId = element.dataset.entity;
      if (!entityId) return;
      let timer = null;
      let fired = false;
      const clear = () => {
        if (timer) clearTimeout(timer);
        timer = null;
      };
      element.addEventListener("pointerdown", () => {
        fired = false;
        timer = setTimeout(() => {
          fired = true;
          this._showMoreInfo(entityId);
        }, 520);
      });
      element.addEventListener("pointerup", clear);
      element.addEventListener("pointercancel", clear);
      element.addEventListener("pointerleave", clear);
      if (element.classList.contains("history-link")) {
        element.addEventListener("click", (event) => {
          if (!fired) this._showMoreInfo(entityId);
          event.preventDefault();
        });
      }
    });
  };

  Panel.prototype._createCachedViewV080 = function (key, markup, structureKey) {
    const shell = this.__starkShellV080;
    if (!shell || typeof markup !== "string") return null;
    const view = document.createElement("div");
    view.className = "work-view-v080";
    view.dataset.cacheKeyV080 = key;
    view.__starkStructureKeyV080 = structureKey;
    view.hidden = true;
    const template = cleanTemplate(markup);
    view.append(template.content);
    this._bindViewEntitiesV080(view);
    shell.surface.append(view);
    shell.cache.set(key, view);
    return view;
  };

  Panel.prototype._patchCachedViewV080 = function (view, markup, structureKey) {
    if (!view || typeof markup !== "string") return false;
    const template = cleanTemplate(markup);
    if (
      view.__starkStructureKeyV080 === structureKey
      && sameChildrenShape(view, template.content)
    ) {
      syncChildren(view, template.content);
      return true;
    }

    // Only a real structural change may replace one cached work view. The
    // Header, selector, viewport, canvas, artwork owner and Bottom Tab Bar
    // remain the original mounted nodes.
    view.replaceChildren(template.content);
    view.__starkStructureKeyV080 = structureKey;
    this._bindViewEntitiesV080(view);
    return true;
  };

  Panel.prototype._syncShellControlsV080 = function () {
    const shell = this.__starkShellV080;
    if (!shell) return;
    const selectedId = this._selectedUpsId?.() || this._devices?.[0]?.id || null;
    shell.selector?.querySelectorAll("[data-ups-device]").forEach((button) => {
      const active = button.dataset.upsDevice === selectedId;
      if (button.classList.contains("active") !== active) {
        button.classList.toggle("active", active);
      }
      const pressed = active ? "true" : "false";
      if (button.getAttribute("aria-pressed") !== pressed) {
        button.setAttribute("aria-pressed", pressed);
      }
      const device = this._devices?.find((item) => item.id === button.dataset.upsDevice);
      const dot = button.querySelector(".device-health-dot");
      if (dot && device) {
        const tone = this._status?.(device)?.tone || "unknown";
        if (!dot.classList.contains(tone)) {
          dot.classList.remove(...TONES);
          dot.classList.add(tone);
        }
      }
    });
    shell.nav?.querySelectorAll("[data-view-v051]").forEach((button) => {
      const active = button.dataset.viewV051 === this._view;
      if (button.classList.contains("active") !== active) {
        button.classList.toggle("active", active);
      }
      if (active && button.getAttribute("aria-current") !== "page") {
        button.setAttribute("aria-current", "page");
      } else if (!active && button.hasAttribute("aria-current")) {
        button.removeAttribute("aria-current");
      }
    });
    const subtitle = shell.header?.querySelector(".subtitle");
    if (subtitle && subtitle.textContent !== `UPS Control Center · UI v${UI_VERSION}`) {
      subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
    }
  };

  Panel.prototype._installShellV080 = function () {
    const root = this.shadowRoot;
    const app = root?.querySelector("main.app");
    const header = app?.querySelector(":scope > .app-header");
    const selector = app?.querySelector(":scope > .global-device-context");
    const viewport = app?.querySelector(":scope > .zoom-viewport-v065");
    const surface = viewport?.querySelector(":scope > .zoom-stage-v065 > .zoom-surface-v065");
    const nav = app?.querySelector(":scope > .tabs.bottom-nav-v051");
    if (!root || !app || !header || !viewport || !surface || !nav) return false;

    const key = this._viewCacheKeyV080();
    const initial = document.createElement("div");
    initial.className = "work-view-v080";
    initial.dataset.cacheKeyV080 = key;
    initial.__starkStructureKeyV080 = this._viewStructureKeyV080();
    while (surface.firstChild) initial.append(surface.firstChild);
    initial.querySelectorAll("[data-entity]").forEach((element) => {
      // Initial view already owns the legacy listeners installed during the
      // one allowed complete mount. New cached views use the v0.8 binder.
      element.dataset.starkBoundV080 = "legacy";
    });
    surface.append(initial);

    this.__starkShellV080 = {
      app,
      header,
      selector,
      viewport,
      surface,
      nav,
      cache:new Map([[key, initial]]),
      activeKey:key,
      deviceId:this._stateKeyV065(),
    };
    this._syncShellControlsV080();
    this.__starkCanvasControllerV065?.refresh();
    return true;
  };

  Panel.prototype._reconcileShellV080 = function () {
    const shell = this.__starkShellV080;
    if (!shell || !shell.app.isConnected || !shell.viewport.isConnected) return false;

    const key = this._viewCacheKeyV080();
    const deviceId = this._stateKeyV065();
    const markup = this._renderViewMarkupV080();
    const structureKey = this._viewStructureKeyV080();
    let target = shell.cache.get(key);
    if (!target) target = this._createCachedViewV080(key, markup, structureKey);
    else this._patchCachedViewV080(target, markup, structureKey);
    if (!target) return false;

    const changedView = shell.activeKey !== key;
    const changedDevice = shell.deviceId !== deviceId;
    if (changedView) {
      shell.cache.forEach((view, viewKey) => { view.hidden = viewKey !== key; });
      shell.activeKey = key;
      shell.deviceId = deviceId;
      if (changedDevice) this.__starkCanvasControllerV065?.switchContext(deviceId);
      else this.__starkCanvasControllerV065?.resetPosition({ persist:true });
    } else {
      this.__starkCanvasControllerV065?.refresh();
    }

    this._syncShellControlsV080();
    return true;
  };

  Panel.prototype._render = function () {
    if (this.__starkShellV080 && this._reconcileShellV080()) return;

    legacyRender.call(this);
    if (
      this._hass
      && !this._loadingRegistry
      && !this._registryError
      && this._devices?.length
    ) {
      this._installShellV080();
    }

    const root = this.shadowRoot;
    if (!root || root.querySelector("style[data-stark-ui-v080]")) return;
    const style = document.createElement("style");
    style.dataset.starkUiV080 = "true";
    style.textContent = `
      /* NikaS Specialized Panel UI Standard v1.6. */
      :host {
        display:block!important;
        width:100%!important;
        position:relative!important;
        height:100%!important;
        min-height:0!important;
        overflow:hidden!important;
        overscroll-behavior:none!important;
      }
      main.app {
        width:100%!important;
        height:100%!important;
        max-height:100%!important;
        min-height:0!important;
        display:flex!important;
        flex-direction:column!important;
        overflow:hidden!important;
        padding-bottom:0!important;
      }
      .app-header,.global-device-context { flex:0 0 auto!important; }
      .app-header h1 { font-size:23px!important; font-weight:800!important; white-space:nowrap!important; }
      .app-header .subtitle { font-size:14px!important; font-weight:560!important; }
      .app-header .system-menu-v056,.app-header .refresh {
        box-shadow:0 7px 20px rgba(23,45,76,.08)!important;
      }
      .tabs.bottom-nav-v051 {
        padding:6px max(8px,env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px))!important;
      }
      .bottom-nav-v051 .tab {
        min-height:52px!important;
        gap:3px!important;
        padding:4px 2px!important;
        border-radius:16px!important;
      }
      .zoom-viewport-v065 {
        flex:1 1 auto!important;
        width:100%!important;
        height:auto!important;
        min-height:0!important;
        max-height:none!important;
        overflow-anchor:none!important;
        overscroll-behavior-x:none!important;
        overscroll-behavior-y:none!important;
      }
      .zoom-surface-v065,.work-view-v080 { width:100%; min-width:0; }
      .work-view-v080[hidden] { display:none!important; }

      /* v1.6 typography envelope: meaningful phone text is 12–25 px. */
      .hero-copy-v051 h2 { font-size:25px!important; line-height:1.04!important; letter-spacing:-.025em!important; }
      section.overview-v066 .ups-hero-v051.unknown .hero-copy-v051 h2,
      section.overview-v066 .ups-hero-v051.bad .hero-copy-v051 h2 { font-size:25px!important; }
      .eyebrow,.flow-node span,.flow-ups span,.metric-label,.hint,.mini-version,.status,
      .metric-copy-v051 span,.metric-copy-v051 small,
      .state-values-v051 span,.state-pill-v051,.battery-details-head-v070 small,
      .battery-fact-v070 span { font-size:12px!important; }
      .connection-copy-v066 strong { font-size:16px!important; font-weight:700!important; }
      .connection-copy-v066 small { font-size:13px!important; font-weight:560!important; }

      /* Status color owns the stable two-line plaque, not only its lamp. */
      section.overview-v066 .connection-v066 {
        border-width:1px!important;
        border-style:solid!important;
        box-shadow:0 5px 16px rgba(23,45,76,.06)!important;
      }
      section.overview-v066 .connection-v066.good {
        border-color:color-mix(in srgb,var(--success-color,#2eae55) 30%,var(--divider-color))!important;
        background:color-mix(in srgb,var(--success-color,#2eae55) 10%,var(--card-background-color))!important;
      }
      section.overview-v066 .connection-v066.bad {
        border-color:color-mix(in srgb,var(--error-color,#d93b3b) 30%,var(--divider-color))!important;
        background:color-mix(in srgb,var(--error-color,#d93b3b) 10%,var(--card-background-color))!important;
      }
      section.overview-v066 .connection-v066.unknown {
        border-color:color-mix(in srgb,var(--disabled-text-color) 30%,var(--divider-color))!important;
        background:color-mix(in srgb,var(--disabled-text-color) 9%,var(--card-background-color))!important;
      }

      @media(max-width:390px) {
        .app-header h1 { font-size:21px!important; }
        .app-header .subtitle { font-size:13px!important; }
        .global-device-context button { font-size:15px!important; }
        .bottom-nav-v051 .tab,.bottom-nav-v051 .tab span { font-size:12px!important; }
        .state-pill-v051,.state-values-v051 span,.battery-fact-v070 span { font-size:12px!important; }
      }
      @media(max-width:680px) {
        :host { position:relative!important; inset:auto!important; width:100%!important; height:100%!important; }
        main.app { position:absolute!important; inset:0!important; width:100%!important; height:100%!important; }
      }
    `;
    root.append(style);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v080.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v081.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.8.1";

if (Panel && !Panel.prototype.__starkUiV081) {
  Panel.prototype.__starkUiV081 = true;

  const previousBatteryFact = Panel.prototype._batteryFactV070;
  const previousOverview = Panel.prototype._renderOverviewV051;
  const previousRender = Panel.prototype._render;

  Panel.prototype._batteryFactV070 = function (device, key, label) {
    const compactLabel = key === "battery_piece_number" ? "АКБ, шт." : label;
    return previousBatteryFact.call(this, device, key, compactLabel);
  };

  Panel.prototype._renderOverviewV051 = function () {
    const html = previousOverview.call(this);
    if (!html.includes('class="overview-v051 overview-v066"')) return html;

    // The final mobile composition is emitted with the initial detached view
    // markup. The canvas therefore measures the compact geometry before it is
    // shown; no late resize or structural render is needed.
    const stableStyle = `<style data-stark-overview-v081>
      section.overview-v066 {
        gap:8px !important;
        box-sizing:border-box;
        padding-bottom:16px;
      }
      section.overview-v066 .hero-scene-v051 {
        height:336px !important;
      }
      section.overview-v066 .scene-node-v051.battery {
        top:38px !important;
        bottom:auto !important;
      }
      section.overview-v066 .scene-node-v051.grid,
      section.overview-v066 .scene-node-v051.load {
        top:54% !important;
      }
      section.overview-v066 .reserve-strip-v067 {
        min-height:44px !important;
        padding:7px 12px !important;
      }
      section.overview-v066 .battery-details-v070 {
        padding:10px 14px 11px;
      }
      section.overview-v066 .battery-details-head-v070 {
        margin-bottom:8px;
      }
      section.overview-v066 .battery-fact-v070 span {
        min-height:15px;
        white-space:nowrap;
        overflow-wrap:normal;
      }

      @media(max-width:430px) {
        section.overview-v066 .hero-scene-v051 { height:336px !important; }
        section.overview-v066 .scene-node-v051.battery { top:38px !important; }
      }
      @media(max-width:390px) {
        section.overview-v066 .hero-scene-v051 { height:332px !important; }
        section.overview-v066 .scene-node-v051.battery { top:36px !important; }
        section.overview-v066 .battery-details-v070 { padding:10px 12px 11px; }
      }
    </style>`;

    return `${html}${stableStyle}`;
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v081.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v082.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.8.2";

function gestureGuardActiveV082(panel) {
  const now = performance.now();
  return [panel.__starkGuardUntilV065, panel.__starkGestureGuardUntilV058]
    .map((value) => Number(value || 0))
    .some((guardedUntil) => (
      guardedUntil === Number.POSITIVE_INFINITY || now < guardedUntil
    ));
}

function cancelEntityHoldV082(element) {
  const event = typeof PointerEvent === "function"
    ? new PointerEvent("pointercancel", { bubbles:true, composed:true })
    : new Event("pointercancel", { bubbles:true, composed:true });
  element.dispatchEvent(event);
}

if (Panel && !Panel.prototype.__starkUiV082) {
  Panel.prototype.__starkUiV082 = true;

  const previousShowMoreInfo = Panel.prototype._showMoreInfo;
  const previousRender = Panel.prototype._render;

  // Hold timers call `_showMoreInfo()` directly, so click suppression alone
  // cannot stop them. Keep this guard at the final dispatch boundary shared
  // by the initial legacy view and all lazily cached v0.8 views.
  Panel.prototype._showMoreInfo = function (entityId) {
    if (gestureGuardActiveV082(this)) return;
    previousShowMoreInfo.call(this, entityId);
  };

  Panel.prototype._cancelEntityHoldsV082 = function (scope) {
    scope?.querySelectorAll("[data-entity]").forEach(cancelEntityHoldV082);
  };

  Panel.prototype._installPinchMoreInfoGuardV082 = function () {
    const viewport = this.__starkShellV080?.viewport
      || this.shadowRoot?.querySelector(".zoom-viewport-v065");
    const surface = this.__starkShellV080?.surface
      || viewport?.querySelector(".zoom-surface-v065");
    if (!viewport || !surface || this.__starkGuardViewportV082 === viewport) return;
    this.__starkGuardViewportV082 = viewport;

    // The first finger may already own a 520 ms hold timer when the second
    // finger arrives. Cancel every entity hold in the permanent work surface
    // instead of relying on elementFromPoint across an iOS shadow root.
    viewport.addEventListener("touchstart", (event) => {
      if (event.touches.length < 2) return;
      this.__starkGuardUntilV065 = Number.POSITIVE_INFINITY;
      this._cancelEntityHoldsV082(surface);
    }, { capture:true, passive:true });
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    this._installPinchMoreInfoGuardV082();
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v082.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v083.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.8.3";

function escV083(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatRuntimeMinutesV083(value) {
  const rawMinutes = Number(value);
  if (!Number.isFinite(rawMinutes) || rawMinutes < 0) return "—";
  const totalMinutes = Math.round(rawMinutes);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} мин`;
  return `${hours} ч ${String(minutes).padStart(2, "0")} мин`;
}

if (Panel && !Panel.prototype.__starkUiV083) {
  Panel.prototype.__starkUiV083 = true;

  const previousBatteryFact = Panel.prototype._batteryFactV070;
  const previousRender = Panel.prototype._render;

  Panel.prototype._batteryFactV070 = function (device, key, label) {
    if (key !== "battery_remain_time") {
      return previousBatteryFact.call(this, device, key, label);
    }

    const entityId = this._entityId(device, key);
    const rawMinutes = this._numeric(device, key);
    const runtime = formatRuntimeMinutesV083(rawMinutes);
    return `<div class="battery-fact-v070 battery-runtime-v083" ${entityId ? `data-entity="${escV083(entityId)}"` : ""} data-runtime-source="vendor-raw-minutes">
      <span>Автономия</span>
      <strong>${escV083(runtime)}</strong>
    </div>`;
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v083.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v084.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.8.4";

if (Panel && !Panel.prototype.__starkUiV084) {
  Panel.prototype.__starkUiV084 = true;

  const previousReserve = Panel.prototype._reserveV050;
  const previousRender = Panel.prototype._render;

  Panel.prototype._reserveV050 = function (device, trusted) {
    const reserve = previousReserve.call(this, device, trusted);
    const battery = this._numeric(device, "battery_capacity");
    const mode = this._mode(device);
    const onBattery = mode === "battery_mode"
      || this._isOn(device, "on_battery") === true;

    if (!trusted || battery === null || onBattery || battery <= 20) {
      return reserve;
    }

    if (mode === "line_mode" && battery < 95) {
      return {
        label: `Резерв неполный · АКБ ${Math.round(battery)} %`,
        tone: "warn",
        icon: "mdi:battery-medium",
      };
    }

    if (mode !== "line_mode") {
      return {
        label: "Готовность резерва не подтверждена",
        tone: "unknown",
        icon: "mdi:battery-unknown",
      };
    }

    return reserve;
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v084.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v085.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.8.5";
const STARTUP_ASSETS = [
  "/stark_solarpower_panel/assets/stark-country-1000-online.png?v=0.6.6",
  "/stark_solarpower_panel/assets/stark-hero-internet-v063.webp?v=0.6.3",
  "/stark_solarpower_panel/assets/stark-hero-boiler-v063.webp?v=0.6.3",
];

function prewarmStartupAssetsV085() {
  if (globalThis.__starkStartupAssetsV085) return globalThis.__starkStartupAssetsV085.ready;

  const images = STARTUP_ASSETS.map((url) => {
    const image = new Image();
    image.loading = "eager";
    image.decoding = "sync";
    image.fetchPriority = "high";
    image.src = url;
    return image;
  });
  const ready = Promise.allSettled(images.map((image) => (
    typeof image.decode === "function"
      ? image.decode()
      : new Promise((resolve) => {
        if (image.complete) resolve();
        else {
          image.addEventListener("load", resolve, { once:true });
          image.addEventListener("error", resolve, { once:true });
        }
      })
  )));

  globalThis.__starkStartupAssetsV085 = { images, ready };
  return ready;
}

prewarmStartupAssetsV085();

if (Panel && !Panel.prototype.__starkUiV085) {
  Panel.prototype.__starkUiV085 = true;
  const previousRender = Panel.prototype._render;

  Panel.prototype._render = function () {
    previousRender.call(this);
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v085.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v086.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.8.6";
const STARTUP_BACKGROUND =
  "/stark_solarpower_panel/assets/stark-hero-internet-v063.webp?v=0.6.3";
const STARTUP_ARTWORK =
  "/stark_solarpower_panel/assets/stark-country-1000-online.png?v=0.6.6";

function startupOverviewV086() {
  return `<section class="overview-v051 overview-v066 startup-overview-v086" aria-busy="true" aria-label="Получение данных UPS">
    <article class="ups-hero-v051 card-v051 unknown" style="--hero-background-v051:url('${STARTUP_BACKGROUND}')">
      <div class="hero-head-v051">
        <div class="hero-copy-v051">
          <span>ПИТАНИЕ</span>
          <h2>Получение данных</h2>
          <p>Подключение к Home Assistant</p>
        </div>
        <div class="freshness-v051 connection-v066 unknown" role="status" aria-label="Подключение · Чтение телеметрии">
          <span class="connection-lamp-v066" aria-hidden="true"></span>
          <span class="connection-copy-v066">
            <strong>Подключение</strong>
            <small>Чтение телеметрии</small>
          </span>
        </div>
      </div>
      <div class="hero-scene-v051">
        <div class="scene-node-v051 grid">
          <ha-icon icon="mdi:transmission-tower"></ha-icon>
          <div><span>Сеть</span><strong>—</strong></div>
        </div>
        <div class="scene-node-v051 load">
          <ha-icon icon="mdi:monitor-dashboard"></ha-icon>
          <div><span>Нагрузка</span><strong>—</strong></div>
        </div>
        <img class="ups-art-v051" src="${STARTUP_ARTWORK}" alt="Stark Country 1000 ONLINE (16A)" loading="eager" decoding="sync" fetchpriority="high">
        <div class="scene-node-v051 battery">
          <ha-icon icon="mdi:battery"></ha-icon>
          <div><span>АКБ</span><strong>—</strong></div>
        </div>
      </div>
    </article>
    <div class="reserve-strip-v067 unknown">
      <ha-icon icon="mdi:battery-sync"></ha-icon>
      <strong>Проверка состояния АКБ</strong>
    </div>
    <article class="battery-details-v070">
      <div class="battery-details-head-v070">
        <ha-icon icon="mdi:battery-heart-variant"></ha-icon>
        <strong>Батарея</strong>
        <small>Получение телеметрии</small>
      </div>
      <div class="battery-facts-v070">
        <div class="battery-fact-v070"><span>Напряжение</span><strong>—</strong></div>
        <div class="battery-fact-v070"><span>АКБ, шт.</span><strong>—</strong></div>
        <div class="battery-fact-v070"><span>Темп. ЗУ</span><strong>—</strong></div>
        <div class="battery-fact-v070"><span>Автономия</span><strong>—</strong></div>
      </div>
    </article>
    <style data-stark-startup-v086>
      section.startup-overview-v086 {
        gap:8px !important;
        box-sizing:border-box;
        padding-bottom:16px;
      }
      section.startup-overview-v086 .hero-scene-v051 { height:336px !important; }
      section.startup-overview-v086 .scene-node-v051.battery {
        top:38px !important;
        bottom:auto !important;
      }
      section.startup-overview-v086 .scene-node-v051.grid,
      section.startup-overview-v086 .scene-node-v051.load { top:54% !important; }
      section.startup-overview-v086 .reserve-strip-v067 {
        min-height:44px !important;
        padding:7px 12px !important;
      }
      section.startup-overview-v086 .battery-details-v070 { padding:10px 14px 11px; }
      section.startup-overview-v086 .battery-details-head-v070 { margin-bottom:8px; }
      section.startup-overview-v086 .battery-fact-v070 span {
        min-height:15px;
        white-space:nowrap;
        overflow-wrap:normal;
      }
      @media(max-width:390px) {
        section.startup-overview-v086 .hero-scene-v051 { height:332px !important; }
        section.startup-overview-v086 .scene-node-v051.battery { top:36px !important; }
        section.startup-overview-v086 .battery-details-v070 { padding:10px 12px 11px; }
      }
    </style>
  </section>`;
}

if (Panel && !Panel.prototype.__starkUiV086) {
  Panel.prototype.__starkUiV086 = true;
  const previousRender = Panel.prototype._render;

  Panel.prototype._installStartupOverviewV086 = function () {
    if (this._registryLoaded || this._registryError) return;
    const root = this.shadowRoot;
    const app = root?.querySelector("main.app");
    const header = app?.querySelector(":scope > .app-header");
    const empty = app?.querySelector(".zoom-surface-v065 .empty, .empty");
    if (!app || !header || !empty) return;

    if (!app.querySelector(":scope > .global-device-context")) {
      const selector = document.createElement("div");
      selector.className = "global-device-context startup-selector-v086";
      selector.setAttribute("aria-label", "Выбор UPS загружается");
      selector.style.setProperty("--ups-count", "2");
      selector.innerHTML = `<button type="button" class="active" aria-pressed="true" aria-disabled="true"><span class="device-name">UPS Интернет</span></button>
        <button type="button" aria-pressed="false" aria-disabled="true"><span class="device-name">UPS Котёл</span></button>`;
      header.insertAdjacentElement("afterend", selector);
    }

    const template = document.createElement("template");
    template.innerHTML = startupOverviewV086();
    empty.replaceWith(template.content);
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    this._installStartupOverviewV086();
    const subtitle = this.shadowRoot?.querySelector(".subtitle");
    if (subtitle) subtitle.textContent = `UPS Control Center · UI v${UI_VERSION}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v086.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v090.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.9.7";
const SAFE_RETURN_ROUTE = "/home/overview";

function resolveReturnRouteV090(_panel) {
  return SAFE_RETURN_ROUTE;
}

function navigateToSourceV090(_route) {
  window.history.pushState(null, "", SAFE_RETURN_ROUTE);
  window.dispatchEvent(new Event("location-changed"));
}

if (Panel && !Panel.prototype.__starkUiV090) {
  Panel.prototype.__starkUiV090 = true;
  const previousRender = Panel.prototype._render;
  const previousSyncControls = Panel.prototype._syncShellControlsV080;

  Panel.prototype._headerVersionLabelV090 = function () {
    return `UI v${UI_VERSION} / —`;
  };

  Panel.prototype._installHeaderReturnV090 = function () {
    const root = this.shadowRoot;
    const header = root?.querySelector(".app-header");
    if (!header) return;

    if (!this.__starkReturnRouteV090) {
      this.__starkReturnRouteV090 = resolveReturnRouteV090(this);
    }

    let plaque = header.querySelector(".title-return-v090");
    if (!plaque) {
      const legacyTitle = header.querySelector(".title-wrap");
      if (!legacyTitle) return;
      plaque = document.createElement("button");
      plaque.type = "button";
      plaque.className = "title-return-v090";
      plaque.setAttribute("aria-label", "Вернуться на главную панель");
      plaque.setAttribute("aria-describedby", "stark-header-versions");
      const title = document.createElement("strong");
      title.className = "title-return-name-v090";
      title.textContent = "ИБП Stark";
      const version = document.createElement("small");
      version.id = "stark-header-versions";
      plaque.append(title, version);
      plaque.addEventListener("click", () => navigateToSourceV090(this.__starkReturnRouteV090));
      legacyTitle.replaceWith(plaque);
    }

    const version = plaque.querySelector("#stark-header-versions");
    const label = this._headerVersionLabelV090();
    if (version && version.textContent !== label) version.textContent = label;

    if (!root.querySelector("style[data-stark-ui-v090]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV090 = "true";
      style.textContent = `
        /* NikaS Specialized Panel UI Standard v2.2 + Navigation Contract v1.2. */
        .app-header .title-return-v090 {
          grid-column:2!important;
          justify-self:center!important;
          min-width:min(290px,100%)!important;
          max-width:100%!important;
          min-height:44px!important;
          margin:0!important;
          padding:5px 14px!important;
          appearance:none!important;
          font-family:inherit;
          color:var(--primary-text-color,#17191c)!important;
          -webkit-tap-highlight-color:transparent;
        }
        .app-header .title-return-v090:focus-visible {
          outline:2px solid var(--primary-color)!important;
          outline-offset:2px!important;
        }
        .app-header .title-return-v090:active { transform:scale(.985); background:color-mix(in srgb,var(--primary-color,#03a9d9) 13%,var(--card-background-color,#fff))!important; border-color:color-mix(in srgb,var(--primary-color,#03a9d9) 42%,var(--divider-color,#dfe3e8))!important; box-shadow:0 2px 7px rgba(23,45,76,.05)!important; }
      `;
      root.append(style);
    }
  };

  Panel.prototype._installScrollBoundaryGuardV090 = function () {
    const viewport = this.__starkShellV080?.viewport
      || this.shadowRoot?.querySelector(".zoom-viewport-v065");
    if (!viewport || this.__starkScrollGuardViewportV090 === viewport) return;

    this.__starkScrollGuardCleanupV090?.();
    let lastTouchY = null;

    const isNativeScroll = () => viewport.classList.contains("native-scroll");
    const atTop = () => viewport.scrollTop <= 0;
    const atBottom = () => (
      Math.ceil(viewport.scrollTop + viewport.clientHeight) >= viewport.scrollHeight
    );
    const onTouchStart = (event) => {
      lastTouchY = event.touches.length === 1 ? event.touches[0].clientY : null;
    };
    const onTouchMove = (event) => {
      if (!isNativeScroll() || event.touches.length !== 1 || lastTouchY === null) {
        lastTouchY = null;
        return;
      }
      const nextY = event.touches[0].clientY;
      const deltaY = nextY - lastTouchY;
      lastTouchY = nextY;
      if ((atTop() && deltaY > 0) || (atBottom() && deltaY < 0)) {
        event.preventDefault();
      }
    };
    const onTouchEnd = (event) => {
      lastTouchY = event.touches.length === 1 ? event.touches[0].clientY : null;
    };
    const onWheel = (event) => {
      if (!isNativeScroll()) return;
      if ((atTop() && event.deltaY < 0) || (atBottom() && event.deltaY > 0)) {
        event.preventDefault();
      }
    };

    viewport.addEventListener("touchstart", onTouchStart, { passive:true });
    viewport.addEventListener("touchmove", onTouchMove, { passive:false });
    viewport.addEventListener("touchend", onTouchEnd, { passive:true });
    viewport.addEventListener("touchcancel", onTouchEnd, { passive:true });
    viewport.addEventListener("wheel", onWheel, { passive:false });
    this.__starkScrollGuardViewportV090 = viewport;
    this.__starkScrollGuardCleanupV090 = () => {
      viewport.removeEventListener("touchstart", onTouchStart);
      viewport.removeEventListener("touchmove", onTouchMove);
      viewport.removeEventListener("touchend", onTouchEnd);
      viewport.removeEventListener("touchcancel", onTouchEnd);
      viewport.removeEventListener("wheel", onWheel);
      if (this.__starkScrollGuardViewportV090 === viewport) {
        this.__starkScrollGuardViewportV090 = null;
      }
    };
  };

  Panel.prototype._syncShellControlsV080 = function () {
    previousSyncControls?.call(this);
    this._installHeaderReturnV090();
    this._installScrollBoundaryGuardV090();
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    this._installHeaderReturnV090();
    this._installScrollBoundaryGuardV090();
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v090.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v091.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const NIKAS_SHELL_BOUNDARY_THRESHOLD_PX = 4;

function shouldBlockNikasShellBoundaryMove({
  deltaX,
  deltaY,
  inViewport,
  scrollTop,
  scrollHeight,
  clientHeight,
}) {
  if (!Number.isFinite(deltaY) || Math.abs(deltaY) <= Math.abs(Number(deltaX) || 0)) return false;
  if (!inViewport) return true;
  const maximumScroll = Math.max(0, (Number(scrollHeight) || 0) - (Number(clientHeight) || 0));
  if (maximumScroll <= 1) return true;
  const currentScroll = Math.max(0, Number(scrollTop) || 0);
  if (deltaY > 0 && currentScroll <= 1) return true;
  return deltaY < 0 && currentScroll >= maximumScroll - 1;
}

function createNikasShellScrollBoundaryGuard({ host, viewport }) {
  if (!host?.addEventListener || !viewport) return () => {};
  let touch = null;

  const eventStartedInViewport = (event) => {
    const path = typeof event.composedPath === "function" ? event.composedPath() : [];
    return path.includes(viewport) || Boolean(viewport.contains?.(event.target));
  };
  const rememberTouch = (event) => {
    if (event.touches.length !== 1) {
      touch = null;
      return;
    }
    const current = event.touches[0];
    touch = {
      x: current.clientX,
      y: current.clientY,
      startX: current.clientX,
      startY: current.clientY,
      inViewport: eventStartedInViewport(event),
      blocked: false,
    };
  };
  const moveTouch = (event) => {
    if (event.touches.length !== 1) {
      touch = null;
      return;
    }
    const current = event.touches[0];
    if (!touch) {
      rememberTouch(event);
      return;
    }
    const deltaX = current.clientX - touch.x;
    const deltaY = current.clientY - touch.y;
    const travelX = current.clientX - touch.startX;
    const travelY = current.clientY - touch.startY;
    touch.x = current.clientX;
    touch.y = current.clientY;
    const verticalIntent = Math.abs(travelY) > NIKAS_SHELL_BOUNDARY_THRESHOLD_PX
      && Math.abs(travelY) > Math.abs(travelX);
    if (!touch.blocked && verticalIntent) {
      touch.blocked = shouldBlockNikasShellBoundaryMove({
        deltaX,
        deltaY,
        inViewport: touch.inViewport,
        scrollTop: viewport.scrollTop,
        scrollHeight: viewport.scrollHeight,
        clientHeight: viewport.clientHeight,
      });
    }
    if (touch.blocked && event.cancelable) event.preventDefault();
  };
  const endTouch = (event) => {
    if (event.touches.length === 1) rememberTouch(event);
    else touch = null;
  };
  const cancelTouch = () => {
    touch = null;
  };

  host.addEventListener("touchstart", rememberTouch, { passive: false, capture: true });
  host.addEventListener("touchmove", moveTouch, { passive: false, capture: true });
  host.addEventListener("touchend", endTouch, { passive: true, capture: true });
  host.addEventListener("touchcancel", cancelTouch, { passive: true, capture: true });

  return () => {
    host.removeEventListener("touchstart", rememberTouch, true);
    host.removeEventListener("touchmove", moveTouch, true);
    host.removeEventListener("touchend", endTouch, true);
    host.removeEventListener("touchcancel", cancelTouch, true);
    touch = null;
  };
}

if (Panel && !Panel.prototype.__starkUiV091) {
  Panel.prototype.__starkUiV091 = true;
  const previousDisconnected = Panel.prototype.disconnectedCallback;

  Panel.prototype._installScrollBoundaryGuardV090 = function () {
    const viewport = this.__starkShellV080?.viewport
      || this.shadowRoot?.querySelector(".zoom-viewport-v065");
    if (!viewport || this.__starkScrollGuardViewportV091 === viewport) return;

    this.__starkScrollGuardCleanupV090?.();
    this.__starkScrollGuardCleanupV091?.();
    this.__starkScrollGuardCleanupV091 = createNikasShellScrollBoundaryGuard({
      host: this,
      viewport,
    });
    this.__starkScrollGuardViewportV091 = viewport;
  };

  Panel.prototype.disconnectedCallback = function () {
    this.__starkScrollGuardCleanupV090?.();
    this.__starkScrollGuardCleanupV091?.();
    this.__starkScrollGuardCleanupV090 = null;
    this.__starkScrollGuardCleanupV091 = null;
    this.__starkScrollGuardViewportV090 = null;
    this.__starkScrollGuardViewportV091 = null;
    previousDisconnected?.call(this);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v091.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v092.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");

if (Panel && !Panel.prototype.__starkUiV092) {
  Panel.prototype.__starkUiV092 = true;
  const previousSyncControls = Panel.prototype._syncShellControlsV080;

  Panel.prototype._installDeviceStatusLampsV092 = function () {
    const root = this.shadowRoot;
    if (!root || root.querySelector("style[data-stark-ui-v092]")) return;

    const style = document.createElement("style");
    style.dataset.starkUiV092 = "true";
    style.textContent = `
      /* StarLine-style peer status lamps; selector geometry remains unchanged. */
      .global-device-context .device-health-dot {
        display:block!important;
        width:9px!important;
        height:9px!important;
        flex:0 0 9px!important;
        border-radius:50%!important;
        background:var(--disabled-text-color,#9ea3a8)!important;
        box-shadow:0 0 0 3px color-mix(in srgb,var(--disabled-text-color,#9ea3a8) 12%,transparent)!important;
      }
      .global-device-context .device-health-dot.good {
        background:var(--success-color,#2eae55)!important;
        box-shadow:0 0 0 3px color-mix(in srgb,var(--success-color,#2eae55) 12%,transparent)!important;
      }
      .global-device-context .device-health-dot.warn {
        background:var(--warning-color,#ed8b00)!important;
        box-shadow:0 0 0 3px color-mix(in srgb,var(--warning-color,#ed8b00) 12%,transparent)!important;
      }
      .global-device-context .device-health-dot.bad {
        background:var(--error-color,#d93b3b)!important;
        box-shadow:0 0 0 3px color-mix(in srgb,var(--error-color,#d93b3b) 12%,transparent)!important;
      }
    `;
    root.append(style);
  };

  Panel.prototype._syncShellControlsV080 = function () {
    previousSyncControls?.call(this);
    this._installDeviceStatusLampsV092();

    const selector = this.__starkShellV080?.selector
      || this.shadowRoot?.querySelector(".global-device-context");
    selector?.querySelectorAll("[data-ups-device]").forEach((button) => {
      const device = this._devices?.find((item) => item.id === button.dataset.upsDevice);
      if (!device) return;
      const status = this._status?.(device);
      const statusLabel = status?.label || status?.title || "Состояние неизвестно";
      const label = `${device.name}: ${statusLabel}`;
      if (button.getAttribute("aria-label") !== label) button.setAttribute("aria-label", label);
      const dot = button.querySelector(".device-health-dot");
      if (dot?.getAttribute("title") !== statusLabel) dot?.setAttribute("title", statusLabel);
    });
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v092.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v095.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");

if (Panel && !Panel.prototype.__starkUiV095) {
  Panel.prototype.__starkUiV095 = true;
  const previousSyncControls = Panel.prototype._syncShellControlsV080;

  Panel.prototype._installPeerSelectorV095 = function () {
    const root = this.shadowRoot;
    if (!root || root.querySelector("style[data-stark-ui-v095]")) return;

    const style = document.createElement("style");
    style.dataset.starkUiV095 = "true";
    style.textContent = `
      /* Canonical StarLine peer-device selector: status and selection stay independent. */
      .global-device-context {
        box-sizing:border-box!important;
        width:100%!important;
        height:52px!important;
        min-height:52px!important;
        flex:0 0 52px!important;
        grid-template-columns:repeat(var(--ups-count),minmax(0,1fr))!important;
        gap:8px!important;
        margin:0!important;
        padding:4px max(12px,env(safe-area-inset-right,0px)) 4px max(12px,env(safe-area-inset-left,0px))!important;
        border:0!important;
        border-radius:0!important;
        overflow:visible!important;
        background:var(--card-background-color)!important;
        box-shadow:none!important;
      }
      .global-device-context button {
        box-sizing:border-box!important;
        min-width:0!important;
        width:100%!important;
        height:44px!important;
        min-height:44px!important;
        justify-content:flex-start!important;
        gap:10px!important;
        padding:0 14px!important;
        border:1px solid var(--divider-color)!important;
        border-radius:15px!important;
        background:var(--card-background-color)!important;
        color:var(--primary-text-color)!important;
        box-shadow:none!important;
        font-size:15px!important;
        line-height:1.15!important;
        font-weight:750!important;
        text-align:left!important;
      }
      .global-device-context button.active {
        border-color:color-mix(in srgb,var(--primary-color,#03a9d9) 65%,transparent)!important;
        background:color-mix(in srgb,var(--primary-color,#03a9d9) 10%,var(--card-background-color))!important;
        color:var(--primary-color,#03a9d9)!important;
        box-shadow:none!important;
      }
      .global-device-context .device-name {
        min-width:0!important;
        overflow:hidden!important;
        text-overflow:ellipsis!important;
        white-space:nowrap!important;
      }
      @media(max-width:380px) {
        .global-device-context {
          gap:6px!important;
        }
        .global-device-context button {
          gap:8px!important;
          padding-inline:10px!important;
          font-size:14px!important;
        }
      }
    `;
    root.append(style);
  };

  Panel.prototype._syncShellControlsV080 = function () {
    previousSyncControls?.call(this);
    this._installPeerSelectorV095();
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v095.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v096.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const REFRESH_MINIMUM_MS = 900;
const REFRESH_RESULT_MS = 1400;

const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

if (Panel && !Panel.prototype.__starkUiV096) {
  Panel.prototype.__starkUiV096 = true;

  const previousBindEvents = Panel.prototype._bindEvents;
  const previousRender = Panel.prototype._render;
  const previousDisconnected = Panel.prototype.disconnectedCallback;

  Panel.prototype._status = function (device) {
    const info = this._transportInfo(device);
    const cloud = info?.source === "local" ? info.local_connected : info?.source === "none" ? false : this._isOn(device, "cloud_connected");
    const stale = this._freshnessFlag(device);
    const onBattery = this._isOn(device, "on_battery");
    const mode = this._mode(device);

    if (cloud === false) {
      return { label:info ? "Нет актуального источника" : "Облако недоступно", tone:"bad", icon:"mdi:cloud-off-outline" };
    }
    if (cloud === null) {
      return { label:"Источник неизвестен", tone:"unknown", icon:"mdi:cloud-question-outline" };
    }
    if (stale === true) {
      return { label:"Данные устарели", tone:"warn", icon:"mdi:clock-alert-outline" };
    }
    if (stale === null) {
      return { label:"Свежесть неизвестна", tone:"unknown", icon:"mdi:clock-outline" };
    }
    if (mode === "fault_mode") {
      return { label:"Авария", tone:"bad", icon:"mdi:alert-octagon-outline" };
    }
    if (onBattery === true || mode === "battery_mode") {
      return { label:"От батареи", tone:"warn", icon:"mdi:battery-arrow-down-outline" };
    }
    if (mode === "line_mode") {
      const required = info?.source === "local" ? ["input_voltage", "output_voltage", "battery_voltage", "output_load"] : ["input_voltage", "output_voltage", "battery_capacity", "output_load"];
      if (required.every((key) => this._available(this._state(device, key)))) {
        return { label:"Нормально", tone:"good", icon:"mdi:check-circle-outline" };
      }
      return { label:"Неполные данные", tone:"unknown", icon:"mdi:help-circle-outline" };
    }
    if (mode && mode !== "unknown") {
      return { label:this._modeLabel(device), tone:"warn", icon:"mdi:information-outline" };
    }
    return { label:"Состояние неизвестно", tone:"unknown", icon:"mdi:help-circle-outline" };
  };

  Panel.prototype._ensureRefreshStatusV096 = function () {
    const header = this.shadowRoot?.querySelector(".app-header");
    if (!header) return null;
    let status = header.querySelector(".refresh-status-v096");
    if (!status) {
      status = document.createElement("span");
      status.className = "refresh-status-v096";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      status.setAttribute("aria-atomic", "true");
      header.append(status);
    }
    return status;
  };

  Panel.prototype._setRefreshPhaseV096 = function (phase, { announce = false } = {}) {
    this.__starkRefreshPhaseV096 = phase;
    const button = this.shadowRoot?.querySelector(".refresh");
    if (!button) return;

    const states = {
      idle: { icon:"mdi:refresh", label:"Обновить", busy:false },
      busy: { icon:"mdi:refresh", label:"Обновление данных", busy:true },
      success: { icon:"mdi:check", label:"Запрос обновления выполнен", busy:false },
      error: { icon:"mdi:alert-circle-outline", label:"Не удалось обновить данные", busy:false },
    };
    const state = states[phase] || states.idle;
    for (const name of ["busy", "success", "error"]) {
      button.classList.toggle(`is-${name}-v096`, phase === name);
    }
    button.disabled = state.busy;
    button.setAttribute("aria-busy", state.busy ? "true" : "false");
    button.setAttribute("aria-label", state.label);
    button.setAttribute("title", state.label);
    const icon = button.querySelector("ha-icon");
    if (icon?.getAttribute("icon") !== state.icon) icon?.setAttribute("icon", state.icon);

    const live = this._ensureRefreshStatusV096();
    if (announce && live) live.textContent = state.label;
  };

  Panel.prototype._refreshTargetsV096 = function () {
    if (!this._hass || typeof this._hass.callService !== "function") return null;
    const devices = Array.isArray(this._devices) ? this._devices : [];
    if (!devices.length) return null;
    const targets = [];
    for (const device of devices) {
      const entityId = this._entityId(device, "refresh_now");
      const state = entityId ? this._hass.states?.[entityId] : null;
      if (!state || ["unknown", "unavailable"].includes(String(state.state).toLowerCase())) {
        return null;
      }
      targets.push(entityId);
    }
    return [...new Set(targets)];
  };

  Panel.prototype._showRefreshResultV096 = function (phase, token) {
    if (token !== this.__starkRefreshTokenV096 || !this.isConnected) return;
    window.clearTimeout(this.__starkRefreshResultTimerV096);
    this._setRefreshPhaseV096(phase, { announce:true });
    this.__starkRefreshResultTimerV096 = window.setTimeout(() => {
      if (token !== this.__starkRefreshTokenV096 || !this.isConnected) return;
      this.__starkRefreshResultTimerV096 = null;
      this._setRefreshPhaseV096("idle");
    }, REFRESH_RESULT_MS);
  };

  Panel.prototype._runRefreshV096 = async function () {
    if (this.__starkRefreshInFlightV096) return false;
    window.clearTimeout(this.__starkRefreshResultTimerV096);
    this.__starkRefreshResultTimerV096 = null;
    const token = (this.__starkRefreshTokenV096 || 0) + 1;
    this.__starkRefreshTokenV096 = token;
    this.__starkRefreshInFlightV096 = true;
    const startedAt = performance.now();
    this._setRefreshPhaseV096("busy");

    let succeeded = false;
    try {
      const targets = this._refreshTargetsV096();
      if (targets?.length) {
        const results = await Promise.allSettled(
          targets.map((entityId) => this._hass.callService("button", "press", { entity_id:entityId })),
        );
        succeeded = results.every(
          (result) => result.status === "fulfilled" && result.value !== false,
        );
      }
    } catch (error) {
      console.warn("Stark SolarPower refresh failed", error);
      succeeded = false;
    }

    const remaining = Math.max(0, REFRESH_MINIMUM_MS - (performance.now() - startedAt));
    if (remaining) await wait(remaining);
    if (token !== this.__starkRefreshTokenV096 || !this.isConnected) return false;
    this.__starkRefreshInFlightV096 = false;
    this._showRefreshResultV096(succeeded ? "success" : "error", token);
    return succeeded;
  };

  Panel.prototype._installRefreshV096 = function () {
    const oldButton = this.shadowRoot?.querySelector(".refresh");
    if (!oldButton || oldButton.dataset.starkRefreshV096 === "true") {
      this._setRefreshPhaseV096(this.__starkRefreshPhaseV096 || "idle");
      return;
    }
    const button = oldButton.cloneNode(true);
    button.dataset.starkRefreshV096 = "true";
    oldButton.replaceWith(button);
    button.addEventListener("click", () => { void this._runRefreshV096(); });
    this._setRefreshPhaseV096(this.__starkRefreshPhaseV096 || "idle");
  };

  Panel.prototype._installShellV096 = function () {
    const root = this.shadowRoot;
    const app = root?.querySelector("main.app");
    const header = app?.querySelector(":scope > .app-header");
    const selector = app?.querySelector(":scope > .global-device-context");
    const viewport = app?.querySelector(":scope > .zoom-viewport-v065");
    const surface = viewport?.querySelector(".zoom-surface-v065");
    const nav = app?.querySelector(":scope > .tabs.bottom-nav-v051");
    if (!root || !app || !header || !viewport || !nav) return;

    app.classList.add("nikas-shell");
    app.classList.toggle("nikas-shell--with-peer", Boolean(selector));
    header.classList.add("nikas-shell__header");
    selector?.classList.add("nikas-shell__peer");
    viewport.classList.add("nikas-shell__viewport");
    surface?.classList.add("nikas-shell__canvas");
    surface?.querySelectorAll(":scope > .work-view-v080").forEach((view) => {
      view.classList.add("nikas-shell__content");
    });
    nav.classList.add("nikas-shell__tabs");
    nav.style.setProperty("--nikas-shell-tab-count", String(nav.querySelectorAll(".tab").length));
    nav.querySelectorAll(".tab").forEach((tab) => tab.classList.add("nikas-shell__tab"));

    header.querySelector(".system-menu-v056")?.classList.add("nikas-shell__side-action");
    const refresh = header.querySelector(".refresh");
    if (refresh) {
      refresh.classList.add(
        "nikas-shell__side-action", "nikas-shell__side-action--right", "nikas-shell__side-action--refresh",
      );
      const darkMode = this._hass?.themes?.darkMode;
      if (typeof darkMode === "boolean") {
        const theme = darkMode ? "dark" : "light";
        if (refresh.dataset.starkTheme !== theme) refresh.dataset.starkTheme = theme;
      } else if (refresh.dataset.starkTheme) {
        delete refresh.dataset.starkTheme;
      }
    }
    header.querySelector(".title-return-v090")?.classList.add("nikas-shell__title");

    if (!root.querySelector("style[data-stark-ui-v096]")) {
      const style = document.createElement("style");
      style.dataset.starkUiV096 = "true";
      style.textContent = `${nikasShellV2Styles()}
        /* Stark UI 0.9.7 — production adoption of NikaS UI Standard v2.2. */
        :host {
          position:relative!important;
          inset:auto!important;
          width:100%!important;
          height:100%!important;
          min-width:0!important;
          min-height:0!important;
        }
        main.app.nikas-shell {
          position:absolute!important;
          inset:0!important;
          width:100%!important;
          height:100%!important;
          max-width:none!important;
          max-height:none!important;
          min-width:0!important;
          min-height:0!important;
          margin:0!important;
          padding:0!important;
          display:grid!important;
          grid-template-areas:"header" "viewport" "tabs"!important;
          grid-template-rows:calc(60px + env(safe-area-inset-top,0px)) minmax(0,1fr) calc(64px + env(safe-area-inset-bottom,0px))!important;
          overflow:hidden!important;
          container:nikas-panel / inline-size;
        }
        main.app.nikas-shell--with-peer {
          grid-template-areas:"header" "viewport" "peer" "tabs"!important;
          grid-template-rows:calc(60px + env(safe-area-inset-top,0px)) minmax(0,1fr) 52px calc(64px + env(safe-area-inset-bottom,0px))!important;
        }
        .app-header.nikas-shell__header {
          grid-area:header!important;
          min-height:0!important;
          height:auto!important;
          margin:0!important;
          padding:env(safe-area-inset-top,0px) calc(12px + env(safe-area-inset-right,0px)) 0 calc(12px + env(safe-area-inset-left,0px))!important;
          display:grid!important;
          grid-template-columns:52px minmax(0,1fr) 52px!important;
          align-items:center!important;
          background:color-mix(in srgb,var(--primary-background-color,#f4f6f8) 97%,transparent)!important;
          border-bottom:1px solid color-mix(in srgb,var(--divider-color,#dfe3e8) 70%,transparent)!important;
          backdrop-filter:blur(18px) saturate(130%)!important;
          -webkit-backdrop-filter:blur(18px) saturate(130%)!important;
        }
        .app-header .system-menu-v056,
        .app-header .refresh {
          width:44px!important;
          min-width:44px!important;
          height:44px!important;
          min-height:44px!important;
          padding:0!important;
          border:1px solid color-mix(in srgb,var(--divider-color,#dfe3e8) 72%,transparent)!important;
          border-radius:16px!important;
          box-shadow:0 7px 20px rgba(23,45,76,.08)!important;
        }
        .app-header .system-menu-v056 {
          background:var(--card-background-color,#fff)!important;
        }
        .app-header .refresh.nikas-shell__side-action--refresh {
          color:#fff!important;
          background:color-mix(in srgb,var(--card-background-color,#fff) 8%,#1c1c1c)!important;
        }
        .app-header .refresh[data-stark-theme="light"] {
          color:#000!important;
          background:#fff!important;
        }
        @media(prefers-color-scheme:light) {
          .app-header .refresh:not([data-stark-theme]) {
            color:#000!important;
            background:#fff!important;
          }
        }
        .app-header .title-return-v090 {
          width:min(360px,100%)!important;
          min-width:0!important;
          max-width:100%!important;
          height:52px!important;
          min-height:52px!important;
          padding:5px 14px!important;
        }
        .global-device-context.nikas-shell__peer {
          grid-area:peer!important;
          height:52px!important;
          min-height:52px!important;
          max-height:52px!important;
        }
        .zoom-viewport-v065.nikas-shell__viewport {
          grid-area:viewport!important;
          width:100%!important;
          height:auto!important;
          min-width:0!important;
          min-height:0!important;
          max-height:none!important;
        }
        .zoom-surface-v065 > .work-view-v080.nikas-shell__content {
          width:100%!important;
          max-width:1280px!important;
          min-height:100%!important;
          margin:0 auto!important;
          padding:12px 12px 20px!important;
          box-sizing:border-box!important;
        }
        .tabs.bottom-nav-v051.nikas-shell__tabs {
          grid-area:tabs!important;
          position:relative!important;
          inset:auto!important;
          width:100%!important;
          height:auto!important;
          margin:0!important;
          padding:6px calc(6px + env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) calc(6px + env(safe-area-inset-left,0px))!important;
          grid-template-columns:repeat(var(--nikas-shell-tab-count,5),minmax(0,1fr))!important;
          gap:2px!important;
          border-radius:0!important;
          border-top:1px solid var(--divider-color,#dfe3e8)!important;
          background:var(--card-background-color,#fff)!important;
          box-shadow:0 -5px 22px rgba(23,45,76,.08)!important;
        }
        .bottom-nav-v051 .tab.nikas-shell__tab {
          min-width:0!important;
          width:100%!important;
          height:52px!important;
          min-height:52px!important;
          padding:2px 3px 6px!important;
          border-radius:16px!important;
          display:flex!important;
          flex-direction:column!important;
          align-items:center!important;
          justify-content:center!important;
          gap:1px!important;
          font-family:inherit!important;
          font-size:12px!important;
          font-weight:700!important;
          line-height:1!important;
        }
        .bottom-nav-v051 .tab.nikas-shell__tab ha-icon {
          --mdc-icon-size:26px!important;
          display:block!important;
          flex:0 0 26px!important;
        }
        .bottom-nav-v051 .tab.nikas-shell__tab span {
          display:block!important;
          flex:0 0 14px!important;
          max-width:100%!important;
          font-size:12px!important;
          font-weight:700!important;
          line-height:14px!important;
          white-space:nowrap!important;
          overflow:hidden!important;
          text-overflow:ellipsis!important;
        }
        .zoom-toast-v065 {
          position:absolute!important;
          left:50%!important;
          bottom:12px!important;
        }
        .refresh.is-busy-v096 ha-icon {
          animation:stark-refresh-spin-v096 900ms linear infinite!important;
          color:inherit!important;
        }
        .refresh.is-success-v096 ha-icon { color:#43a047!important; }
        .refresh.is-error-v096 ha-icon { color:#e53935!important; }
        @keyframes stark-refresh-spin-v096 { to { transform:rotate(360deg); } }
        .refresh-status-v096 {
          position:absolute!important;
          width:1px!important;
          height:1px!important;
          padding:0!important;
          margin:-1px!important;
          overflow:hidden!important;
          clip:rect(0,0,0,0)!important;
          white-space:nowrap!important;
          border:0!important;
        }
        .ups-hero-v051 {
          container:stark-hero / inline-size;
        }
        .ups-hero-v051::after {
          content:""!important;
          display:block!important;
          position:absolute!important;
          width:205px!important;
          height:205px!important;
          top:-92px!important;
          right:-70px!important;
          bottom:auto!important;
          left:auto!important;
          border-radius:50%!important;
          background:rgba(3,169,217,0.07)!important;
          opacity:1!important;
          z-index:0!important;
          pointer-events:none!important;
        }
        .hero-head-v051 { position:static!important; }
        .hero-copy-v051 {
          position:relative;
          z-index:6;
          max-width:calc(100% - 194px)!important;
        }
        .connection-v066 {
          position:absolute!important;
          top:13px!important;
          right:13px!important;
          width:168px!important;
          min-width:168px!important;
          max-width:168px!important;
          height:58px!important;
          min-height:58px!important;
          max-height:58px!important;
          box-sizing:border-box!important;
          display:grid!important;
          grid-template-columns:10px minmax(0,1fr)!important;
          align-items:center!important;
          gap:9px!important;
          padding:11px 12px!important;
          border-radius:18px!important;
          box-shadow:0 4px 14px rgba(0,0,0,.055)!important;
          font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif!important;
          z-index:7!important;
        }
        .connection-v066.good {
          color:var(--success-color,#43a047)!important;
          border-color:color-mix(in srgb,var(--success-color,#43a047) 30%,var(--divider-color,#dfe3e8))!important;
          background:color-mix(in srgb,var(--success-color,#43a047) 11%,var(--card-background-color,#fff))!important;
        }
        .connection-v066.bad {
          color:var(--error-color,#db4437)!important;
          border-color:color-mix(in srgb,var(--error-color,#db4437) 30%,var(--divider-color,#dfe3e8))!important;
          background:color-mix(in srgb,var(--error-color,#db4437) 10%,var(--card-background-color,#fff))!important;
        }
        .connection-v066.unknown {
          color:var(--disabled-text-color,var(--secondary-text-color))!important;
          border-color:color-mix(in srgb,var(--secondary-text-color,#68737d) 28%,var(--divider-color,#dfe3e8))!important;
          background:color-mix(in srgb,var(--secondary-text-color,#68737d) 8%,var(--card-background-color,#fff))!important;
        }
        .connection-lamp-v066 {
          width:10px!important;
          height:10px!important;
          flex:0 0 10px!important;
        }
        .connection-copy-v066 {
          display:grid!important;
          gap:3px!important;
          text-align:left!important;
        }
        .connection-copy-v066 strong {
          font-family:inherit!important;
          font-size:16px!important;
          font-weight:700!important;
          line-height:17px!important;
        }
        .connection-copy-v066 small {
          font-family:inherit!important;
          font-size:13px!important;
          font-weight:600!important;
          line-height:14px!important;
        }
        @container stark-hero (max-width:359px) {
          .hero-head-v051 { min-height:150px!important; }
          .hero-copy-v051 {
            max-width:100%!important;
            padding-top:72px!important;
          }
        }
        @container nikas-panel (min-width:600px) {
          .zoom-surface-v065 > .work-view-v080.nikas-shell__content { padding-inline:16px!important; }
        }
        @container nikas-panel (min-width:1024px) {
          .zoom-surface-v065 > .work-view-v080.nikas-shell__content { padding-inline:24px!important; }
        }
        @container nikas-panel (max-width:359px) {
          .app-header.nikas-shell__header { grid-template-columns:48px minmax(0,1fr) 48px!important; }
          .app-header .title-return-v090 { width:100%!important; padding-inline:8px!important; }
        }
        @media(prefers-reduced-motion:reduce) {
          .refresh.is-busy-v096 ha-icon { animation:none!important; }
          .refresh.is-busy-v096 { opacity:.72!important; }
        }
      `;
      root.append(style);
    }
  };

  Panel.prototype._bindEvents = function () {
    previousBindEvents.call(this);
    this._installRefreshV096();
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    this._installShellV096();
    this._installRefreshV096();
  };

  Panel.prototype.disconnectedCallback = function () {
    this.__starkRefreshTokenV096 = (this.__starkRefreshTokenV096 || 0) + 1;
    this.__starkRefreshInFlightV096 = false;
    window.clearTimeout(this.__starkRefreshResultTimerV096);
    this.__starkRefreshResultTimerV096 = null;
    previousDisconnected?.call(this);
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v096.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v098.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");

if (Panel && !Panel.prototype.__starkUiV098) {
  Panel.prototype.__starkUiV098 = true;
  const previousRender = Panel.prototype._render;

  Panel.prototype._installOverviewHeaderV098 = function () {
    const root = this.shadowRoot;
    if (!root || root.querySelector("style[data-stark-ui-v098]")) return;

    const style = document.createElement("style");
    style.dataset.starkUiV098 = "true";
    style.textContent = `
      /* Stark UI 0.9.10 — Keenetic-style status header above an inset photo. */
      section.overview-v066 .ups-hero-v051,
      section.startup-overview-v086 .ups-hero-v051 {
        padding:12px!important;
        background-image:none!important;
        background-color:color-mix(in srgb,var(--card-background-color,#fff) 95%,var(--primary-color,#03a9d9) 5%)!important;
      }
      section.overview-v066 .hero-head-v051,
      section.startup-overview-v086 .hero-head-v051 {
        min-height:88px!important;
      }
      section.overview-v066 .hero-scene-v051,
      section.startup-overview-v086 .hero-scene-v051 {
        position:relative!important;
        z-index:2!important;
        height:310px!important;
        margin:0!important;
        overflow:hidden!important;
        border:1px solid color-mix(in srgb,var(--divider-color,#dfe3e8) 82%,transparent)!important;
        border-radius:20px!important;
        background-image:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02)),var(--hero-background-v051)!important;
        background-position:center!important;
        background-size:cover!important;
        background-repeat:no-repeat!important;
      }
      section.overview-v066 .ups-hero-v051::after,
      section.startup-overview-v086 .ups-hero-v051::after {
        width:205px!important;
        height:205px!important;
        top:-92px!important;
        right:-70px!important;
        background:color-mix(in srgb,var(--primary-color,#03a9d9) 12%,var(--card-background-color,#fff))!important;
      }
      @media(max-width:430px) {
        section.overview-v066 .hero-scene-v051,
        section.startup-overview-v086 .hero-scene-v051 { height:300px!important; }
      }
      @media(max-width:390px) {
        section.overview-v066 .hero-scene-v051,
        section.startup-overview-v086 .hero-scene-v051 { height:296px!important; }
      }
      @container stark-hero (max-width:359px) {
        section.overview-v066 .hero-head-v051,
        section.startup-overview-v086 .hero-head-v051 { min-height:150px!important; }
      }
    `;
    root.append(style);
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    this._installOverviewHeaderV098();
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v098.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v099.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UI_VERSION = "0.9.11-beta012";

if (Panel) {
  Panel.prototype._headerVersionLabelV090 = function () {
    const integrationVersion = this._panel?.config?.integration_version || "—";
    return `UI v${UI_VERSION} / ${integrationVersion}`;
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v099.js

// BEGIN custom_components/stark_solarpower/frontend/stark-solarpower-panel-v100.js
(() => {
const Panel = customElements.get("stark-solarpower-panel");
const UPS_ARTWORK = "/stark_solarpower_panel/assets/stark-country-1000-online.png?v=0.6.6";
const MOSCOW_TIME = new Intl.DateTimeFormat("ru-RU", {
  timeZone: "Europe/Moscow", day: "2-digit", month: "2-digit",
  hour: "2-digit", minute: "2-digit",
});
const VOLTAGE = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 1 });
const POWER_TONES = {
  line_mode: "good", battery_mode: "warn", bypass_mode: "warn",
  standby_mode: "warn", shutdown_mode: "warn", fault_mode: "bad",
};
const CHANNEL_INDICATORS = {
  good: { icon: "mdi:cloud", tone: "good" },
  bad: { icon: "mdi:cloud-off-outline", tone: "warn" },
  unknown: { icon: "mdi:cloud-question-outline", tone: "unknown" },
};
const FRESHNESS_INDICATORS = {
  current: { icon: "mdi:check-circle-outline", tone: "good" },
  warn: { icon: "mdi:clock-alert-outline", tone: "warn" },
  unknown: { icon: "mdi:clock-outline", tone: "unknown", questionMark: true },
};
const POWER_ICONS = {
  line_mode: "mdi:power-plug-outline", battery_mode: "mdi:battery-arrow-down-outline",
  bypass_mode: "mdi:swap-horizontal", standby_mode: "mdi:power-standby",
  shutdown_mode: "mdi:power-off", fault_mode: "mdi:alert-circle-outline",
};

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}

function deviceTitle(name) {
  return name.replace(/^UPS\b/i, "ИБП").replace(/Котел$/u, "Котёл");
}

function timestamp(panel, device, key) {
  const state = panel._state(device, key)?.state;
  const value = state && Date.parse(state);
  return Number.isFinite(value) ? `${MOSCOW_TIME.format(value)} МСК` : "—";
}

function runtime(minutes) {
  if (minutes === null || minutes < 0) return "—";
  const count = Math.round(minutes);
  const hours = Math.floor(count / 60);
  return hours ? `≈ ${hours} ч ${String(count % 60).padStart(2, "0")} мин` : `≈ ${count} мин`;
}

function entityAttr(panel, device, key) {
  const id = panel._entityId(device, key);
  return id ? ` data-entity="${esc(id)}"` : "";
}

function metric(label, text, icon, entity, tone = "", extra = "") {
  return `<div class="ups-overview-metric ${esc(tone)}"${entity}>
    <ha-icon icon="${icon}" aria-hidden="true"></ha-icon>
    <div><span>${label}</span><strong>${esc(text)}</strong></div>${extra}
  </div>`;
}

function statusGlyph({ icon, questionMark }) {
  // MDI has no clock with a question mark. Keep the same icon nodes for live patches.
  const modifier = questionMark ? " ups-status-glyph--question" : "";
  return `<span class="ups-status-glyph${modifier}" aria-hidden="true"><ha-icon icon="${icon}"></ha-icon></span>`;
}

function statusIcon(kind, label, indicator) {
  const description = esc(`${kind}: ${label}`);
  return `<span class="ups-status-icon ${esc(indicator.tone)}" role="img" aria-label="${description}" title="${description}">
    ${statusGlyph(indicator)}
  </span>`;
}

function status(text, indicator) {
  return `<p class="ups-overview-status ${esc(indicator.tone)}">${statusGlyph(indicator)}${esc(text)}</p>`;
}

function overviewCard(panel, device) {
  const { channel, freshness: measuredFreshness } = panel._connectionStatusV066(device);
  const channelCurrent = channel.tone === "good" && measuredFreshness.tone === "current";
  const info = panel._transportInfo(device);
  const timestampState = !info || info.source === "cloud" ? panel._state(device, "data_timestamp") : null;
  const sampleTime = Date.parse(timestampState?.state);
  const validTime = Number.isFinite(sampleTime) && sampleTime <= Date.now();
  const waiting = channelCurrent && timestampState?.attributes?.awaiting_new_sample === true;
  const freshness = waiting ? { tone: "warn", label: "Ожидаем новый замер" } : measuredFreshness;
  const current = channelCurrent && !waiting;
  const mode = current ? panel._mode(device) : null;
  const powerTone = Object.hasOwn(POWER_TONES, mode) ? POWER_TONES[mode] : "unknown";
  const powerTitle = powerTone === "unknown" ? "Неизвестно" : panel._modeLabel(device);
  const powerIcon = powerTone === "unknown" ? "mdi:help-circle-outline" : POWER_ICONS[mode];
  const reading = (key) => {
    const state = panel._state(device, key)?.state;
    return current && String(state ?? "").trim() ? panel._numeric(device, key) : null;
  };
  const last = !info && !current && validTime
    ? timestampState.attributes?.last_snapshot_readings : null;
  const lastReading = (key) => Number.isFinite(last?.[key]) ? last[key] : null;
  const retained = ["input_voltage", "output_voltage", "output_load", "battery_voltage", "battery_capacity"]
    .some((key) => lastReading(key) !== null);
  const measured = (key) => reading(key) ?? lastReading(key);
  const tone = (key) => lastReading(key) !== null ? "is-last-known" : "";
  const voltage = (key) => {
    const value = measured(key);
    return value === null ? "—" : `${VOLTAGE.format(value)} В`;
  };
  const local = info?.source === "local";
  const charge = local ? panel._localPanelValue(device, "battery.charge") : measured("battery_capacity");
  const load = measured("output_load");
  const filled = Math.max(0, Math.min(10, Math.round((load ?? 0) / 10)));
  const segments = `<span class="ups-load-bar" aria-hidden="true">${Array.from({ length: 10 },
    (_, index) => `<i class="${index < filled ? "filled" : ""}"></i>`).join("")}</span>`;
  const channelIndicator = channel.kind === "local" ? {icon:"mdi:usb-port", tone: CHANNEL_INDICATORS[channel.tone].tone} : CHANNEL_INDICATORS[channel.tone];
  const freshnessIndicator = FRESHNESS_INDICATORS[freshness.tone];
  const autonomy = local ? panel._localPanelText(device, "battery.runtime") : runtime(reading("battery_remain_time"));
  const entity = (key) => local && ["battery_capacity", "battery_remain_time", "data_timestamp", "last_successful_update"].includes(key) ? "" : entityAttr(panel, device, key);
  return `<article class="ups-overview-card" aria-label="${esc(deviceTitle(device.name))}">
    <div class="ups-overview-hero">
      <div>
        <div class="ups-overview-heading">
          <h2>${esc(deviceTitle(device.name))}</h2>
          <div class="ups-overview-icons">
            ${statusIcon("Связь", channel.label, channelIndicator)}
            ${statusIcon("Свежесть", freshness.label, freshnessIndicator)}
          </div>
        </div>
        <div class="ups-overview-runtime ${autonomy === "—" ? "unknown" : ""}"${entity("battery_remain_time")}>
          <ha-icon icon="mdi:clock-outline" aria-hidden="true"></ha-icon>
          <div><span>${local ? "Автономность · оценка NUT" : "Автономность"}</span><strong>${esc(autonomy)}</strong></div>
        </div>
      </div>
      <img src="${UPS_ARTWORK}" alt="" width="136" height="100" decoding="async">
      <p class="ups-last-known-label" ${retained ? "" : "hidden"}>${retained ? `Последние показания: ${esc(timestamp(panel, device, "data_timestamp"))}` : "&nbsp;"}</p>
    </div>
    <div class="ups-overview-grid">
      ${metric("Питание", powerTitle, powerIcon, entity("mode"), powerTone)}
      ${metric("Нагрузка", load === null ? "—" : `${Math.round(load)} %`, "mdi:signal", entity("output_load"), tone("output_load"), segments)}
      ${metric("АКБ", voltage("battery_voltage"), "mdi:battery-outline", entity("battery_voltage"), tone("battery_voltage"))}
      ${metric(local ? "Заряд · оценка NUT" : "Заряд", charge === null ? "—" : `${Math.round(charge)} %`, "mdi:battery-charging-outline", entity("battery_capacity"), tone("battery_capacity"))}
      ${metric("Вход", voltage("input_voltage"), "mdi:sine-wave", entity("input_voltage"), tone("input_voltage"))}
      ${metric("Выход", voltage("output_voltage"), "mdi:sine-wave", entity("output_voltage"), tone("output_voltage"))}
    </div>
    <details>
      <summary>Подробнее<ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon></summary>
      <div class="ups-overview-telemetry">
        ${status(channel.label, channelIndicator)}
        ${status(freshness.label, freshnessIndicator)}
      </div>
      <dl>
        <div${entity("data_timestamp")}><dt>Снимок</dt><dd>${esc(info && info.source !== "cloud" ? "—" : timestamp(panel, device, "data_timestamp"))}</dd></div>
        <div${entity("last_successful_update")}><dt>${local ? "Опрос NUT" : "Обмен"}</dt><dd>${esc(info?.source === "local" ? panel._formatDateTime(info.local_observed_at) : info?.source === "none" ? "—" : timestamp(panel, device, "last_successful_update"))}</dd></div>
      </dl>
    </details>
  </article>`;
}

function overview(panel, devices, busy) {
  return `<section class="ups-overview" data-ups-count="${devices.length}" aria-label="Обзор ИБП" aria-busy="${busy}">
    ${devices.map((device) => overviewCard(panel, device)).join("")}
  </section>`;
}

const styles = `
  main.app.ups-overview-active.nikas-shell--with-peer {
    grid-template-areas:"header" "viewport" "tabs"!important;
    grid-template-rows:calc(60px + env(safe-area-inset-top,0px)) minmax(0,1fr) calc(64px + env(safe-area-inset-bottom,0px))!important;
  }
  .ups-overview-active > .global-device-context { display:none!important; }
  .ups-overview-active .zoom-viewport-v065 { container-type:size; }
  .ups-overview-active .zoom-surface-v065 > .work-view-v080.nikas-shell__content {
    padding-block:0!important;
  }
  .ups-overview { display:grid; gap:10px; max-width:820px; margin:0 auto; padding-block:12px 8px; }
  .ups-overview[data-ups-count="2"] > .ups-overview-card {
    min-height:calc((100cqh - 30px) / 2);
  }
  .ups-overview-card {
    --ups-edge:color-mix(in srgb,var(--divider-color,#808080) 75%,transparent);
    --ups-tile:color-mix(in srgb,var(--primary-color,#03a9d9) 5%,var(--card-background-color,#222));
    box-sizing:border-box; display:grid; grid-template-rows:auto minmax(min-content,1fr) auto;
    gap:6px; padding:8px; min-width:0;
    border:1px solid var(--ups-edge); border-radius:18px;
    background:var(--card-background-color,#222); color:var(--primary-text-color,#fff);
  }
  .ups-overview-hero {
    display:grid; grid-template-columns:minmax(0,1fr) minmax(0,36%); gap:4px;
    align-items:center; padding:2px 6px; border-radius:12px;
    background:radial-gradient(ellipse at 82% 52%,color-mix(in srgb,var(--primary-color,#03a9d9) 18%,transparent),transparent 58%);
  }
  .ups-overview-hero img { display:block; width:100%; height:103px; object-fit:contain; }
  .ups-overview-heading, .ups-overview-icons { display:flex; align-items:center; gap:6px; }
  .ups-overview-heading { flex-wrap:wrap; }
  .ups-status-icon { display:flex; }
  .ups-status-glyph { display:grid; position:relative; flex:none; width:20px; height:20px; }
  .ups-status-glyph--question::after {
    content:"?"; position:absolute; inset-inline-end:0; inset-block-end:0;
    display:grid; place-items:center; width:9px; height:10px; border-radius:3px;
    background:var(--card-background-color,#fff); font:700 10px/1 sans-serif;
  }
  .ups-overview h2 { margin:0; font-size:clamp(18px,5vw,24px); line-height:1.15; overflow-wrap:anywhere; }
  .ups-overview-status {
    display:flex; align-items:center; gap:5px; margin:2px 0; font-size:13px; line-height:1.2;
  }
  .ups-overview ha-icon { --mdc-icon-size:20px; flex:none; color:var(--primary-color,#03a9d9); }
  .ups-overview .warn ha-icon { color:var(--warning-color,#b36b00); }
  .ups-overview .bad ha-icon { color:var(--error-color,#d64545); }
  .ups-overview .unknown ha-icon { color:var(--secondary-text-color,#918f90); }
  .ups-overview {
    --ups-status-green:#237a37;
    --ups-status-orange:#a84a00;
    --ups-status-gray:#5f6368;
  }
  .app[data-stark-status-dark] .ups-overview {
    --ups-status-green:#73d483;
    --ups-status-orange:#ffae61;
    --ups-status-gray:#a6abb1;
  }
  .ups-overview :is(.ups-status-icon,.ups-overview-status).good { color:var(--ups-status-green); }
  .ups-overview :is(.ups-status-icon,.ups-overview-status).warn { color:var(--ups-status-orange); }
  .ups-overview :is(.ups-status-icon,.ups-overview-status).unknown { color:var(--ups-status-gray); }
  .ups-overview :is(.ups-status-icon,.ups-overview-status) ha-icon { color:inherit; }
  .ups-overview-grid {
    display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); grid-auto-rows:minmax(min-content,1fr); gap:5px;
  }
  .ups-overview-metric {
    border:1px solid var(--ups-edge); border-radius:10px; background:var(--ups-tile);
    display:flex; align-items:center; gap:6px; min-width:0; padding:4px 7px;
  }
  .ups-overview-metric { flex-wrap:wrap; align-content:center; min-height:49px; column-gap:7px; row-gap:3px; }
  .ups-overview-metric div { flex:1; min-width:0; }
  .ups-overview-metric span, .ups-overview-metric strong { display:block; }
  .ups-overview-metric span, .ups-overview-runtime span { font-size:13px; line-height:1.15; }
  .ups-overview-metric strong, .ups-overview-runtime strong { font-size:16px; line-height:1.15; overflow-wrap:anywhere; }
  .ups-overview-runtime { display:flex; align-items:center; gap:6px; margin-block-start:9px; }
  .ups-overview-runtime span, .ups-overview-runtime strong { display:block; }
  .ups-overview-runtime strong { margin-block-start:3px; }
  .ups-overview-telemetry { padding:3px 8px; background:var(--ups-tile); border-radius:6px; margin-bottom:3px; }
  .ups-overview-metric .ups-load-bar { display:flex; gap:2px; width:100%; }
  .ups-load-bar i { flex:1; height:3px; border-radius:2px; background:var(--divider-color,#777); }
  .ups-load-bar i.filled { background:var(--primary-color,#03a9d9); }
  .ups-last-known-label { grid-column:1 / -1; margin:0; font-size:12px; color:var(--ups-status-gray); }
  .ups-overview .is-last-known { color:var(--ups-status-gray); }
  .ups-overview .is-last-known ha-icon { color:inherit; }
  .ups-overview .is-last-known .ups-load-bar i.filled { background:var(--ups-status-gray); }
  .ups-overview details { min-width:0; }
  .ups-overview summary {
    display:flex; align-items:center; justify-content:space-between; list-style:none;
    padding:0 5px; min-height:44px; cursor:pointer; font-size:14px; font-weight:700;
    color:var(--primary-color,#03a9d9);
  }
  .ups-overview summary::-webkit-details-marker { display:none; }
  .ups-overview details[open] summary ha-icon { transform:rotate(180deg); }
  .ups-overview dl { display:grid; gap:3px; margin:0; }
  .ups-overview dl div {
    display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:2px 8px;
    background:var(--ups-tile); border-radius:6px; padding:5px 8px; font-size:12px;
  }
  .ups-overview dd { margin:0; }

  @media (min-width:400px) and (min-height:850px) {
    .ups-overview-hero img { height:107px; }
    .ups-overview-metric { min-height:53px; }
  }
`;

if (Panel) {
  const previousRender = Panel.prototype._render;
  const previousKey = Panel.prototype._viewCacheKeyV080;
  const previousStructure = Panel.prototype._viewStructureKeyV080;
  const previousContext = Panel.prototype._stateKeyV065;

  Panel.prototype._renderOverviewV051 = function () {
    return this._devices.length
      ? overview(this, this._devices, false)
      : this._empty("Устройства Stark SolarPower не найдены");
  };

  Panel.prototype._installStartupOverviewV086 = function () {
    if (this._registryLoaded || this._registryError || this._view !== "overview") return;
    const empty = this.shadowRoot?.querySelector(".zoom-surface-v065 .empty, .empty");
    if (!empty) return;
    const template = document.createElement("template");
    template.innerHTML = overview(this, [{ name: "ИБП" }, { name: "ИБП" }], true);
    empty.replaceWith(template.content);
  };

  Panel.prototype._viewCacheKeyV080 = function () {
    return this._view === "overview" ? "overview" : previousKey.call(this);
  };
  Panel.prototype._stateKeyV065 = function () {
    return this._view === "overview" ? "overview" : previousContext.call(this);
  };
  Panel.prototype._viewStructureKeyV080 = function () {
    // Source transitions change entity-link ownership (estimates are not cloud
    // entities). Remount only the affected cached work view, not the shell.
    if (this._view !== "overview") {
      const device = this._selectedDeviceV051?.();
      return JSON.stringify([previousStructure.call(this), this._transportInfo(device)?.source || "cloud-default"]);
    }
    return JSON.stringify(this._devices.map((device) => [device.id, device.name, device.entities, this._transportInfo(device)?.source || "cloud-default"]));
  };

  Panel.prototype._render = function () {
    previousRender.call(this);
    const root = this.shadowRoot;
    const app = root?.querySelector("main.app");
    if (!app) return;
    app.classList.toggle("ups-overview-active", this._view === "overview");
    const darkMode = this._hass?.themes?.darkMode ?? globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches;
    app.toggleAttribute("data-stark-status-dark", Boolean(darkMode));
    const title = root.querySelector(".title-return-name-v090");
    if (title && title.textContent !== "Stark SolarPower") title.textContent = "Stark SolarPower";
    if (!root.querySelector("style[data-stark-overview-v100]")) {
      const style = document.createElement("style");
      style.dataset.starkOverviewV100 = "true";
      style.textContent = styles;
      root.append(style);
    }
  };
}
})();
// END custom_components/stark_solarpower/frontend/stark-solarpower-panel-v100.js
