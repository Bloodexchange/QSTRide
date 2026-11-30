const { withGradleProperties } = require('expo/config-plugins');

// Node writes UTF-8. JDK 17 on Windows otherwise decodes autolinking paths
// using the system code page, breaking paths containing non-ASCII characters.
module.exports = config => withGradleProperties(config, config => {
  const args = config.modResults.find(p => p.type === 'property' && p.key === 'org.gradle.jvmargs');
  if (args && !args.value.includes('-Dfile.encoding=')) args.value += ' -Dfile.encoding=UTF-8';
  return config;
});
