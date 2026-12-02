import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, normalizeHost, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeHost keeps only the host of a pasted URL', () => {
  assert.equal(normalizeHost(' http://192.168.1.20/daqdata.cgi '), '192.168.1.20');
  assert.equal(normalizeHost('boiler.local:8080'), 'boiler.local:8080');
  assert.equal(normalizeHost(undefined), '');
});

test('normalizeConfig coerces the interval and falls back when it is not a number', () => {
  assert.equal(normalizeConfig({ poll_frequency: '600' }).poll_frequency, 600);
  assert.equal(normalizeConfig({ poll_frequency: 'x' }).poll_frequency, 60);
});
