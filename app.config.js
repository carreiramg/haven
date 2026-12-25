// Configuração dinâmica: igual ao app.json, exceto a runtimeVersion.
// - Expo Go / pré-visualização: "exposdk:58.0.0" (o Expo Go só abre atualizações com esta runtime).
// - Versão para as lojas (perfil production do EAS): política appVersion, para não misturar com o Expo Go.
module.exports = ({ config }) => ({
  ...config,
  runtimeVersion: process.env.EAS_BUILD_PROFILE === 'production' ? { policy: 'appVersion' } : config.runtimeVersion,
});
