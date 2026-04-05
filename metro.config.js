const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add 'md' to the list of asset extensions so the bundler can load Markdown files
config.resolver.assetExts.push('md');

module.exports = config;
