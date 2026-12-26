import "./stark-solarpower-panel.js";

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
