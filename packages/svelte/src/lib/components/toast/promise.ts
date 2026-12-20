import type {
	Toast,
	ToastDismissReason,
	ToasterStore,
	ToastOptions,
	ToastPromiseMessage,
	ToastPromiseOptions
} from './types.js';

/** What following a promise needs from the store. */
type PromiseHost = {
	/** Nothing is shown on the server. */
	server: boolean;
	/** Opens or reuses a toast. */
	open(options: ToastOptions): Pick<Toast, 'key'>;
	/** The toast with this key. */
	find(key: number): Toast | undefined;
	/** Changes an open toast. */
	patch(key: number, options: ToastOptions): void;
	/** Closes an open toast. */
	close(key: number, reason: ToastDismissReason): void;
};

/** The promise part of a store. */
export type PromiseFollower = {
	/** The store's `promise`. */
	promise: ToasterStore['promise'];
	/** Forgets which call owns the toast with this key. The store calls it when a toast closes. */
	release(key: number): void;
};

function messageOptions<Value>(
	message: ToastPromiseMessage<Value>,
	value: Value
): ToastOptions | undefined {
	const resolved = typeof message === 'function' ? message(value) : message;

	if (typeof resolved !== 'string') return resolved;

	return resolved ? { title: resolved } : undefined;
}

/**
 * Makes the `promise` of a store. The latest call for a toast owns it until it closes, and only the
 * owner changes it. `settle` returns whether the outcome was shown, or on the server whether it had a
 * text; a failure that was not stays unhandled unless the caller handles it.
 */
export function createPromiseFollower(host: PromiseHost): PromiseFollower {
	const owners = new Map<number, symbol>();

	function promise<Result>(
		source: Promise<Result> | (() => Promise<Result>),
		options: ToastPromiseOptions<Result>
	): Promise<Result> {
		const running = typeof source === 'function' ? source() : source;
		const { loading, success, error, ...shared } = options;
		const loadingOptions = typeof loading === 'string' ? { title: loading } : loading;
		const { key } = host.open({ ...shared, ...loadingOptions, loading: true });
		const owner = Symbol();
		const owned = () => (owners.get(key) === owner ? host.find(key) : undefined);

		function dismiss(): false {
			if (owned()) host.close(key, 'api');

			return false;
		}

		function settle<Value>(
			message: ToastPromiseMessage<Value>,
			value: Value,
			variant: 'success' | 'danger'
		): boolean {
			const left: Record<string, unknown> = {};
			let next: ToastOptions | undefined;

			if (host.server) return Boolean(message);

			if (!owned()) return false;

			try {
				next = messageOptions(message, value);
			} catch (failure) {
				dismiss();
				reportError(failure);

				return false;
			}

			const current = owned();

			if (!current || !next) return dismiss();

			for (const [name, given] of Object.entries(loadingOptions ?? {})) {
				if (Object.is(current[name as keyof Toast], given)) {
					left[name] = shared[name as keyof typeof shared];
				}
			}

			host.patch(key, { ...left, variant: shared.variant ?? variant, ...next, loading: false });

			return true;
		}

		if (!host.server) owners.set(key, owner);

		const result = running.then(
			(value) => {
				settle(success, value, 'success');

				return value;
			},
			(reason) => {
				if (settle(error, reason, 'danger')) result.catch(() => {});

				throw reason;
			}
		);

		return result;
	}

	return { promise, release: (key) => void owners.delete(key) };
}
