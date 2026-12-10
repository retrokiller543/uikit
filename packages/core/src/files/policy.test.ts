import { expect, test, vi } from 'vitest';
import { validateFiles } from './policy.js';

function file(name: string, type = '', size = 1): File {
	return { name, type, size } as File;
}

function combinations(alphabet: readonly string[], maximumLength: number): string[] {
	const values = [''];

	for (let length = 1; length <= maximumLength; length += 1) {
		const previous = values.filter((value) => value.length === length - 1);
		for (const prefix of previous) {
			for (const character of alphabet) values.push(`${prefix}${character}`);
		}
	}

	return values;
}

function referenceMatches(value: string, pattern: string): boolean {
	const cache = new Map<string, boolean>();
	const match = (valueIndex: number, patternIndex: number): boolean => {
		const key = `${valueIndex}:${patternIndex}`;
		const cached = cache.get(key);
		if (cached !== undefined) return cached;

		let result: boolean;
		if (patternIndex === pattern.length) {
			result = valueIndex === value.length;
		} else if (pattern[patternIndex] === '*') {
			result =
				match(valueIndex, patternIndex + 1) ||
				(valueIndex < value.length && match(valueIndex + 1, patternIndex));
		} else {
			result =
				valueIndex < value.length &&
				pattern[patternIndex] === value[valueIndex] &&
				match(valueIndex + 1, patternIndex + 1);
		}

		cache.set(key, result);
		return result;
	};

	return match(0, 0);
}

test.each([
	['image/*', file('photo.bin', 'image/png'), file('photo.png', 'text/plain')],
	[
		'application/*+json',
		file('document.json', 'application/vnd.api+json'),
		file('document.json', 'application/json')
	],
	['*/*', file('document.txt', 'text/plain'), file('document.txt')],
	['.jp*g', file('PHOTO.JPEG'), file('photo.png')],
	['.tar.*', file('archive.tar.gz'), file('archive.tar')],
	['*.tar.gz', file('archive.tar.gz'), file('archive.tar.gz.bak')],
	['backup-*.zip', file('backup-2026.zip'), file('backup-2026.zip.bak')],
	['*.exe', file('payload.exe.exe'), file('payload.exe.txt')],
	['a*a', file('aaa'), file('aaab')],
	['a**b', file('ab'), file('ac')],
	['receipt', file('receipt'), file('receipts')],
	['line*end', file('line\nend'), file('line\nendX')]
])(
	'matches %s as a fully anchored, case-insensitive literal-star glob',
	(pattern, positive, negative) => {
		const accepted = validateFiles([positive], { fileTypes: { allow: [pattern.toUpperCase()] } });
		const rejected = validateFiles([negative], { fileTypes: { allow: [pattern.toUpperCase()] } });

		expect(accepted.accepted).toEqual([positive]);
		expect(rejected.rejected).toMatchObject([{ file: negative, code: 'type-not-allowed' }]);
	}
);

test('gives deny precedence, permits empty rules, and ignores blank legacy accept entries', () => {
	const blocked = file('receipt.pdf', 'application/pdf');
	const allowed = file('receipt.txt', 'text/plain');
	const result = validateFiles([blocked, allowed], {
		multiple: true,
		fileTypes: { allow: ['*'], deny: ['application/*'] }
	});

	expect(result.accepted).toEqual([allowed]);
	expect(result.rejected).toEqual([{ file: blocked, code: 'type-denied' }]);
	expect(validateFiles([allowed], { fileTypes: {} }).accepted).toEqual([allowed]);
	expect(validateFiles([allowed], { accept: '.csv, ,' }).rejected).toHaveLength(1);
});

test('matches a universal wildcard against empty and nonempty names and MIME types', () => {
	for (const candidate of [file(''), file('anything', 'text/plain')]) {
		expect(validateFiles([candidate], { fileTypes: { allow: ['*'] } }).accepted).toEqual([
			candidate
		]);
	}
});

test('handles literal asterisks in filenames for allow and deny rules', () => {
	const starredExecutable = file('*payload.exe');
	const starredSuffix = file('*ba');

	expect(validateFiles([starredExecutable], { fileTypes: { allow: ['.exe'] } }).accepted).toEqual([
		starredExecutable
	]);
	expect(
		validateFiles([starredExecutable], { fileTypes: { deny: ['.exe'] } }).rejected
	).toMatchObject([{ code: 'type-denied' }]);
	expect(validateFiles([starredSuffix], { fileTypes: { deny: ['*a'] } }).rejected).toMatchObject([
		{ code: 'type-denied' }
	]);
});

test('treats non-star glob syntax literally and matches Unicode through public validation', () => {
	expect(validateFiles([file('a?b')], { fileTypes: { allow: ['a?b'] } }).accepted).toHaveLength(1);
	expect(validateFiles([file('axb')], { fileTypes: { allow: ['a?b'] } }).rejected).toHaveLength(1);
	expect(validateFiles([file('a😀b')], { fileTypes: { allow: ['a*b'] } }).accepted).toHaveLength(1);
});

test('matches the dynamic-programming glob reference through allow and suffix rules', () => {
	const values = combinations(['a', 'b', '*'], 4);
	const patterns = values.filter(Boolean);

	for (const value of values) {
		for (const pattern of patterns) {
			const accepted = validateFiles([file(value)], { fileTypes: { allow: [pattern] } }).accepted;

			expect(
				accepted.length,
				`filename ${JSON.stringify(value)} / ${JSON.stringify(pattern)}`
			).toBe(referenceMatches(value, pattern) ? 1 : 0);
		}
	}

	const suffixValues = combinations(['a', 'b', '*'], 3);
	const suffixPatterns = suffixValues.filter(Boolean);

	for (const suffix of suffixPatterns) {
		for (const value of suffixValues) {
			const name = `prefix.${value}`;
			const accepted = validateFiles([file(name)], {
				fileTypes: { allow: [`.${suffix}`] }
			}).accepted;

			expect(accepted.length, `suffix ${JSON.stringify(name)} / ${JSON.stringify(suffix)}`).toBe(
				referenceMatches(name, `*.${suffix}`) ? 1 : 0
			);
		}
	}
});

test('rejects malformed MIME patterns without silently broadening the policy', () => {
	const candidate = file('note.txt', 'text/plain');

	expect(() => validateFiles([candidate], { fileTypes: { allow: ['image/'] } })).toThrow(TypeError);
	expect(() => validateFiles([candidate], { fileTypes: { deny: ['image/png/x'] } })).toThrow(
		TypeError
	);
	expect(validateFiles([candidate], { fileTypes: { allow: [' ', '.txt'] } }).accepted).toEqual([
		candidate
	]);
});

test('applies type, size, count, and custom validation in order without mutating inputs', () => {
	const denied = file('denied.pdf', 'application/pdf');
	const tooLarge = file('large.txt', 'text/plain', 2);
	const customRejected = file('custom.txt', 'text/plain');
	const accepted = file('accepted.txt', 'text/plain');
	const extra = file('extra.txt', 'text/plain');
	const files = [denied, tooLarge, customRejected, accepted, extra] as const;
	const validateFile = vi.fn((candidate: File) =>
		candidate === customRejected
			? { valid: false as const, reason: 'Custom policy failed.' }
			: candidate === accepted
				? { valid: true as const }
				: undefined
	);
	const result = validateFiles(files, {
		multiple: true,
		maxFiles: 1,
		maxFileSize: 1,
		fileTypes: { deny: ['application/*'] },
		validateFile
	});

	expect(result.accepted).toEqual([accepted]);
	expect(result.rejected.map((entry) => entry.code)).toEqual([
		'type-denied',
		'file-too-large',
		'custom',
		'too-many-files'
	]);
	expect(result.rejected.map(({ limit, reason }) => ({ limit, reason }))).toEqual([
		{ limit: undefined, reason: undefined },
		{ limit: 1, reason: undefined },
		{ limit: undefined, reason: 'Custom policy failed.' },
		{ limit: 1, reason: undefined }
	]);
	expect(validateFile).toHaveBeenCalledTimes(2);
	expect(files).toEqual([denied, tooLarge, customRejected, accepted, extra]);
});

test.each([null, false, {}, { valid: 'false' }, { valid: false }, { valid: false, reason: 1 }])(
	'rejects invalid custom validator result %#',
	(result) => {
		expect(() =>
			validateFiles([file('note.txt')], { validateFile: () => result as never })
		).toThrow('FileValidationResult');
	}
);

test('fails fast for asynchronous custom validation without accessing browser APIs', () => {
	expect(() =>
		validateFiles([file('note.txt')], {
			validateFile: () => Promise.resolve({ valid: true as const }) as never
		})
	).toThrow('synchronous');
});

test('allows one file unless multiple, and reports the count it enforced', () => {
	const [first, second] = [file('a.txt'), file('b.txt')];

	expect(validateFiles([first, second], {})).toEqual({
		accepted: [first],
		rejected: [{ file: second, code: 'too-many-files', limit: 1 }]
	});
	expect(validateFiles([first, second], { multiple: true }).accepted).toEqual([first, second]);
	expect(validateFiles([first, second], { multiple: true, maxFiles: 5 }).rejected).toEqual([]);
});

test('uses the accept string only when fileTypes is absent', () => {
	const csv = file('a.csv', 'text/csv');
	const png = file('b.png', 'image/png');
	const accept = '.csv, image/*';

	expect(validateFiles([csv], { accept }).accepted).toEqual([csv]);
	expect(validateFiles([png], { accept, multiple: true }).accepted).toEqual([png]);
	expect(validateFiles([file('c.txt', 'text/plain')], { accept }).rejected).toMatchObject([
		{ code: 'type-not-allowed' }
	]);
	expect(
		validateFiles([file('c.txt', 'text/plain')], { accept, fileTypes: {} }).accepted
	).toHaveLength(1);
});
