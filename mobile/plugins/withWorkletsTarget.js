const { withPodfile } = require("expo/config-plugins");

const SNIPPET = `
    # Work around expo-modules-core 58.2.4 missing WORKLETS_STABLE_API_TARGET for react-native-worklets 0.15+
    installer.pods_project.targets.each do |target|
      if target.name == 'ExpoModulesWorkletsAdapter'
        target.build_configurations.each do |config|
          flags = config.build_settings['OTHER_CPLUSPLUSFLAGS'] || '$(inherited)'
          unless flags.include?('WORKLETS_STABLE_API_TARGET')
            config.build_settings['OTHER_CPLUSPLUSFLAGS'] = "#{flags} -DWORKLETS_STABLE_API_TARGET=\\\\\\"0.14.0\\\\\\""
          end
        end
      end
    end`;

module.exports = function withWorkletsTarget(config) {
  return withPodfile(config, (modConfig) => {
    const contents = modConfig.modResults.contents;
    if (contents.includes("WORKLETS_STABLE_API_TARGET")) {
      return modConfig;
    }
    const anchor = "  post_install do |installer|";
    if (!contents.includes(anchor)) {
      return modConfig;
    }
    modConfig.modResults.contents = contents.replace(
      anchor,
      `${anchor}\n${SNIPPET}`
    );
    return modConfig;
  });
};
