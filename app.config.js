// Everything lives in app.json. This file only adds extra size savings for the
// APK you install directly (the "preview" profile in eas.json sets NAAMJAP_APK=1).
// Play Store builds (AAB) are already split per phone by Google, so they skip this.
module.exports = ({ config }) => {
  if (process.env.NAAMJAP_APK !== '1') return config;

  // NAAMJAP_ARCHS=arm64-v8a makes an even smaller APK for 64-bit phones only.
  const archs = (process.env.NAAMJAP_ARCHS || 'arm64-v8a,armeabi-v7a').split(',');

  const plugins = config.plugins.map((p) => {
    if (!Array.isArray(p) || p[0] !== 'expo-build-properties') return p;
    const [name, opts] = p;
    return [
      name,
      {
        ...opts,
        android: {
          ...opts.android,
          buildArchs: archs,
          // Compress native libraries inside the APK (smaller download).
          useLegacyPackaging: true,
          // Compress the JS bundle too.
          enableBundleCompression: true,
        },
      },
    ];
  });
  return { ...config, plugins };
};
