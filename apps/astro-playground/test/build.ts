import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TestProject } from 'vitest/node';
import { buildInto } from './site.js';

declare module 'vitest' {
	interface ProvidedContext {
		/** The directory with the playground as built for this test run. */
		site: string;
	}
}

/** Builds the playground once for all test files, and returns what removes it again. */
export default async function setup(project: TestProject): Promise<() => Promise<void>> {
	const outDir = await mkdtemp(join(tmpdir(), 'astro-playground-'));
	const remove = () => rm(outDir, { recursive: true, force: true });

	try {
		await buildInto(outDir);
	} catch (error) {
		await remove();
		throw error;
	}

	project.provide('site', outDir);

	return remove;
}
