/**
 * Throws when the value of an option is blank: the native input would submit it as nothing chosen.
 * `component` names the component in the message.
 */
export function validateOptionValue(value: string, component: string): void {
	if (!value.trim()) throw new Error(`A ${component} option needs a non-empty value.`);
}

/** Throws unless every option has a non-blank value of its own. */
export function validateOptions(options: readonly { value: string }[], component: string): void {
	const seen = new Set<string>();

	for (const { value } of options) {
		validateOptionValue(value, component);

		if (seen.has(value)) throw new Error(`${component} option value "${value}" is not unique.`);

		seen.add(value);
	}
}
