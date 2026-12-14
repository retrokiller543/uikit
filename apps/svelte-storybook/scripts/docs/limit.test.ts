import { describe, expect, test } from 'vitest';
import { limit } from './limit.ts';

function gate() {
	let open!: () => void;
	const promise = new Promise<void>((resolve) => (open = resolve));

	return { promise, open };
}

describe('limit', () => {
	test('never runs more than max tasks at once', async () => {
		const run = limit(2);
		let active = 0;
		let peak = 0;
		const task = async () => {
			active++;
			peak = Math.max(peak, active);
			await new Promise((resolve) => setTimeout(resolve, 5));
			active--;
		};

		await Promise.all(Array.from({ length: 8 }, () => run(task)));

		expect(peak).toBe(2);
	});

	test('returns results and rethrows errors to the caller', async () => {
		const run = limit(1);

		expect(await run(async () => 'value')).toBe('value');
		await expect(
			run(async () => {
				throw new Error('boom');
			})
		).rejects.toThrow('boom');
	});

	test('frees the slot of a failed task', async () => {
		const run = limit(1);
		const failed = run(async () => {
			throw new Error('boom');
		});
		const next = run(async () => 'after');

		await expect(failed).rejects.toThrow('boom');
		expect(await next).toBe('after');
	});

	test('starts tasks in the order they were asked for', async () => {
		const run = limit(1);
		const first = gate();
		const started: number[] = [];
		const tasks = [first.promise, undefined, undefined].map((wait, index) =>
			run(async () => {
				started.push(index);
				await wait;
			})
		);

		first.open();
		await Promise.all(tasks);

		expect(started).toEqual([0, 1, 2]);
	});
});
