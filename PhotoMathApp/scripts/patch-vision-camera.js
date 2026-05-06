const fs = require('fs');
const path = require('path');

const targetFile = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native-vision-camera',
  'android',
  'src',
  'main',
  'java',
  'com',
  'mrousavy',
  'camera',
  'core',
  'CameraSession.kt'
);

const brokenSnippet = `  internal val lifecycleRegistry = LifecycleRegistry(this)
  internal var recording: Recording? = null`;

const fixedSnippet = `  internal val lifecycleRegistry = LifecycleRegistry(this)
  override val lifecycle: Lifecycle
    get() = lifecycleRegistry
  internal var recording: Recording? = null`;

const brokenOverride = `  override fun getLifecycle(): Lifecycle = lifecycleRegistry

`;

if (!fs.existsSync(targetFile)) {
  process.exit(0);
}

let content = fs.readFileSync(targetFile, 'utf8');

if (content.includes('override val lifecycle: Lifecycle')) {
  process.exit(0);
}

if (!content.includes(brokenSnippet) || !content.includes(brokenOverride)) {
  console.warn('VisionCamera postinstall patch skipped: expected source layout not found.');
  process.exit(0);
}

content = content.replace(brokenSnippet, fixedSnippet);
content = content.replace(brokenOverride, '');

fs.writeFileSync(targetFile, content);
console.log('Applied VisionCamera lifecycle compatibility patch.');
