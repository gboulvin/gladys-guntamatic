// -----------------------------------------------------------------------------
// Device registry: one file per device type, same shape (key, deviceExternalId,
// buildDevice, optional onPoll / transport / actions / sceneTriggers).
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { boiler, refreshBoiler } from './boiler.js';

export const DEVICE_BLUEPRINTS = [boiler];

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

/** Discovery payload (all devices). A device without sensors yet is left out. */
export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config)).filter(
    (device) => device.features.length > 0,
  );
}

/** Read the boiler first, so discovery lists what it really measures. */
export async function refreshAll(gladys, config) {
  await refreshBoiler(gladys, config);
}

export function findBlueprintByDevice(gladys, device) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys) === device.external_id);
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * `onPoll` dispatcher: routes to the owner blueprint, at the refresh interval
 * of the config (`poll_frequency`, seconds). Resolves `true` when read,
 * `false` when skipped.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const blueprint = findBlueprintByDevice(gladys, device);
    if (!blueprint || typeof blueprint.onPoll !== 'function') {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await blueprint.onPoll(gladys, config);
    lastReads.set(device.external_id, now);
    return true;
  };
}

/** `publishTransports` payload: one entry per blueprint reporting a transport. */
export function buildTransportEntries(gladys, config) {
  return DEVICE_BLUEPRINTS.filter((bp) => typeof bp.transport === 'function').map((bp) => ({
    external_id: bp.deviceExternalId(gladys),
    transport: bp.transport(gladys, config),
  }));
}
