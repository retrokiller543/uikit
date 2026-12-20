import { untrack, type Snippet } from 'svelte';
import { createPromiseFollower } from './promise.js';
import type {
	Toast,
	ToastDismissReason,
	ToasterStore,
	ToastItemState,
	ToastOptions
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

	if (!internals) throw new TypeError('Toaster needs a store made by createToaster().');

	return internals;
}

/** Makes a function whose reads no effect depends on, so that calling the store in one is safe. */
function untracked<Args extends unknown[], Result>(
	run: (...args: Args) => Result
): (...args: Args) => Result {
	return (...args) => untrack(() => run(...args));
}

/**
 * Makes a store for a {@link Toaster}. On the server every call does nothing but return an id.
 *
 * Every change gives a toast a new object, which restarts its timer. A call that opens or reuses a
 * toast shows it as not loading, unless its options say otherwise.
 */
export function createToaster(): ToasterStore {
	let list = $state.raw<readonly Toast[]>([]);
	let attached = 0;
	const server = typeof document === 'undefined';

	const find = (key: number) => list.find((toast) => toast.key === key);
	const findOpen = untracked((id?: Id) =>
		list.find((toast) => toast.id === id && toast.state === 'open')
	);
	const replace = (toast: Toast) =>
		(list = list.map((item) => (item.key === toast.key ? toast : item)));

	function freeId(): string {
		let id: string;

		do id = `ui-toast-${++lastKey}`;
		while (list.some((toast) => toast.id === id));

		return id;
	}

	function patch(key: number, { id: _id, ...options }: ToastOptions): void {
		const toast = find(key);

		if (toast?.state === 'open') replace({ ...toast, ...options });
	}

	const open = untracked((options: ToastOptions): Pick<Toast, 'id' | 'key'> => {
		const id = options.id ?? freeId();
		const existing = findOpen(id);

		if (existing) {
			patch(existing.key, options);

			return existing;
		}

		const toast: Toast = { ...options, id, key: ++lastKey, state: 'open' };

		if (!server) list = [...list, toast];

		return toast;
	});

	const remove = untracked((key: number) => {
		list = list.filter((toast) => toast.key !== key);
	});

	const close = untracked((key: number, reason: ToastDismissReason) => {
		const toast = find(key);

		if (toast?.state !== 'open') return;

		const closing: Toast = { ...toast, state: 'closing' };

		replace(closing);
		release(key);

		if (attached === 0) remove(key);

		try {
			toast.ondismiss?.({ toast: closing, reason });
		} catch (error) {
			reportError(error);
		}
	});

	const { promise, release } = createPromiseFollower({
		server,
		open,
		find,
		findOpen,
		patch,
		close
	});

	const detach = untracked(() => {
		if (--attached === 0) list = list.filter((toast) => toast.state === 'open');
	});

	function attach(): () => void {
		let attachedHere = true;

		attached++;

		return () => {
			if (attachedHere) detach();

			attachedHere = false;
		};
	}

	function typed(variant: ToastOptions['variant'], extra?: ToastOptions) {
		return (title: string, options?: ToastOptions) =>
			open({ variant, loading: false, ...extra, ...options, title }).id;
	}

	const store = Object.assign(typed(undefined), {
		success: typed('success'),
		info: typed('info'),
		warning: typed('warning'),
		error: typed('danger'),
		loading: typed(undefined, { loading: true }),
		custom: (content: Snippet<[ToastItemState]>, options?: ToastOptions) =>
			open({ loading: false, ...options, content }).id,
		update: untracked((id: Id, options: ToastOptions) => {
			const toast = findOpen(id);

			if (toast) patch(toast.key, options);
		}),
		dismiss: untracked((id?: Id) => {
			for (const toast of list) if (id === undefined || toast.id === id) close(toast.key, 'api');
		}),
		promise
	});

	Object.defineProperty(store, 'toasts', { get: () => list, enumerable: true });
	internalsOf.set(store as ToasterStore, { close, remove, attach });

	return store as ToasterStore;
}

/** The shared store. Make more with `createToaster()` for a second place on screen. */
export const toast: ToasterStore = /* @__PURE__ */ createToaster();
