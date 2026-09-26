import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const [archive] = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json'], { encoding: 'utf8' }));
const files = new Set(archive.files.map(file => file.path));
for (const path of ['package.json', 'LICENSE', 'README.md', 'dist/index.js', 'dist/index.d.ts', 'dist/Chessground.svelte', 'dist/Chessground.svelte.d.ts', 'dist/style.css']) {
	assert(files.has(path), `Missing published file: ${path}`);
}
for (const path of files) {
	assert(!/(^tests\/|\.(test|spec)\.|^src\/|^test-results\/)/.test(path), `Unexpected published file: ${path}`);
}
console.log(`Package contents verified: ${files.size} files, ${archive.size} bytes compressed.`);
