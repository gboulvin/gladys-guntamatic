// Dashboard widget: connection status, live temperatures and a refresh button.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { boiler, boilerState, refreshBoiler } from './devices/boiler.js';

const logger = createLogger({ name: 'widgets' });

export const BOILER_STATUS_WIDGET = 'boiler_status';

const REFRESH_ACTION = 'refresh';

// Live tiles are capped: the widget content has a budget.
const MAX_TILES = 6;

function connectionStatus() {
  const { online } = boilerState();
  if (online === true) {
    return {
      value: { en: 'Reachable', fr: 'Joignable', de: 'Erreichbar', es: 'Accesible' },
      color: WIDGET_COLORS.SUCCESS,
    };
  }
  if (online === false) {
    return {
      value: { en: 'Unreachable', fr: 'Injoignable', de: 'Nicht erreichbar', es: 'Inaccesible' },
      color: WIDGET_COLORS.DANGER,
    };
  }
  return {
    value: { en: 'Unknown', fr: 'Inconnu', de: 'Unbekannt', es: 'Desconocido' },
    color: WIDGET_COLORS.NEUTRAL,
  };
}

export const WIDGETS = {
  [BOILER_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${BOILER_STATUS_WIDGET}`);
      const { features } = boiler.buildDevice(gladys, config);
      return {
        ttl_seconds: 60,
        components: [
          ...features.slice(0, MAX_TILES).map((feature) => ({
            type: 'value',
            label: feature.name.slice(0, 24),
            icon: 'thermometer',
            device_feature: feature.external_id,
          })),
          {
            type: 'status',
            items: [
              {
                label: { en: 'Connection', fr: 'Connexion', de: 'Verbindung', es: 'Conexión' },
                icon: 'wifi',
                ...connectionStatus(),
              },
            ],
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: REFRESH_ACTION, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${BOILER_STATUS_WIDGET}.${actionKey}`);
      if (actionKey !== REFRESH_ACTION) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      const reachable = await refreshBoiler(gladys, config);
      return reachable
        ? {
            en: 'Boiler refreshed.',
            fr: 'Chaudière rafraîchie.',
            de: 'Kessel aktualisiert.',
            es: 'Caldera actualizada.',
          }
        : {
            en: 'The boiler does not answer.',
            fr: 'La chaudière ne répond pas.',
            de: 'Der Kessel antwortet nicht.',
            es: 'La caldera no responde.',
          };
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
