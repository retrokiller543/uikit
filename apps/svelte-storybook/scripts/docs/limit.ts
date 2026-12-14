/** Wraps tasks so that at most `max` run at once, started in the order they were asked for. */
export function limit(max: number): <T>(task: () => Promise<T>) => Promise<T> {
	const waiting: (() => void)[] = [];
	let running = 0;

	return async (task) => {
		if (running >= max) await new Promise<void>((resolve) => waiting.push(resolve));
		else running++;

		try {
			return await task();
		} finally {
			const next = waiting.shift();

			if (next) next();
			else running--;
		}
	};
}
