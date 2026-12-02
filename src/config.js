// Configuration filled in by the user in Gladys (manifest `config_schema`).
// Defaults MUST stay consistent with the `default` values of the manifest.
export const DEFAULT_CONFIG = {
  // IP address or host name of the boiler on the home network.
  host: '',
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 60,
};

/**
 * Accept what users paste: "192.168.1.20", "http://boiler.local/", etc.
 * Keeps only the host (and port).
 */
export function normalizeHost(value) {
  return String(value ?? '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '');
}

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    host: normalizeHost(raw.host),
    poll_frequency: Number.isFinite(frequency) ? frequency : DEFAULT_CONFIG.poll_frequency,
  };
}
