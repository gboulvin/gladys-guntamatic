import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  buildDiscoveredDevices,
  buildTransportEntries,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import {
  BOILER_REACHABLE_TRIGGER,
  BOILER_UNREACHABLE_TRIGGER,
  boiler,
  boilerState,
  refreshBoiler,
  resetBoilerState,
} from '../src/devices/boiler.js';
import { normalizeConfig } from '../src/config.js';
import { fakeFetch } from './fake-boiler.js';

const config = normalizeConfig({ host: '192.168.1.20' });
const down = async () => {
  throw new Error('ECONNREFUSED');
};

beforeEach(resetBoilerState);

test('no device is published before the boiler answered', () => {
  assert.deepEqual(buildDiscoveredDevices(createFakeGladys(), config), []);
});

test('Gladys accepts the discovery payload built from the boiler sensors', async () => {
  const gladys = createFakeGladys();
  await refreshBoiler(gladys, config, fakeFetch());
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  assert.equal(gladys.fake.discoveredDevices[0].features.length, 2);
});

test('every feature carries the columns Gladys needs to create it', async () => {
  const gladys = createFakeGladys();
  await refreshBoiler(gladys, config, fakeFetch());
  for (const feature of boiler.buildDevice(gladys, config).features) {
    assert.ok(feature.name.length > 0);
    assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.ok(feature.min <= feature.max);
    assert.equal(feature.read_only, true);
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('external ids are stable and never depend on the host', async () => {
  const gladys = createFakeGladys();
  await refreshBoiler(gladys, config, fakeFetch());
  const first = boiler.buildDevice(gladys, config);
  const other = boiler.buildDevice(gladys, normalizeConfig({ host: '10.0.0.9' }));
  assert.deepEqual(first, other);
});

test('refreshBoiler publishes one state per sensor', async () => {
  const gladys = createFakeGladys();
  assert.equal(await refreshBoiler(gladys, config, fakeFetch()), true);
  assert.deepEqual(
    gladys.fake.states.map((s) => s.state),
    [65.5, 42],
  );
});

test('an unreachable boiler fires the trigger once, and the return fires its own', async () => {
  const gladys = createFakeGladys();
  await refreshBoiler(gladys, config, fakeFetch());
  assert.equal(await refreshBoiler(gladys, config, down), false);
  await refreshBoiler(gladys, config, down);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [BOILER_UNREACHABLE_TRIGGER],
  );
  assert.equal(boilerState().online, false);
  assert.equal(buildTransportEntries(gladys, config)[0].transport, 'unreachable');

  await refreshBoiler(gladys, config, fakeFetch());
  assert.equal(gladys.fake.sceneEvents.at(-1).key, BOILER_REACHABLE_TRIGGER);
  assert.equal(buildTransportEntries(gladys, config)[0].transport, 'local');
});

test('a boiler down at startup fires no trigger', async () => {
  const gladys = createFakeGladys();
  await refreshBoiler(gladys, config, down);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('findBlueprintByDevice routes an external_id back to the boiler', () => {
  const gladys = createFakeGladys();
  const device = { external_id: boiler.deviceExternalId(gladys) };
  assert.equal(findBlueprintByDevice(gladys, device), boiler);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('the poller ignores an unknown device', async () => {
  const gladys = createFakeGladys();
  const poll = createPoller();
  assert.equal(await poll(gladys, { external_id: 'nope' }, config), false);
});

test('the poller applies the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 0 });
  const gladys = createFakeGladys();
  const poll = createPoller();
  const device = { external_id: boiler.deviceExternalId(gladys) };
  const slow = normalizeConfig({ host: '', poll_frequency: 300 });
  assert.equal(await poll(gladys, device, slow), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, slow), false);
  t.mock.timers.tick(240_000);
  assert.equal(await poll(gladys, device, slow), true);
});
