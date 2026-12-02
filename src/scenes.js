// Scene actions (manifest `scene_actions`), keyed by the manifest `key`.
// Throwing fails this action only; outputs are scalars declared in the manifest.

import { createLogger } from '@gladysassistant/integration-sdk';
import { boilerState, refreshBoiler } from './devices/boiler.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the boiler now instead of waiting for the next poll. Not a failure
  // when it is unreachable: the scene author gates on the `reachable` output.
  async refresh_boiler(gladys, { config }) {
    logger.info('Scene action refresh_boiler');
    const reachable = await refreshBoiler(gladys, config);
    return { reachable, sensors: boilerState().sensors.length };
  },
};
