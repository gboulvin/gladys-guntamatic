// -----------------------------------------------------------------------------
// Device type: BOILER. One biomass boiler per integration, read locally.
// Its sensors are built from what the boiler reports about itself, polled.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
  DEVICE_TRANSPORTS,
} from '@gladysassistant/integration-sdk';
import { fetchSensors } from '../guntamatic.js';

const DEVICE_TYPE = 'boiler';

const logger = createLogger({ name: DEVICE_TYPE });

// One boiler per integration and no serial number on the local interface: a
// fixed id, never derived from the host (which the user may change).
const PLATFORM_DEVICE_ID = 'boiler';

export const BOILER_UNREACHABLE_TRIGGER = 'boiler_unreachable';
export const BOILER_REACHABLE_TRIGGER = 'boiler_reachable';

// Last read, shared by discovery, polling, scene action and widget.
const state = { sensors: [], online: null, lastError: null, lastRead: null };

export function boilerState() {
  return state;
}

/** Test helper: forget everything read so far. */
export function resetBoilerState() {
  Object.assign(state, { sensors: [], online: null, lastError: null, lastRead: null });
}

function featureKey(sensor) {
  return `daq-${sensor.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

function featureFor(ids, sensor) {
  const isPercent = sensor.unit === '%';
  return {
    name: sensor.name,
    external_id: ids.feature(featureKey(sensor)),
    category: isPercent
      ? DEVICE_FEATURE_CATEGORIES.LEVEL_SENSOR
      : DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
    type: isPercent
      ? DEVICE_FEATURE_TYPES.LEVEL_SENSOR.LIQUID_LEVEL_PERCENT
      : DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
    unit: isPercent ? DEVICE_FEATURE_UNITS.PERCENT : DEVICE_FEATURE_UNITS.CELSIUS,
    min: isPercent ? 0 : -50,
    max: isPercent ? 100 : 1000,
    read_only: true,
    has_feedback: false,
    keep_history: true,
  };
}

/**
 * Read the boiler, publish the states and fire the connection triggers.
 * Never throws: an unreachable boiler is a state, not a crash.
 * @returns {Promise<boolean>} whether the boiler answered
 */
export async function refreshBoiler(gladys, config, fetchFn = fetch) {
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  const wasOnline = state.online;
  try {
    const sensors = await fetchSensors(config.host, fetchFn);
    Object.assign(state, { sensors, online: true, lastError: null, lastRead: Date.now() });
    if (sensors.length > 0) {
      await gladys.publishStates(
        sensors.map((sensor) => ({
          device_feature_external_id: ids.feature(featureKey(sensor)),
          state: sensor.value,
        })),
      );
    }
    if (wasOnline === false) {
      await gladys.publishSceneEvent(BOILER_REACHABLE_TRIGGER, {
        device: ids.device,
        host: config.host,
      });
    }
    return true;
  } catch (err) {
    logger.warn(`Boiler read failed: ${err.message}`);
    state.online = false;
    state.lastError = err.message;
    if (wasOnline === true) {
      await gladys.publishSceneEvent(BOILER_UNREACHABLE_TRIGGER, {
        device: ids.device,
        host: config.host,
      });
    }
    return false;
  }
}

export const boiler = {
  key: DEVICE_TYPE,

  sceneTriggers: [BOILER_UNREACHABLE_TRIGGER, BOILER_REACHABLE_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  /** Features come from the last read: empty until the boiler answered once. */
  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Guntamatic boiler',
      external_id: ids.device,
      // Gladys polls at most once a minute; the user's slower interval is
      // applied by createPoller.
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: state.sensors.map((sensor) => featureFor(ids, sensor)),
    };
  },

  transport() {
    return state.online === false ? DEVICE_TRANSPORTS.UNREACHABLE : DEVICE_TRANSPORTS.LOCAL;
  },

  actions: {
    async test_connection(gladys, { config }) {
      const sensors = await fetchSensors(config.host);
      return {
        en: `Boiler reachable: ${sensors.length} sensors found.`,
        fr: `Chaudière joignable : ${sensors.length} capteurs trouvés.`,
        de: `Kessel erreichbar: ${sensors.length} Sensoren gefunden.`,
        es: `Caldera accesible: ${sensors.length} sensores encontrados.`,
      };
    },
  },

  async onPoll(gladys, config) {
    await refreshBoiler(gladys, config);
  },
};
