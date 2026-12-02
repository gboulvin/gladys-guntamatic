import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { boiler, resetBoilerState } from '../src/devices/boiler.js';
import { refreshBoiler } from '../src/devices/boiler.js';
import { fakeFetch } from './fake-boiler.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

beforeEach(resetBoilerState);

test('refresh_boiler reports an unreachable boiler through its outputs, not by throwing', async () => {
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_boiler(gladys, {
    fields: {},
    config: normalizeConfig({ host: '' }),
  });
  assert.deepEqual(outputs, { reachable: false, sensors: 0 });
});

test('refresh_boiler outputs are all declared in the manifest', async (t) => {
  const gladys = createFakeGladys();
  t.mock.method(globalThis, 'fetch', fakeFetch());
  const outputs = await SCENE_ACTIONS.refresh_boiler(gladys, {
    fields: {},
    config: normalizeConfig({ host: '192.168.1.20' }),
  });
  assert.deepEqual(outputs, { reachable: true, sensors: 2 });
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === 'refresh_boiler').outputs);
  for (const key of Object.keys(outputs)) {
    assert.ok(declared.includes(key), `output "${key}" is not declared`);
  }
});

test('trigger data only carries declared keys, with a device external_id', async () => {
  const gladys = createFakeGladys();
  const config = normalizeConfig({ host: '192.168.1.20' });
  await refreshBoiler(gladys, config, fakeFetch());
  await refreshBoiler(gladys, config, async () => {
    throw new Error('down');
  });
  const [{ key, data }] = gladys.fake.sceneEvents;
  const trigger = manifest.scene_triggers.find((t) => t.key === key);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [name, value] of Object.entries(data)) {
    assert.ok(declared.includes(name), `data.${name} is not declared`);
    assert.notEqual(typeof value, 'object');
  }
  assert.equal(data.device, boiler.deviceExternalId(gladys));
});
