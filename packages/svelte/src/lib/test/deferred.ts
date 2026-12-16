/** A promise with its settle functions, so a test decides when it settles. */
export type Deferred<Value> = {
	/** The promise. */
	promise: Promise<Value>;
	/** Fulfils the promise. */
	resolve: (value: Value) => void;
	/** Rejects the promise. */
	reject: (reason?: unknown) => void;
};

/** Creates a {@link Deferred}. */
export function deferred<Value>(): Deferred<Value> {
	let resolve!: (value: Value) => void;
	let reject!: (reason?: unknown) => void;
	const promise = new Promise<Value>((done, fail) => {
		resolve = done;
		reject = fail;
	});

	return { promise, resolve, reject };
}
