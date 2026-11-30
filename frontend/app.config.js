// Injeta a chave do Google Maps (exigida pelo react-native-maps no Android) a partir
// da variável de ambiente, para que a chave não fique versionada no app.json.
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    config: {
      ...config.android?.config,
      googleMaps: { apiKey: process.env.GOOGLE_MAPS_API_KEY },
    },
  },
});
