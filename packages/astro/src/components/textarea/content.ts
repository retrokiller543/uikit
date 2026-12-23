/**
 * What to write between the tags of a `<textarea>` for it to hold `value`. An HTML parser drops a
 * line break right after the start tag, so a leading one is written twice.
 */
export function textareaContent(value: string): string {
	return /^[\r\n]/.test(value) ? `\n${value}` : value;
}
