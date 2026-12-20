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
	/** The open toast with this id. */
	findOpen(id?: Toast['id']): Toast | undefined;
	/** Changes an open toast. */
	patch(key: number, options: ToastOptions): void;
	/** Closes an open toast. */
	close(key: number, reason: ToastDismissReason): void;
};

/** The call that owns a toast, with the options it applied last. */
type Owner = { applied: ToastOptions };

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

/** Options that put `base` in place of what was applied, where the toast still has that. */
function takeBack(toast: Toast, applied: ToastOptions, base: ToastOptions = {}): ToastOptions {
	const left: Record<string, unknown> = {};

	for (const [name, given] of Object.entries(applied)) {
		if (Object.is(toast[name as keyof Toast], given)) left[name] = base[name as keyof ToastOptions];
	}

	return left;
}

/**
 * Makes the `promise` of a store. The latest call for a toast owns it until it closes, and only the
 * owner changes it. `settle` returns whether the outcome was shown, or on the server whether it had a
 * text; a failure that was not stays unhandled unless the caller handles it.
 */
export function createPromiseFollower(host: PromiseHost): PromiseFollower {
	const owners = new Map<number, Owner>();

	function promise<Result>(
		source: Promise<Result> | (() => Promise<Result>),
		options: ToastPromiseOptions<Result>
	): Promise<Result> {
		const running = typeof source === 'function' ? source() : source;
		const { loading, success, error, ...shared } = options;
		const loadingOptions = typeof loading === 'string' ? { title: loading } : loading;
		const applied = { variant: undefined, ...shared, ...loadingOptions, loading: true };
		const reused = host.findOpen(applied.id);
		const previous = reused && owners.get(reused.key);
		const { key } = host.open({
			...(previous && takeBack(reused, previous.applied)),
			...applied
		});
		const owner: Owner = { applied };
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

			owner.applied = {
				...takeBack(current, owner.applied, shared),
				variant: shared.variant ?? variant,
				...next,
				loading: false
			};
			host.patch(key, owner.applied);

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
