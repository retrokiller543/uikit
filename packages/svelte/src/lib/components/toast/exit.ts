/** Whether the animation ends by itself: it runs, and not forever. */
function ends(animation: Animation): boolean {
	return (
		animation.playState === 'running' && animation.effect?.getComputedTiming().endTime !== Infinity
	);
}

/**
 * Calls `done` once the element's own finite CSS animations and transitions have ended or were
 * cancelled, which hiding the element does too. Without any, that is right away.
 */
export async function afterExit(element: HTMLElement, done: () => void): Promise<void> {
	await Promise.allSettled(
		element
			.getAnimations()
			.filter(ends)
			.map((animation) => animation.finished)
	);

	done();
}
