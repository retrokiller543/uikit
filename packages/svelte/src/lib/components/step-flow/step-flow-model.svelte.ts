import { tick, untrack } from 'svelte';
import { validateIds } from '../steps/validate.js';
import type {
	StepFlowChangeEvent,
	StepFlowChangeSource,
	StepFlowError,
	StepFlowStep,
	StepFlowStepInfo,
	StepFlowValidation
} from './types.js';

/**
 * Reads every member of the plain objects and arrays in `value`, the values `$state` makes deeply
 * reactive, so a derived that calls it depends on each of them. Nothing is copied; other objects
 * count by identity alone.
 */
function touch(value: unknown, seen = new Set<object>()): void {
	if (typeof value !== 'object' || value === null || seen.has(value)) return;
	if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype) return;

	seen.add(value);
	for (const member of Object.values(value)) touch(member, seen);
}

type StepFlowModelOptions<State extends object, Id extends string> = {
	steps: () => readonly StepFlowStep<State, Id>[];
	state: () => State;
	/** Read once. */
	initialStep: Id | undefined;
	/** The texts a failed validator or completion shows, read when it fails. */
	messages: () => { validationError: string; completionError: string };
	/** Runs native constraint validation on the current panel; false when a control is invalid. */
	validateNative: () => boolean;
	/** Called once the DOM shows the step a navigation moved to. */
	focusStep: (id: Id) => void;
	/** Called once the DOM shows the error. */
	focusError: (error: StepFlowError) => void;
	onstepchange: (event: StepFlowChangeEvent<Id>) => void;
	oncomplete: (state: State) => void | Promise<void>;
};

/**
 * The current step, its eligibility and the navigation of a StepFlow, with one operation in flight
 * at a time. `token` changes with the state (deeply), the steps and the current step; an async
 * validation or completion applies its result only while the token it started under is current,
 * and the error and completion it records last only as long as that token. The current step
 * resolves synchronously, so the server renders the right panel.
 */
export class StepFlowModel<State extends object, Id extends string> {
	readonly steps: readonly StepFlowStep<State, Id>[];
	/** The steps whose `when` accepts the state, in order. */
	readonly eligible: readonly StepFlowStep<State, Id>[];
	/** The requested step while it is eligible, otherwise the first eligible one. */
	readonly current: Id | undefined;
	readonly token: object;
	readonly info: readonly StepFlowStepInfo<Id>[];

	readonly #options: StepFlowModelOptions<State, Id>;
	#requested = $state<Id | undefined>();
	#pending = $state(false);
	#error = $state.raw<{ token: object; value: StepFlowError }>();
	#completed = $state.raw<object>();
	#settled = false;
	#destroyed = false;

	constructor(options: StepFlowModelOptions<State, Id>) {
		this.#options = options;
		this.#requested = options.initialStep;
		this.steps = $derived(validateIds(options.steps(), 'StepFlow'));
		this.eligible = $derived(this.steps.filter((step) => step.when?.(options.state()) ?? true));
		this.current = $derived.by(() => {
			const requested = this.#requested;

			return this.eligible.some((step) => step.id === requested) ? requested : this.eligible[0]?.id;
		});
		this.token = $derived.by(() => {
			touch(options.state());
			void this.steps;
			void this.current;

			return {};
		});
		this.info = $derived.by(() => {
			const index = this.index;

			return this.steps.map((step, position) => {
				const eligible = this.eligible.indexOf(step);

				return {
					id: step.id,
					label: step.label,
					description: step.description,
					index: position,
					count: this.steps.length,
					eligible: eligible >= 0,
					current: step.id === this.current,
					completed: eligible >= 0 && eligible < index
				};
			});
		});

		const initial = options.initialStep;

		if (initial !== undefined && !this.steps.some((step) => step.id === initial)) {
			throw new Error(`StepFlow initialStep "${initial}" does not exist.`);
		}
	}

	/** Position of the current step among the eligible ones; -1 when there is none. */
	get index(): number {
		return this.eligible.findIndex((step) => step.id === this.current);
	}

	get isLast(): boolean {
		return this.index >= 0 && this.index === this.eligible.length - 1;
	}

	get pending(): boolean {
		return this.#pending;
	}

	get error(): StepFlowError | undefined {
		return this.#error?.token === this.token ? this.#error.value : undefined;
	}

	get completed(): boolean {
		return this.#completed === this.token;
	}

	get canPrevious(): boolean {
		return !this.#pending && this.index > 0;
	}

	get canNext(): boolean {
		return !this.#pending && !this.completed && this.current !== undefined;
	}

	/**
	 * Records the resolved current step. Call it from an effect: when the requested step stopped
	 * being eligible, it reports the fallback as an `eligibility` change and returns it, except on
	 * the first call, which settles the initial step quietly.
	 */
	settle(): StepFlowChangeEvent<Id> | undefined {
		const current = this.current;
		const previous = untrack(() => this.#requested);
		const first = !this.#settled;

		this.#settled = true;
		if (current === previous) return undefined;
		this.#requested = current;
		if (first) return undefined;

		const event = { current, previous, source: 'eligibility' as const };

		this.#options.onstepchange(event);

		return event;
	}

	/**
	 * Validates the current step natively, then with its `validate`, and goes to the next eligible
	 * step, or on the last one calls `oncomplete`. Resolves to whether it moved or completed.
	 */
	async next(): Promise<boolean> {
		if (this.#destroyed || !this.canNext || !this.#options.validateNative()) return false;

		const token = this.token;
		const step = this.eligible[this.index]!;
		const following = this.eligible[this.index + 1];

		this.#pending = true;
		try {
			const result = await this.#attempt(
				() => step.validate?.(this.#options.state()) ?? true,
				'validationError'
			);

			if (!this.#live(token)) return false;
			if (result !== true) return this.#fail(result, token);
			if (following) return this.#move(following.id, 'next');

			const completion = await this.#attempt(async () => {
				await this.#options.oncomplete(this.#options.state());

				return true as const;
			}, 'completionError');

			if (!this.#live(token)) return false;
			if (completion !== true) return this.#fail(completion, token);
			this.#error = undefined;
			this.#completed = token;

			return true;
		} finally {
			this.#pending = false;
		}
	}

	/** Goes to the eligible step before the current one, without validating. */
	previous(): boolean {
		if (this.#destroyed || !this.canPrevious) return false;

		return this.#move(this.eligible[this.index - 1]!.id, 'previous');
	}

	/** Goes to an eligible step before the current one, without validating. */
	goTo(id: Id): boolean {
		const target = this.eligible.findIndex((step) => step.id === id);

		if (this.#destroyed || this.#pending || target < 0 || target >= this.index) return false;

		return this.#move(id, 'goTo');
	}

	/** Stops every result still in flight from applying, and every focus move. */
	destroy(): void {
		this.#destroyed = true;
	}

	#live(token: object): boolean {
		return !this.#destroyed && this.token === token;
	}

	async #attempt(
		run: () => StepFlowValidation | Promise<StepFlowValidation>,
		fallback: 'validationError' | 'completionError'
	): Promise<StepFlowValidation> {
		try {
			return await run();
		} catch {
			return { message: this.#options.messages()[fallback] };
		}
	}

	#fail(error: StepFlowError, token: object): false {
		this.#error = { token, value: error };
		void this.#afterUpdate(() => this.error === error && this.#options.focusError(error));

		return false;
	}

	#move(id: Id, source: Exclude<StepFlowChangeSource, 'eligibility'>): true {
		const previous = this.current;

		this.#requested = id;
		this.#options.onstepchange({ current: id, previous, source });
		void this.#afterUpdate(() => this.current === id && this.#options.focusStep(id));

		return true;
	}

	async #afterUpdate(run: () => void): Promise<void> {
		await tick();
		if (!this.#destroyed) run();
	}
}
