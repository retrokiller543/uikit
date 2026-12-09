import { expect, test } from 'vitest';
import { lockDocumentScroll } from './scrollLock.js';

test('reference counts document scroll locks and restores existing styles', () => {
	document.documentElement.style.overflow = 'clip';
	const first = lockDocumentScroll(document);
	const second = lockDocumentScroll(document);

	expect(document.documentElement.style.overflow).toBe('hidden');
	first();
	expect(document.documentElement.style.overflow).toBe('hidden');
	second();
	expect(document.documentElement.style.overflow).toBe('clip');
	second();
	document.documentElement.style.overflow = '';
});
