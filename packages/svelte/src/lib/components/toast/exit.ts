/** Whether the animation ends by itself: it runs, and not forever. */
function ends(animation: Animation): boolean {
	return (
		animation.playState === 'running' && animation.effect?.getComputedTiming().endTime !== Infinity
	);
}

/**
 * Waits until the elements' own finite CSS animations and transitions have ended or were cancelled,
 * which hiding an element does too. Without any, that is right away.
 */
export async function animationsEnded(elements: Iterable<HTMLElement>): Promise<void> {
	await Promise.allSettled(
		[...elements]
			.flatMap((element) => element.getAnimations())
			.filter(ends)
			.map((animation) => animation.finished)
	);
}

/** Calls `done` once the element's own animations have ended. */
export async function afterExit(element: HTMLElement, done: () => void): Promise<void> {
	await animationsEnded([element]);

	done();
}
