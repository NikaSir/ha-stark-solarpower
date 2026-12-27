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
  positive_bus_voltage:"999",
})) {
  device.entities[key]="sensor.test_"+key;
  states[device.entities[key]]={state,attributes:{}};
}
const old = new Date(Date.now()-8*86400000).toISOString();
const info = states[device.entities.data_stale].attributes = {
  source:"local", connection_mode:"hybrid", local_connected:true, cloud_connected:null,
  local_observed_at:new Date().toISOString(), local_observation_limit_seconds:30,
  local_panel_values:{"battery.charge":0,"battery.runtime":7200,"ups.temperature":29.5,"ups.firmware":"01.02","output.current":0},
  cloud_supplement:{last_attempt_at:old, error:"request_failed", values:{
    positive_bus_voltage:{value:340,received_at:old},
    pfc_temperature:{value:0,received_at:old},
    protocol_id:{value:"PI01",received_at:old},
    input_relay_status:{value:false,received_at:old},
    battery_capacity:{value:88,received_at:old},
    output_current:{value:77,received_at:old},
    ups_temperature:{value:99,received_at:old},
  }},
};
panel._hass={states}; panel._devices=[device]; panel._registryLoaded=true;
let diag=panel._renderDiagnostics();
assert.match(diag,/Облако \(резерв\).*?Не опрашивается/s);
assert.match(diag,/Облако \(доп\. данные\).*?Опрос не удался/s);
assert.match(diag,/cloud-supplement-row.*?Положительная шина DC · облако<\/span><strong class="text-unknown">340 В<small>Получено:/s);
assert.match(diag,/Температура PFC · облако<\/span><strong class="text-unknown">0 °C/);
assert.match(diag,/Входное реле · облако<\/span><strong class="text-unknown">false/);
assert.match(diag,/Подключено/);
assert.match(diag,/29,5 °C/);
assert.doesNotMatch(diag,/999|old-cloud|88 %|77 А|99 °C/);
assert.doesNotMatch(diag,/data-entity="sensor.test_positive_bus_voltage"/);
assert.doesNotMatch(panel._renderOverviewV051(),/340 В|88 %/);
info.source="none"; info.local_connected=false; states[device.entities.data_stale].state="on";
diag=panel._renderDiagnostics();
assert.match(diag,/340 В<small>Получено:/);
assert.doesNotMatch(diag,/29,5 °C/);
info.source="cloud"; info.cloud_connected=true;
assert.match(panel._renderDiagnostics(),/340 В<small>Получено:/);
info.connection_mode="local";
assert.doesNotMatch(panel._renderDiagnostics(),/340 В|cloud-supplement-row/);
console.log("D005 separate grey cloud cache, retained after eight days and source loss: PASS");
