import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSensors,
  fetchSensors,
  parseDescriptions,
  parseNumber,
  parseValues,
} from '../src/guntamatic.js';
import { DATA, DESC, fakeFetch } from './fake-boiler.js';

test('parseNumber accepts dot and comma decimals only', () => {
  assert.equal(parseNumber('65,5'), 65.5);
  assert.equal(parseNumber(' -3.2 '), -3.2);
  assert.equal(parseNumber('Heating'), null);
  assert.equal(parseNumber(''), null);
});

test('parseValues drops unavailable (-20, -9) and non-numeric entries', () => {
  const values = parseValues('0;1\n1;-20.00\n2;-9\n3;abc\n');
  assert.deepEqual([...values], [['0', 1]]);
});

test('parseDescriptions reads id, name and unit', () => {
  assert.deepEqual(parseDescriptions(DESC).get('1'), { name: 'Buffer load', unit: '%' });
});

test('buildSensors keeps temperatures and levels only', () => {
  const sensors = buildSensors(parseDescriptions(DESC), parseValues(DATA));
  assert.deepEqual(
    sensors.map((s) => [s.id, s.value]),
    [
      ['0', 65.5],
      ['1', 42],
    ],
  );
});

test('fetchSensors reads both pages of the host', async () => {
  const sensors = await fetchSensors('192.168.1.20', fakeFetch());
  assert.equal(sensors.length, 2);
});

test('fetchSensors fails without a host or on an HTTP error', async () => {
  await assert.rejects(fetchSensors('', fakeFetch()), /No boiler address/);
  const failing = async () => ({ ok: false, status: 500, text: async () => '' });
  await assert.rejects(fetchSensors('h', failing), /HTTP 500/);
});
