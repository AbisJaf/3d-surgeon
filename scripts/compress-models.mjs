import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const modelsDir = path.join(rootDir, 'public', 'models');

if (!fs.existsSync(modelsDir)) {
  console.log('No public/models directory found.');
  process.exit(0);
}

const glbFiles = fs
  .readdirSync(modelsDir)
  .filter((name) => name.toLowerCase().endsWith('.glb') && !name.endsWith('.tmp.glb'));

if (glbFiles.length === 0) {
  console.log('No .glb files found in public/models/.');
  process.exit(0);
}

const binExt = process.platform === 'win32' ? '.cmd' : '';
const gltfTransformBin = path.join(rootDir, 'node_modules', '.bin', `gltf-transform${binExt}`);

if (!fs.existsSync(gltfTransformBin)) {
  console.error('Missing @gltf-transform/cli binary. Run npm install first.');
  process.exit(1);
}

for (const file of glbFiles) {
  const inputPath = path.join(modelsDir, file);
  const tempPath = path.join(modelsDir, `${file}.tmp.glb`);
  const beforeSize = fs.statSync(inputPath).size;

  console.log(`Optimizing & Draco-compressing ${file}...`);
  execFileSync(
    gltfTransformBin,
    ['optimize', inputPath, tempPath, '--compress', 'draco', '--texture-compress', 'webp'],
    { stdio: 'inherit', shell: process.platform === 'win32' }
  );

  fs.renameSync(tempPath, inputPath);
  const afterSize = fs.statSync(inputPath).size;
  const savedPct = (((beforeSize - afterSize) / beforeSize) * 100).toFixed(1);
  console.log(`Compressed ${file}: ${(beforeSize / 1024).toFixed(1)} KB -> ${(afterSize / 1024).toFixed(1)} KB (${savedPct}% saved)`);
}
