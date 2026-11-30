// Keep MapLibre's ES module worker and its relative imports together on web.
const fs = require('node:fs');
const path = require('node:path');
const source = path.dirname(require.resolve('maplibre-gl/package.json'));
const target = path.join(__dirname, '../public/maplibre');
fs.mkdirSync(target, {recursive:true});
fs.copyFileSync(path.join(source,'LICENSE.txt'),path.join(target,'LICENSE.txt'));
for (const name of ['maplibre-gl.mjs','maplibre-gl-shared.mjs','maplibre-gl-worker.mjs']) {
 fs.copyFileSync(path.join(source,'dist',name),path.join(target,name));
}
