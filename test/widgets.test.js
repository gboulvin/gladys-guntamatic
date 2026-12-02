import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { BOILER_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { refreshBoiler, resetBoilerState } from '../src/devices/boiler.js';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { fakeFetch } from './fake-boiler.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ host: '192.168.1.20' });
const widget = WIDGETS[BOILER_STATUS_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

beforeEach(resetBoilerState);

test('the content is valid before the first read and after it', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
  await refreshBoiler(gladys, config, fakeFetch());
  assert.deepEqual(validateWidgetContent(await getContent()), []);
});

test('the live tiles reference features the integration publishes', async () => {
  await refreshBoiler(gladys, config, fakeFetch());
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 2);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature));
  }
});

test('the refresh button answers a short toast, and an unknown action fails', async (t) => {
  t.mock.method(globalThis, 'fetch', fakeFetch());
  const message = await widget.action(gladys, { actionKey: 'refresh', params: {}, config });
  assert.ok(message.en && message.en.length <= 200);
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', params: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
