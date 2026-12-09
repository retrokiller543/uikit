// Ship-cost gate. Bundles every runtime export of every public package entry on its own, the way
// an app importing just that name would, and checks its minified + brotli size against
// size-budget.json. Also fails when a shipped package declares runtime dependencies.
//
//   node scripts/size.mjs           check
//   node scripts/size.mjs --update  rewrite budgets to current sizes (+ headroom)

import { readFile, writeFile } from 'node:fs/promises';
import { brotliCompressSync, constants } from 'node:zlib';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build } from 'vite';

const BUDGET_FILE = new URL('../size-budget.json', import.meta.url);
const PACKAGES = ['core', 'svelte'];
// The kit's own packages may depend on each other; everything else must be an optional peer.
const KIT_PACKAGE = /^@tosic\/uikit-/;
const HEADROOM = 1.05;
const update = process.argv.includes('--update');

const VIRTUAL = 'virtual:size-entry';
const RESOLVED = '\0size-entry';

async function bundle(source, external) {
	const output = await build({
		configFile: false,
		logLevel: 'silent',
		root: new URL('..', import.meta.url).pathname,
		plugins: [
			svelte({ configFile: false, compilerOptions: { experimental: { async: true } } }),
			{
				name: 'size-entry',
				resolveId: (id) => (id.endsWith(VIRTUAL) ? RESOLVED : null),
				load: (id) => (id === RESOLVED ? source : null)
			}
		],
		build: {
			write: false,
			minify: true,
			lib: { entry: VIRTUAL, formats: ['es'], fileName: 'entry' },
			rolldownOptions: { external }
		}
	});
	const chunks = (Array.isArray(output) ? output : [output]).flatMap((o) => o.output);
	// JS plus any CSS the export pulls in: both ship to the app.
	const code = chunks
		.map((c) => (c.type === 'chunk' ? c.code : c.fileName.endsWith('.css') ? c.source : ''))
		.join('\n');
	const exports = chunks.flatMap((c) => (c.type === 'chunk' && c.isEntry ? c.exports : []));
	const brotli = brotliCompressSync(code, {
		params: { [constants.BROTLI_PARAM_QUALITY]: 11 }
	}).length;
	return { brotli, exports };
}

const failures = [];
const measured = {};
const budgets = JSON.parse(await readFile(BUDGET_FILE, 'utf8').catch(() => '{}'));

for (const dir of PACKAGES) {
	const manifest = JSON.parse(
		await readFile(new URL(`../packages/${dir}/package.json`, import.meta.url), 'utf8')
	);
	const thirdParty = Object.keys(manifest.dependencies ?? {}).filter((d) => !KIT_PACKAGE.test(d));
	if (thirdParty.length > 0) {
		failures.push(`${manifest.name} depends on ${thirdParty.join(', ')}; use optional peers`);
	}
	const peers = Object.keys(manifest.peerDependencies ?? {});
	const external = (id) => peers.some((peer) => id === peer || id.startsWith(`${peer}/`));

	for (const subpath of Object.keys(manifest.exports)) {
		const target = manifest.exports[subpath];
		const source = typeof target === 'string' ? target : (target.svelte ?? target.default);
		const file = new URL(`../packages/${dir}/${source}`, import.meta.url).pathname;
		const { exports } = await bundle(`export * from '${file}';`, external);
		for (const name of exports.sort()) {
			// One budget per name: the largest size across every entry that exports it, so a barrel
			// that stops tree-shaking cleanly shows up as growth.
			const key = `${manifest.name} ${name}`;
			const { brotli } = await bundle(`export { ${name} } from '${file}';`, external);
			measured[key] = Math.max(measured[key] ?? 0, brotli);
		}
	}
}

if (update) {
	const next = Object.fromEntries(
		Object.entries(measured).map(([key, size]) => [key, Math.ceil((size * HEADROOM) / 10) * 10])
	);
	await writeFile(BUDGET_FILE, JSON.stringify(next, null, '\t') + '\n');
	console.log(`size: wrote ${Object.keys(next).length} budgets`);
} else {
	for (const [key, size] of Object.entries(measured)) {
		const budget = budgets[key];
		if (budget === undefined) failures.push(`${key}: ${size} B, no budget (run just size-update)`);
		else if (size > budget) failures.push(`${key}: ${size} B > budget ${budget} B`);
	}
	for (const key of Object.keys(budgets)) {
		if (!(key in measured)) failures.push(`${key}: budgeted but no longer exported`);
	}
}

const width = Math.max(...Object.keys(measured).map((k) => k.length));
for (const [key, size] of Object.entries(measured)) {
	console.log(`${key.padEnd(width)}  ${String(size).padStart(6)} B  / ${budgets[key] ?? '-'}`);
}
if (failures.length > 0) {
	console.error('\nsize: ' + failures.join('\nsize: '));
	process.exit(1);
}
