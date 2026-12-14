import { describe, expect, test } from 'vitest';
import { createApi } from './api.ts';
import { memoryHost } from './test-host.ts';

describe('createApi exclude', () => {
	const files = {
		'/virtual/model.ts': `export interface Model {
	/** Reaches Hidden. */
	hidden: Hidden;
}
export type Hidden = { id: string };
export type Plain = { own: number };`,
		'/virtual/model-entry.ts': `export type { Model } from './model.ts';`,
		'/virtual/index.ts': `import type { Model, Plain } from './model.ts';
export type { Model, Plain } from './model.ts';
/** Props using the model. */
export type Props = { model: Model; plain: Plain };`
	};
	const api = createApi({
		entries: [
			{ specifier: 'pkg/model', file: '/virtual/model-entry.ts' },
			{ specifier: 'pkg', file: '/virtual/index.ts' }
		],
		host: memoryHost(files),
		isOwn: (name) => name.startsWith('/virtual/')
	});
	const names = (exclude?: string[]) =>
		api.document({ values: [], types: ['Props'] }, exclude).map((doc) => doc.name);

	test('documents everything reachable by default', () => {
		expect(names()).toEqual(['Props', 'Model', 'Hidden', 'Plain']);
	});

	test('neither documents nor follows the exports of an excluded entry', () => {
		expect(names(['pkg/model'])).toEqual(['Props', 'Plain']);
	});
});
