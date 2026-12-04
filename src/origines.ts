// Adresses autorisées à appeler l'API (HTTP et WebSocket) :
// ionic serve dans le navigateur, et l'appli installée via Capacitor (Android / iOS)
export const ORIGINES_AUTORISEES = [
  'http://localhost:8100',
  'capacitor://localhost',
  'http://localhost',
  'https://localhost',
];
