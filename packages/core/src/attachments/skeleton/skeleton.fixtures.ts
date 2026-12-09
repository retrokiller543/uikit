// Shared by the skeleton test files; excluded from the build.

export function cleanup(result: void | (() => void)): void {
	if (typeof result === 'function') result();
}

export function deferred<T>() {
	let resolve!: (value: T | PromiseLike<T>) => void;
	let reject!: (reason?: unknown) => void;
	const promise = new Promise<T>((resolvePromise, rejectPromise) => {
		resolve = resolvePromise;
		reject = rejectPromise;
	});

	return { promise, resolve, reject };
}

export function fixture(): HTMLDivElement {
	const root = document.createElement('div');
	root.innerHTML = `
		<header><h2>Account overview</h2><p>Available balance</p></header>
		<section>
			<strong>$12,480.32</strong>
			<button type="button"><span>Transfer funds</span></button>
			<input value="Everyday account" />
		</section>
		<footer data-ui-skeleton-ignore><span>Live status</span></footer>
	`;
	document.body.append(root);

	return root;
}
