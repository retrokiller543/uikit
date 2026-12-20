import { untrack, type Snippet } from 'svelte';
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

const generatedId = (key: number) => `ui-toast-${key}`;

function messageOptions<Value>(
	message: ToastPromiseMessage<Value>,
	value: Value
): ToastOptions | undefined {
	const resolved = typeof message === 'function' ? message(value) : message;
	if (typeof resolved !== 'string') return resolved;

	return resolved ? { title: resolved } : undefined;
}

/** Makes a store for a {@link Toaster}. On the server every call does nothing but return an id. */
export function createToaster(): ToasterStore {
	let list = $state.raw<readonly Toast[]>([]);
	let attached = 0;
	const owners = new Map<number, symbol>();
	const server = typeof document === 'undefined';

	const find = (key: number) => list.find((toast) => toast.key === key);
	const replace = (toast: Toast) =>
		(list = list.map((item) => (item.key === toast.key ? toast : item)));

	function open(options: ToastOptions): Id {
		return untrack(() => openTracked(options));
	}

	function openTracked(options: ToastOptions): Id {
		const isTaken = (id: Id) => list.some((toast) => toast.id === id);
		let key = ++lastKey;

		while (options.id === undefined && isTaken(generatedId(key))) key = ++lastKey;

		const id = options.id ?? generatedId(key);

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
		untrack(() => patchTracked(key, options));
	}

	function patchTracked(key: number, options: ToastOptions): void {
		const toast = find(key);
		if (toast?.state !== 'open') return;
		const { id: _id, ...rest } = options;
		replace({ ...toast, ...rest });
	}

	function close(key: number, reason: ToastDismissReason): void {
		untrack(() => closeTracked(key, reason));
	}

	function closeTracked(key: number, reason: ToastDismissReason): void {
		const toast = find(key);
		if (toast?.state !== 'open') return;

		const closing: Toast = { ...toast, state: 'closing' };
		replace(closing);
		owners.delete(key);
		if (attached === 0) remove(key);

		try {
			toast.ondismiss?.({ toast: closing, reason });
		} catch (error) {
			reportError(error);
		}
	}

	function remove(key: number): void {
		untrack(() => (list = list.filter((toast) => toast.key !== key)));
	}

	function attach(): () => void {
		attached++;
		let attachedHere = true;

		return () => {
			if (!attachedHere) return;
			attachedHere = false;
			if (--attached === 0) untrack(() => (list = list.filter((toast) => toast.state === 'open')));
		};
	}

	/** A call that opens or reuses a toast shows it as not loading, unless the options say otherwise. */
	function typed(variant: ToastOptions['variant'], extra?: ToastOptions) {
		return (title: string, options?: ToastOptions) =>
			open({ variant, loading: false, ...extra, ...options, title });
	}

	function promise<Result>(
		source: Promise<Result> | (() => Promise<Result>),
		options: ToastPromiseOptions<Result>
	): Promise<Result> {
		const running = typeof source === 'function' ? source() : source;
		const { loading, success, error, ...shared } = options;
		const loadingOptions = typeof loading === 'string' ? { title: loading } : loading;
		const id = open({ ...shared, ...loadingOptions, loading: true });
		const key = untrack(() => list.find((toast) => toast.id === id && toast.state === 'open')?.key);

		const owner = Symbol();

		if (key !== undefined) owners.set(key, owner);

		function owned(): Toast | undefined {
			return key !== undefined && owners.get(key) === owner ? find(key) : undefined;
		}

		function dismissOwned(): void {
			const current = owned();

			if (current) close(current.key, 'api');
		}

		function settle<Value>(
			message: ToastPromiseMessage<Value>,
			value: Value,
			variant: 'success' | 'danger'
		): boolean {
			if (server) return Boolean(message);
			if (!owned()) return false;

			let next: ToastOptions | undefined;

			try {
				next = messageOptions(message, value);
			} catch (failure) {
				dismissOwned();
				reportError(failure);

				return false;
			}

			const current = owned();

			if (!current || !next) {
				dismissOwned();

				return false;
			}

			const left: Record<string, unknown> = {};

			for (const [name, given] of Object.entries(loadingOptions ?? {}))
				if (Object.is(current[name as keyof Toast], given))
					left[name] = shared[name as keyof typeof shared];

			patch(current.key, {
				...left,
				variant: shared.variant ?? variant,
				...next,
				loading: false
			});

			return true;
		}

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

	const store = Object.assign(typed(undefined), {
		success: typed('success'),
		info: typed('info'),
		warning: typed('warning'),
		error: typed('danger'),
		loading: typed(undefined, { loading: true }),
		custom: (content: Snippet<[ToastItemState]>, options?: ToastOptions) =>
			open({ loading: false, ...options, content }),
		update(id: Id, options: ToastOptions) {
			untrack(() => {
				const toast = list.find((item) => item.id === id && item.state === 'open');
				if (toast) patch(toast.key, options);
			});
		},
		dismiss(id?: Id) {
			untrack(() => {
				for (const toast of list) if (id === undefined || toast.id === id) close(toast.key, 'api');
			});
		},
		promise
	});

	Object.defineProperty(store, 'toasts', { get: () => list, enumerable: true });
	internalsOf.set(store as ToasterStore, { close, remove, attach });

	return store as ToasterStore;
}

/** The shared store. Make more with `createToaster()` for a second place on screen. */
export const toast: ToasterStore = /* @__PURE__ */ createToaster();
