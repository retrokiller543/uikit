// Copies non-TypeScript assets (CSS) from a package's src/ into dist/, keeping their paths, so
// the `import './x.css'` lines tsc leaves in the emitted JS still resolve.
import { cpSync } from 'node:fs';

const [from = 'src', to = 'dist'] = process.argv.slice(2);
cpSync(from, to, {
	recursive: true,
	filter: (path) => !/\.[cm]?tsx?$/.test(path)
});
