import type { Snippet } from 'svelte';
import type {
	Toast,
	ToastDismissReason,
	ToastItemState,
	ToastOptions,
	ToastPromiseMessage,
	ToastPromiseOptions,
	ToasterStore
} from './types.js';

/**
 * What a Toaster needs besides the public store: it runs the timers and finishes a closing
 * toast. Internal: not exported from the package.
 */
export type ToasterInternals = {
	/** Starts closing the open toast with this key: marks it `'closing'` and runs its `ondismiss` once. */
	close(key: number, reason: ToastDismissReason): void;
	/** Removes a toast from the list, once its exit has ended. */
	remove(key: number): void;
	/**
	 * Registers a mounted Toaster, which then removes closing toasts itself. Without one, a closing
	 * toast leaves at once. Returns the function that unregisters it; the last one to go removes
	 * every closing toast.
	 */
	attach(): () => void;
};

type Id = string | number;

let lastKey = 0;
const internalsOf = /* @__PURE__ */ new WeakMap<ToasterStore, ToasterInternals>();

/** The internals of a store made by {@link createToaster}; internal, for the Toaster. */
export function toasterInternals(store: ToasterStore): ToasterInternals {
	const internals = internalsOf.get(store);
	if (!internals) throw new Error('Toaster needs a store made by createToaster().');
	return internals;
}

function messageOptions<Value>(
	message: ToastPromiseMessage<Value>,
	value: Value
): ToastOptions | undefined {
	const resolved = typeof message === 'function' ? message(value) : message;
	return typeof resolved === 'string' ? { title: resolved } : resolved;
}

/** Makes a store for a {@link Toaster}. On the server every call does nothing but return an id. */
export function createToaster(): ToasterStore {
	let list = $state.raw<readonly Toast[]>([]);
	let attached = 0;
	const server = typeof document === 'undefined';

	const find = (key: number) => list.find((toast) => toast.key === key);
	const replace = (toast: Toast) =>
		(list = list.map((item) => (item.key === toast.key ? toast : item)));

	function open(options: ToastOptions): Id {
		const key = ++lastKey;
		const id = options.id ?? `toast-${key}`;
		if (server) return id;

		const existing = list.find((toast) => toast.id === id && toast.state === 'open');
		if (existing) {
			patch(existing.key, options);
			return id;
		}

		list = [...list, { ...options, id, key, state: 'open' }];
		return id;
	}

	/** Changes an open toast and gives it a new object, which restarts its timer. */
	function patch(key: number, options: ToastOptions): void {
		const toast = find(key);
		if (toast?.state !== 'open') return;
		const { id: _id, ...rest } = options;
		replace({ ...toast, ...rest });
	}

	function close(key: number, reason: ToastDismissReason): void {
		const toast = find(key);
		if (toast?.state !== 'open') return;

		const closing: Toast = { ...toast, state: 'closing' };
		replace(closing);
		if (attached === 0) remove(key);

		try {
			toast.ondismiss?.({ toast: closing, reason });
		} catch (error) {
			reportError(error);
		}
	}

	function remove(key: number): void {
		list = list.filter((toast) => toast.key !== key);
	}

	function attach(): () => void {
		attached++;
		let attachedHere = true;

		return () => {
			if (!attachedHere) return;
			attachedHere = false;
			if (--attached === 0) list = list.filter((toast) => toast.state === 'open');
		};
	}

	function typed(variant: ToastOptions['variant'], extra?: ToastOptions) {
		return (title: string, options?: ToastOptions) =>
			open({ variant, ...extra, ...options, title });
	}

	function promise<Result>(
		source: Promise<Result> | (() => Promise<Result>),
		options: ToastPromiseOptions<Result>
	): Promise<Result> {
		const running = typeof source === 'function' ? source() : source;
		const { loading, success, error, ...shared } = options;
		const loadingOptions = typeof loading === 'string' ? { title: loading } : loading;
		const id = open({ ...shared, ...loadingOptions, loading: true });
		const key = list.find((toast) => toast.id === id && toast.state === 'open')?.key;

		function settle<Value>(
			message: ToastPromiseMessage<Value>,
			value: Value,
			variant: 'success' | 'danger'
		) {
			if (key === undefined || find(key)?.state !== 'open') return;

			try {
				const next = messageOptions(message, value);
				if (next) patch(key, { variant, ...shared, ...next, loading: false });
				else close(key, 'api');
			} catch (failure) {
				close(key, 'api');
				reportError(failure);
			}
		}

		running.then(
			(value) => settle(success, value, 'success'),
			(reason) => settle(error, reason, 'danger')
		);

		return running;
	}

	const store = Object.assign(typed(undefined), {
		success: typed('success'),
		info: typed('info'),
		warning: typed('warning'),
		error: typed('danger'),
		loading: typed(undefined, { loading: true }),
		custom: (content: Snippet<[ToastItemState]>, options?: ToastOptions) =>
			open({ ...options, content }),
		update(id: Id, options: ToastOptions) {
			const toast = list.find((item) => item.id === id && item.state === 'open');
			if (toast) patch(toast.key, options);
		},
		dismiss(id?: Id) {
			for (const toast of list) if (id === undefined || toast.id === id) close(toast.key, 'api');
		},
		promise
	});

	Object.defineProperty(store, 'toasts', { get: () => list, enumerable: true });
	internalsOf.set(store as ToasterStore, { close, remove, attach });

	return store as ToasterStore;
}

/** The shared store. Make more with `createToaster()` for a second place on screen. */
export const toast: ToasterStore = /* @__PURE__ */ createToaster();
