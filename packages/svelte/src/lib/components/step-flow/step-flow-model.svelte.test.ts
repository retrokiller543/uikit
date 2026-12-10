import { flushSync, tick } from 'svelte';
import { afterEach, expect, test, vi } from 'vitest';
import { StepFlowModel } from './step-flow-model.svelte.js';
import type { StepFlowStep, StepFlowValidation } from './types.js';

type State = { extra: boolean; profile: { name: string } };
type Step = Omit<StepFlowStep<State>, 'content'>;

const content = (() => {}) as unknown as StepFlowStep<State>['content'];
let cleanups: (() => void)[] = [];

afterEach(() => {
	cleanups.forEach((cleanup) => cleanup());
	cleanups = [];
});

function deferred<T>() {
	let resolve!: (value: T) => void;
	let reject!: (reason?: unknown) => void;
	const promise = new Promise<T>((done, fail) => {
		resolve = done;
		reject = fail;
	});

	return { promise, resolve, reject };
}

function setup(
	initialSteps: Step[] = [
		{ id: 'one', label: 'One' },
		{ id: 'two', label: 'Two' }
	],
	initialStep?: string
) {
	let state = $state<State>({ extra: false, profile: { name: '' } });
	let steps = $state.raw(initialSteps.map((step) => ({ ...step, content })));
	const messages = { validationError: 'Unable to validate', completionError: 'Unable to complete' };
	const native = { valid: true };
	const spies = {
		focusStep: vi.fn(),
		focusError: vi.fn(),
		onstepchange: vi.fn(),
		oncomplete: vi.fn<(state: State) => void | Promise<void>>()
	};
	let model!: StepFlowModel<State, string>;

	cleanups.push(
		$effect.root(() => {
			model = new StepFlowModel<State, string>({
				steps: () => steps,
				state: () => state,
				initialStep,
				messages: () => messages,
				validateNative: () => native.valid,
				...spies
			});
			$effect.pre(() => void model.settle());

			return () => model.destroy();
		})
	);
	flushSync();

	return {
		model,
		native,
		messages,
		...spies,
		get state() {
			return state;
		},
		setState(next: State) {
			state = next;
			flushSync();
		},
		setSteps(next: Step[]) {
			steps = next.map((step) => ({ ...step, content }));
			flushSync();
		}
	};
}

test('rejects blank and duplicate ids and an unknown initial step', () => {
	expect(() => setup([{ id: ' ', label: 'Blank' }])).toThrow(
		'StepFlow step at index 0 must have a non-empty id.'
	);
	expect(() =>
		setup([
			{ id: 'one', label: 'One' },
			{ id: 'one', label: 'Again' }
		])
	).toThrow('StepFlow step id "one" must be unique.');
	expect(() => setup(undefined, 'missing')).toThrow(
		'StepFlow initialStep "missing" does not exist.'
	);
});

test('starts on the initial step, or quietly on the first eligible one', () => {
	expect(setup(undefined, 'two').model.current).toBe('two');

	const hidden = setup([
		{ id: 'one', label: 'One', when: () => false },
		{ id: 'two', label: 'Two' }
	]);

	expect(hidden.model.current).toBe('two');
	expect(hidden.onstepchange).not.toHaveBeenCalled();
	expect(setup([]).model.current).toBeUndefined();
	expect(setup([]).model.canNext).toBe(false);
});

test('goes forward over ineligible steps, back without validating, and only back with goTo', async () => {
	const validate = vi.fn((): StepFlowValidation => true);
	const flow = setup([
		{ id: 'one', label: 'One' },
		{ id: 'hidden', label: 'Hidden', when: (state) => state.extra },
		{ id: 'three', label: 'Three', validate }
	]);

	expect(await flow.model.next()).toBe(true);
	expect(flow.model.current).toBe('three');
	expect(flow.onstepchange).toHaveBeenLastCalledWith({
		current: 'three',
		previous: 'one',
		source: 'next'
	});
	await tick();
	expect(flow.focusStep).toHaveBeenCalledWith('three');
	expect(flow.model.goTo('three')).toBe(false);
	expect(flow.model.goTo('hidden')).toBe(false);
	expect(flow.model.goTo('one')).toBe(true);
	expect(flow.onstepchange).toHaveBeenLastCalledWith({
		current: 'one',
		previous: 'three',
		source: 'goTo'
	});
	expect(flow.model.previous()).toBe(false);
	await flow.model.next();
	expect(flow.model.previous()).toBe(true);
	expect(flow.onstepchange).toHaveBeenLastCalledWith({
		current: 'one',
		previous: 'three',
		source: 'previous'
	});
	expect(validate).not.toHaveBeenCalled();
});

test('runs native validation before the step’s own and keeps the step when either fails', async () => {
	const validate = vi.fn((): StepFlowValidation => ({ message: 'Enter a name', focusId: 'name' }));
	const flow = setup([
		{ id: 'one', label: 'One', validate },
		{ id: 'two', label: 'Two' }
	]);

	flow.native.valid = false;
	expect(await flow.model.next()).toBe(false);
	expect(validate).not.toHaveBeenCalled();

	flow.native.valid = true;
	expect(await flow.model.next()).toBe(false);
	expect(flow.model.current).toBe('one');
	expect(flow.model.error).toEqual({ message: 'Enter a name', focusId: 'name' });
	await tick();
	expect(flow.focusError).toHaveBeenCalledWith({ message: 'Enter a name', focusId: 'name' });

	flow.setState({ ...flow.state, extra: true });
	expect(flow.model.error).toBeUndefined();
});

test('turns a throwing validator into the current validation text and lets the user retry', async () => {
	const validate = vi
		.fn<() => StepFlowValidation>()
		.mockImplementationOnce(() => {
			throw new Error('network');
		})
		.mockReturnValueOnce(true);
	const flow = setup([
		{ id: 'one', label: 'One', validate },
		{ id: 'two', label: 'Two' }
	]);

	flow.messages.validationError = 'Try again';
	expect(await flow.model.next()).toBe(false);
	expect(flow.model.error).toEqual({ message: 'Try again' });
	expect(await flow.model.next()).toBe(true);
	expect(flow.model.error).toBeUndefined();
});

test('completes once, and retries a rejected completion', async () => {
	const completion = deferred<void>();
	const flow = setup([{ id: 'one', label: 'One' }]);

	flow.oncomplete.mockReturnValueOnce(completion.promise).mockResolvedValueOnce(undefined);

	const finishing = flow.model.next();

	expect(flow.model.pending).toBe(true);
	expect(flow.model.canNext).toBe(false);
	completion.reject(new Error('offline'));
	expect(await finishing).toBe(false);
	expect(flow.model.error).toEqual({ message: 'Unable to complete' });
	expect(flow.model.completed).toBe(false);
	expect(await flow.model.next()).toBe(true);
	expect(flow.model.completed).toBe(true);
	expect(await flow.model.next()).toBe(false);
	expect(flow.oncomplete).toHaveBeenCalledTimes(2);
	expect(flow.oncomplete).toHaveBeenCalledWith(flow.state);

	flow.setState({ ...flow.state, extra: true });
	expect(flow.model.completed).toBe(false);
});

test('runs one operation at a time and drops a result made stale by a nested state change', async () => {
	const validation = deferred<StepFlowValidation>();
	const validate = vi
		.fn<() => StepFlowValidation | Promise<StepFlowValidation>>()
		.mockReturnValueOnce(validation.promise)
		.mockReturnValue(true);
	const flow = setup([
		{ id: 'one', label: 'One', validate },
		{ id: 'two', label: 'Two' }
	]);

	const advancing = flow.model.next();

	expect(await flow.model.next()).toBe(false);
	for (let round = 0; round < 5; round += 1) {
		flow.state.profile.name += 'x';
		flushSync();
		expect(await flow.model.next()).toBe(false);
	}
	expect(flow.model.goTo('one')).toBe(false);
	expect(flow.model.pending).toBe(true);
	validation.resolve(true);
	expect(await advancing).toBe(false);
	expect(flow.model.current).toBe('one');
	expect(flow.model.pending).toBe(false);
	expect(flow.onstepchange).not.toHaveBeenCalled();
	expect(await flow.model.next()).toBe(true);
	expect(validate).toHaveBeenCalledTimes(2);
});

test('drops a stale rejection without showing its error', async () => {
	const validation = deferred<StepFlowValidation>();
	const flow = setup([
		{ id: 'one', label: 'One', validate: () => validation.promise },
		{ id: 'two', label: 'Two' }
	]);

	const advancing = flow.model.next();

	flow.setState({ ...flow.state, extra: true });
	validation.reject(new Error('obsolete'));
	expect(await advancing).toBe(false);
	expect(flow.model.error).toBeUndefined();
	await tick();
	expect(flow.focusError).not.toHaveBeenCalled();
});

test('drops a result made stale by a change to the steps', async () => {
	const validation = deferred<StepFlowValidation>();
	const steps: Step[] = [
		{ id: 'one', label: 'One', validate: () => validation.promise },
		{ id: 'two', label: 'Two' }
	];
	const flow = setup(steps);

	const advancing = flow.model.next();

	flow.setSteps([...steps, { id: 'three', label: 'Three' }]);
	validation.resolve(true);
	expect(await advancing).toBe(false);
	expect(flow.model.current).toBe('one');
});

test('drops a completion made stale by a state change and completes on retry', async () => {
	const completion = deferred<void>();
	const flow = setup([{ id: 'one', label: 'One' }]);

	flow.oncomplete.mockReturnValueOnce(completion.promise);

	const finishing = flow.model.next();

	await vi.waitFor(() => expect(flow.oncomplete).toHaveBeenCalledOnce());
	flow.state.profile.name = 'changed';
	flushSync();
	expect(flow.model.canNext).toBe(false);
	completion.resolve();
	expect(await finishing).toBe(false);
	expect(flow.model.completed).toBe(false);
	expect(await flow.model.next()).toBe(true);
	expect(flow.model.completed).toBe(true);
	expect(flow.oncomplete).toHaveBeenCalledTimes(2);
});

test('falls back to the first eligible step when the current one stops being eligible', async () => {
	const flow = setup([
		{ id: 'one', label: 'One' },
		{ id: 'extra', label: 'Extra', when: (state) => state.extra },
		{ id: 'three', label: 'Three' }
	]);

	flow.setState({ ...flow.state, extra: true });
	await flow.model.next();
	expect(flow.model.current).toBe('extra');

	flow.setState({ ...flow.state, extra: false });
	expect(flow.model.current).toBe('one');
	expect(flow.onstepchange).toHaveBeenLastCalledWith({
		current: 'one',
		previous: 'extra',
		source: 'eligibility'
	});

	await flow.model.next();
	flow.setSteps([{ id: 'three', label: 'Three' }]);
	expect(flow.model.current).toBe('three');

	flow.setSteps([]);
	expect(flow.model.current).toBeUndefined();
	expect(flow.onstepchange).toHaveBeenLastCalledWith({
		current: undefined,
		previous: 'three',
		source: 'eligibility'
	});
});

test('keeps the pending flag when a step-change observer throws', async () => {
	const flow = setup();

	flow.onstepchange.mockImplementationOnce(() => {
		throw new Error('observer');
	});
	await expect(flow.model.next()).rejects.toThrow('observer');
	expect(flow.model.pending).toBe(false);
	expect(flow.model.error).toBeUndefined();
});

test('ignores results, focus and navigation once destroyed', async () => {
	const validation = deferred<StepFlowValidation>();
	const flow = setup([
		{ id: 'one', label: 'One', validate: () => validation.promise },
		{ id: 'two', label: 'Two' }
	]);

	const advancing = flow.model.next();

	flow.model.destroy();
	validation.resolve(true);
	expect(await advancing).toBe(false);
	expect(flow.onstepchange).not.toHaveBeenCalled();
	expect(await flow.model.next()).toBe(false);
	expect(flow.model.goTo('one')).toBe(false);
	await tick();
	expect(flow.focusStep).not.toHaveBeenCalled();
});
