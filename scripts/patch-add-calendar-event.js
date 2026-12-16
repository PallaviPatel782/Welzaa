const fs = require('fs');
const path = require('path');

const pkgAndroidDir = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-add-calendar-event',
  'android',
);

const buildGradlePath = path.join(pkgAndroidDir, 'build.gradle');
if (fs.existsSync(buildGradlePath)) {
  let gradle = fs.readFileSync(buildGradlePath, 'utf8');
  gradle = gradle.replace(/jcenter\(\)/g, 'mavenCentral()');
  if (!gradle.includes('namespace ')) {
    gradle = gradle.replace(
      /android\s*\{/,
      "android {\n    namespace 'com.vonovak'",
    );
  }
  fs.writeFileSync(buildGradlePath, gradle, 'utf8');
}

const manifestPath = path.join(
  pkgAndroidDir,
  'src',
  'main',
  'AndroidManifest.xml',
);
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  manifest = manifest.replace(/\s*package="com\.vonovak"/g, '');
  fs.writeFileSync(manifestPath, manifest, 'utf8');
}
