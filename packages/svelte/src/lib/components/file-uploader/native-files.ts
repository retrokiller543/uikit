/**
 * Makes the file input hold exactly `files`, through `DataTransfer`. Where the browser cannot
 * build a replacement list, the input is cleared instead, so a form never submits files that
 * were rejected.
 */
export function syncNativeFiles(input: HTMLInputElement, files: readonly File[]): void {
	const current = input.files;
	const inSync =
		current?.length === files.length && files.every((file, index) => current.item(index) === file);

	if (inSync) return;

	if (files.length === 0) {
		input.value = '';
		return;
	}

	try {
		if (typeof DataTransfer === 'undefined') throw new Error('DataTransfer is unavailable.');

		const transfer = new DataTransfer();
		for (const file of files) transfer.items.add(file);

		input.files = transfer.files;
	} catch {
		input.value = '';
	}
}
