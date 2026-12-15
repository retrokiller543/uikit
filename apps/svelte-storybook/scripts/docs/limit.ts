/** Wraps tasks so that at most `max` run at once, started in the order they were asked for. */
export function limit(max: number): <T>(task: () => Promise<T>) => Promise<T> {
	const waiting: (() => void)[] = [];
	let running = 0;

	function release(): void {
		const next = waiting.shift();

		if (next) next();
		else running--;
	}

	return <T>(task: () => Promise<T>) =>
		new Promise<T>((resolve, reject) => {
			const start = () => {
				new Promise<T>((settle) => settle(task())).then(resolve, reject).finally(release);
			};

			if (running < max) {
				running++;
				start();
			} else waiting.push(start);
		});
}
