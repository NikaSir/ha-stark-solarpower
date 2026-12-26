import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const components = new Map();
const context = vm.createContext({
  HTMLElement: class { attachShadow() {} },
  Image: class { decode() { return Promise.resolve(); } },
  customElements: { get: (name) => components.get(name), define: (name, cls) => components.set(name, cls) },
});
vm.runInContext(fs.readFileSync(new URL("../custom_components/stark_solarpower/frontend/stark-solarpower-panel-bundle.js", import.meta.url), "utf8"), context);
const panel = new (components.get("stark-solarpower-panel"))();
const states = {};
const device = {id:"test",name:"UPS Test",entities:{}};
for (const [key,state] of Object.entries({
  data_stale:"off",cloud_connected:"unavailable",local_connected:"on",local_observation:"unavailable",
  transport_source:"local", mode:"line_mode",on_battery:"off",input_voltage:"220",output_voltage:"230",
  input_frequency:"50",output_frequency:"50",output_load:"12",battery_voltage:"27",
  battery_capacity:"99",battery_remain_time:"99",output_current:"1",firmware:"old-cloud",ups_temperature:"90",
  data_age:"1",data_timestamp:new Date().toISOString(),last_successful_update:new Date().toISOString(),
  positive_bus_voltage:"300",battery_piece_number:"2",
})) {
  device.entities[key]="sensor.test_"+key;
  states[device.entities[key]]={state,attributes:{}};
}
let info = states[device.entities.data_stale].attributes = {
  source:"local",connection_mode:"hybrid",local_connected:true,cloud_connected:null,
  local_observed_at:new Date().toISOString(),local_observation_limit_seconds:30,
  local_panel_values:{"battery.charge":0,"battery.runtime":7200,"ups.temperature":29.5,"ups.firmware":"01.02","output.current":0},
};
panel._hass={states}; panel._devices=[device]; panel._registryLoaded=true;
let overview=panel._renderOverviewV051();
assert.match(overview,/Автономность · оценка NUT/);
assert.match(overview,/2 ч 00 мин/);
assert.match(overview,/Заряд · оценка NUT<\/span><strong>0 %/);
assert.doesNotMatch(overview,/data-entity="sensor.test_battery_capacity"/);
let ups=panel._renderUpsV051();
assert.match(ups,/29,5 °C/);
assert.match(ups,/01\.02/);
assert.match(ups,/Давность опроса NUT/);
assert.doesNotMatch(ups,/Заряжена|Резерв готов|old-cloud|>99 %/);
let diag=panel._renderDiagnostics();
assert.match(diag,/Основной канал NUT/);
assert.match(diag,/text-unknown">Не опрашивается/);
assert.match(diag,/Последний опрос NUT/);
assert.match(diag,/<details[^>]*>\s*<summary>Расширенная телеметрия/);
assert.match(diag,/RAW.*не проверен/i);
assert.doesNotMatch(diag,/old-cloud|>99 %/);
let history=panel._renderHistory();
assert.match(history,/Заряд АКБ · история облака/);
assert.doesNotMatch(history,/99 %|0 %/);
info.local_observed_at=new Date(Date.now()-31000).toISOString();
overview=panel._renderOverviewV051(); ups=panel._renderUpsV051(); diag=panel._renderDiagnostics();
assert.doesNotMatch(overview,/2 ч 00 мин|>0 %/);
assert.doesNotMatch(ups,/29,5 °C|01\.02/);
assert.match(diag,/Устарел/);
info.local_observed_at=new Date(Date.now()+31000).toISOString();
assert.doesNotMatch(panel._renderOverviewV051(),/2 ч 00 мин/);
info.source="cloud"; info.cloud_connected=true; info.local_connected=false;
states[device.entities.cloud_connected].state="on";
assert.match(panel._renderOverviewV051(),/99 %/);
assert.doesNotMatch(panel._renderUpsV051(),/29,5 °C|01\.02/);
info.source="none"; info.cloud_connected=false; states[device.entities.cloud_connected].state="off";
assert.doesNotMatch(panel._renderOverviewV051(),/99 %|2 ч 00 мин/);
console.log("Hybrid panel estimates, source separation and stale/failed cases: PASS");
