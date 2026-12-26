import "./stark-solarpower-panel-v099.js";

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
