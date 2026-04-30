const { withAppBuildGradle } = require('@expo/config-plugins');

/**
 * Expo Config Plugin to include the root /assets folder in the Android build's assets source set.
 * This is more robust than a direct file copy for EAS Cloud builds.
 */
const withNativeAssets = (config) => {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.language === 'groovy') {
      const searchString = 'android {';
      const replacementString = `android {
    sourceSets {
        main {
            assets.srcDirs += ['../../assets']
        }
    }\n`;

      if (!config.modResults.contents.includes("assets.srcDirs += ['../../assets']")) {
        config.modResults.contents = config.modResults.contents.replace(
          searchString,
          replacementString
        );
        console.log('[withNativeAssets] Injected assets sourceSet into build.gradle');
      }
    } else {
      console.warn('[withNativeAssets] build.gradle is not Groovy, logic might fail.');
    }
    return config;
  });
};

module.exports = withNativeAssets;
