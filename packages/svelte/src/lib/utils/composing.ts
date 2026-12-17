/** Whether the key event belongs to an input method editor still composing text, which a key handler must leave alone. */
export function isComposing(event: KeyboardEvent): boolean {
	return event.isComposing || event.keyCode === 229;
}
