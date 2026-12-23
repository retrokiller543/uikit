/**
 * The preview parameters every Storybook of the kit has, for `parameters` in its preview. An axe
 * violation in a story is an error.
 */
export const parameters = {
	layout: 'centered',
	backgrounds: { disable: true },
	a11y: { test: 'error' },
	controls: { expanded: true, sort: 'requiredFirst' }
} as const;
