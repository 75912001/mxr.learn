import os from 'node:os';

const WIFI_INTERFACE = /^(?:wi[ -]?fi|wireless|无线|wl(?:an|o|p|s|x))/i;
const PRIVATE_IPV4 = /^(?:10\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.168\.)/;

export function getLanAddresses() {
  const wifiAddresses = new Set();
  const otherAddresses = new Set();

  for (const [name, entries] of Object.entries(os.networkInterfaces())) {
    const addresses = WIFI_INTERFACE.test(name) ? wifiAddresses : otherAddresses;
    for (const entry of entries ?? []) {
      if (entry.family === 'IPv4' && !entry.internal && PRIVATE_IPV4.test(entry.address)) {
        addresses.add(entry.address);
      }
    }
  }

  return Array.from(wifiAddresses.size > 0 ? wifiAddresses : otherAddresses);
}
