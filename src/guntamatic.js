// -----------------------------------------------------------------------------
// Local client of the boiler's embedded web interface (no cloud, no account).
//
//   GET http://<host>/daqdesc.cgi  -> what the boiler measures (id, name, unit)
//   GET http://<host>/daqdata.cgi  -> the current values (id, value)
//
// Both answer plain text, one entry per line, fields separated by `;`, a tab
// or `=`. The parsers stay tolerant: available sensors vary by model and
// firmware, and unknown lines are ignored rather than fatal.
// -----------------------------------------------------------------------------

// The boiler reports these placeholders for a sensor that is not fitted.
const NOT_AVAILABLE = [-20, -9];

const REQUEST_TIMEOUT_MS = 10_000;

function splitLines(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(/[;\t=]/).map((part) => part.trim()));
}

/** Parse a number written with a dot or a comma; null when it is not one. */
export function parseNumber(raw) {
  const cleaned = String(raw ?? '')
    .trim()
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return null;
  }
  return Number(cleaned);
}

/** `daqdesc.cgi` -> Map(id -> { name, unit }). */
export function parseDescriptions(text) {
  const descriptions = new Map();
  for (const [id, name, unit = ''] of splitLines(text)) {
    if (id && name) {
      descriptions.set(id, { name, unit });
    }
  }
  return descriptions;
}

/** `daqdata.cgi` -> Map(id -> number). Unavailable and non-numeric entries are dropped. */
export function parseValues(text) {
  const values = new Map();
  for (const [id, raw] of splitLines(text)) {
    const value = parseNumber(raw);
    if (id && value !== null && !NOT_AVAILABLE.includes(value)) {
      values.set(id, value);
    }
  }
  return values;
}

/**
 * Join descriptions and values into the sensors the integration exposes:
 * temperatures (°C) and levels (%). Other units are left out for now.
 * @returns {{ id: string, name: string, unit: string, value: number }[]}
 */
export function buildSensors(descriptions, values) {
  const sensors = [];
  for (const [id, value] of values) {
    const description = descriptions.get(id);
    if (description && ['°C', '%'].includes(description.unit)) {
      sensors.push({ id, name: description.name, unit: description.unit, value });
    }
  }
  return sensors;
}

async function get(host, path, fetchFn) {
  const response = await fetchFn(`http://${host}/${path}`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`The boiler answered HTTP ${response.status} on ${path}`);
  }
  return response.text();
}

/**
 * Read the boiler. Throws when it is unreachable or the host is not set.
 * @returns {Promise<{ id: string, name: string, unit: string, value: number }[]>}
 */
export async function fetchSensors(host, fetchFn = fetch) {
  if (!host) {
    throw new Error('No boiler address configured');
  }
  const [descText, dataText] = await Promise.all([
    get(host, 'daqdesc.cgi', fetchFn),
    get(host, 'daqdata.cgi', fetchFn),
  ]);
  return buildSensors(parseDescriptions(descText), parseValues(dataText));
}
