/**
 * Exactly one way to name an element: a literal label or a reference to visible text. Giving both,
 * or neither, is a type error.
 */
export type AccessibleName =
	| {
			/** Accessible name announced for the element. */
			'aria-label': string;
			/** Not allowed together with `aria-label`. */
			'aria-labelledby'?: never;
	  }
	| {
			/** Not allowed together with `aria-labelledby`. */
			'aria-label'?: never;
			/** ID reference to visible text that names the element. */
			'aria-labelledby': string;
	  };
