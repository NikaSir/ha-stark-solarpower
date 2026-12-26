import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const now = Date.parse("2026-12-26T14:41:00Z");
class FixedDate extends Date { constructor(...args) { super(...(args.length ? args : [now])); } static now() { return now; } }
const components = new Map();
const context = vm.createContext({Date: FixedDate,
  HTMLElement: class { attachShadow() {} },
  Image: class { decode() { return Promise.resolve(); } },
  customElements: { get: (name) => components.get(name), define: (name, cls) => components.set(name, cls) },
});
vm.runInContext(fs.readFileSync(new URL("../custom_components/stark_solarpower/frontend/stark-solarpower-panel-bundle.js", import.meta.url), "utf8"), context);
const panel = new (components.get("stark-solarpower-panel"))();
const states = {};
const categories = {
  battery_mode_events:"battery_mode_exited",cloud_telemetry_events:"telemetry_lost",
  data_freshness_events:"data_stale",fault_mode_events:"fault_mode_cleared",
  extended_telemetry_events:"extended_telemetry_lost",
};
const old = "2026-12-26T11:41:00+00:00";
const changed = "2026-12-26T14:24:00+00:00";
const devices = ["internet","boiler"].map(id => {
  const d = {id, name:id, entities:{}};
  for (const [k,v] of Object.entries({data_stale:"off",cloud_connected:"unavailable",mode:"line_mode",
      data_timestamp:"2026-12-26T14:40:00Z"})) {
    d.entities[k]="sensor."+id+"_"+k; states[d.entities[k]]={state:v,attributes:{}};
  }
  for(const [k,type] of Object.entries(categories)) {
    d.entities[k]="event."+id+"_"+k;
    states[d.entities[k]]={state:old,last_changed:changed,attributes:{event_type:type}};
  }
  states[d.entities.data_stale].attributes={source:"local",connection_mode:"hybrid",
    local_connected:true,cloud_connected:null,local_observed_at:"2026-12-26T14:40:58Z",
    local_observation_limit_seconds:30};
  return d;
});
panel._hass={states,config:{time_zone:"Europe/Moscow"}}; panel._devices=devices; panel._registryLoaded=true;
const [d,b]=devices;
const key="battery_mode_events", id=d.entities[key];
const row=()=>panel._eventRow(d,key,"Режим АКБ");
const restored=row();
assert.match(restored,/3 ч назад/);
assert.ok(restored.includes(panel._formatDateTime(old)));
assert.doesNotMatch(restored,/17 мин назад/);
states[id].last_changed="2026-12-26T14:40:59Z";
assert.equal(row(),restored);
for (const state of ["2026-12-26T14:42:00Z","2026-02-30T12:00:00Z","2026-12-26T12:00:00","invalid","2026-12-25T24:00:00Z"]) {
  states[id].state=state;
  assert.match(row(),/Время события не подтверждено/);
  assert.doesNotMatch(row(),/назад/);
}
states[id]={state:"unknown",attributes:{}};
assert.match(row(),/Не было событий/);
states[id]={state:"unavailable",attributes:{event_type:"battery_mode_exited"}};
assert.match(row(),/Нет данных/);
assert.doesNotMatch(row(),/Вышел из режима/);
delete states[id];
assert.match(row(),/Нет данных/);
states[id]={state:old,attributes:{event_type:"telemetry_lost"}};
assert.match(row(),/Тип события не подтверждён/);
assert.doesNotMatch(row(),/Телеметрия потеряна/);
states[id]={state:"2026-12-26T14:40:55.123456Z",attributes:{event_type:"battery_mode_entered"}};
assert.match(row(),/Перешёл на батарею/);
assert.match(row(),/5 с назад/);
assert.match(panel._eventRow(b,key,"Режим АКБ"),/3 ч назад/);
const render=()=>panel._renderEventsV051();
assert.match(render(),/Сейчас: NUT · От сети · Данные актуальны/);
assert.match(render(),/Облако \(резерв\): Не опрашивается/);
assert.match(render(),/Последние зарегистрированные события/);
assert.match(render(),/Облако · история/);
assert.match(render(),/Телеметрия потеряна/);
const info=states[d.entities.data_stale].attributes;
info.cloud_connected=false; assert.match(render(),/Облако \(резерв\): Недоступно/);
info.cloud_connected=true; info.source="cloud"; info.local_connected=false;
states[d.entities.cloud_connected].state="on";
assert.match(render(),/Сейчас: Облако · От сети · Данные актуальны/);
info.source="local"; info.local_connected=true; info.connection_mode="local";
assert.match(render(),/Облако: Не опрашивается/);
assert.doesNotMatch(render(),/Облако \(резерв\)/);
info.local_observed_at="2026-12-26T14:39:00Z";
assert.match(render(),/Сейчас: NUT · Не подтверждено · Данные устарели/);
info.source="none"; assert.match(render(),/Сейчас: Источник не подтверждён · Не подтверждено/);
states[d.entities.data_stale].attributes={};
assert.match(render(),/Сейчас: Облако · От сети · Данные актуальны/);
console.log("D004 event timestamps, unavailable and per-device history, current source and Hybrid reserve: PASS");
