// Lets the web build bundle expo-sqlite's WebAssembly file. No effect on Android/iOS.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('wasm');

module.exports = config;
