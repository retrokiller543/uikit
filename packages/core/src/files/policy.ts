/** Which file types a selection may hold: `allow` patterns, minus anything a `deny` pattern matches. */
export type FileTypeRule = {
	/** Patterns that may be selected unless a deny pattern also matches. */
	allow?: readonly string[];
	/** Patterns that always reject a matching file. */
	deny?: readonly string[];
};

/** What a custom `validateFile` returns: `{ valid: true }`, or `{ valid: false, reason }`. */
export type FileValidationResult =
	| {
			/** Accepts the file. */
			valid: true;
	  }
	| {
			/** Rejects the file. */
			valid: false;
			/** The message to show for the rejection. */
			reason: string;
	  };

/** Why a file was rejected. */
export type FileRejectionCode =
	'type-not-allowed' | 'type-denied' | 'file-too-large' | 'too-many-files' | 'custom';

/** A rejected file. It carries a code and the limit that was hit, never English text. */
export type FileRejection = {
	/** The rejected file. */
	file: File;
	/** The check that rejected it. */
	code: FileRejectionCode;
	/** The size in bytes (`file-too-large`) or the count (`too-many-files`) that was exceeded. */
	limit?: number;
	/** The custom validator's own message, for `custom`. */
	reason?: string;
};

/** What a selection is checked against. */
export type FileConstraints = {
	/** A native `accept` string, used only when `fileTypes` is absent. */
	accept?: string;
	/** The authoritative allow and deny patterns. */
	fileTypes?: FileTypeRule;
	/** Allows more than one file. */
	multiple?: boolean;
	/** The most files to accept. */
	maxFiles?: number;
	/** The largest accepted file, in bytes. */
	maxFileSize?: number;
	/** The last check: a synchronous verdict, or `undefined` to accept. */
	validateFile?: (file: File) => FileValidationResult | undefined;
};

type FilePattern = { value: string; mime: boolean; suffix: boolean };

/** `*` matches JavaScript string code units, including line breaks and Unicode surrogate pairs. */
function matchesGlob(value: string, pattern: string): boolean {
	let valueIndex = 0;
	let patternIndex = 0;
	let wildcardIndex = -1;
	let wildcardValueIndex = 0;

	while (valueIndex < value.length) {
		if (pattern[patternIndex] === '*') {
			wildcardIndex = patternIndex;
			patternIndex += 1;
			wildcardValueIndex = valueIndex;
		} else if (pattern[patternIndex] === value[valueIndex]) {
			patternIndex += 1;
			valueIndex += 1;
		} else if (wildcardIndex !== -1) {
			patternIndex = wildcardIndex + 1;
			wildcardValueIndex += 1;
			valueIndex = wildcardValueIndex;
		} else {
			return false;
		}
	}

	while (pattern[patternIndex] === '*') patternIndex += 1;

	return patternIndex === pattern.length;
}

function compilePatterns(patterns: readonly string[] | undefined): readonly FilePattern[] {
	const compiled: FilePattern[] = [];

	for (const candidate of patterns ?? []) {
		const value = candidate.trim().toLowerCase();
		if (value === '') continue;

		const slash = value.indexOf('/');
		if (
			slash !== -1 &&
			(slash === 0 || slash === value.length - 1 || slash !== value.lastIndexOf('/'))
		) {
			throw new TypeError(
				`Invalid file type pattern "${candidate}". MIME patterns need one slash and two nonempty segments.`
			);
		}

		compiled.push({ value, mime: slash !== -1, suffix: slash === -1 && value.startsWith('.') });
	}

	return compiled;
}

function matches(file: File, patterns: readonly FilePattern[]): boolean {
	const name = file.name.toLowerCase();
	const type = file.type.toLowerCase();

	return patterns.some((pattern) => {
		if (pattern.mime) return type !== '' && matchesGlob(type, pattern.value);
		if (pattern.value === '*') return true;
		if (pattern.suffix) return matchesGlob(name, `*${pattern.value}`);

		return matchesGlob(name, pattern.value);
	});
}

function acceptsLegacy(file: File, accept?: string): boolean {
	const candidates =
		accept
			?.split(',')
			.map((candidate) => candidate.trim().toLowerCase())
			.filter(Boolean) ?? [];
	if (candidates.length === 0) return true;

	const name = file.name.toLowerCase();
	const type = file.type.toLowerCase();

	return candidates.some(
		(rule) =>
			(rule.startsWith('.') && name.endsWith(rule)) ||
			(rule.endsWith('/*') && type.startsWith(rule.slice(0, -1))) ||
			type === rule
	);
}

/** The verdict of `validateFile` for one file: `undefined` accepts, a rejection reason rejects. */
function customVerdict(file: File, validate: FileConstraints['validateFile']): string | undefined {
	const result = validate?.(file) as unknown;
	if (result === undefined) return undefined;
	if (typeof result === 'object' && result !== null && 'then' in result) {
		throw new TypeError(
			'validateFile must return a synchronous FileValidationResult or undefined.'
		);
	}

	const verdict = result as Partial<{ valid: unknown; reason: unknown }> | null;
	if (typeof verdict !== 'object' || verdict === null) {
		throw new TypeError('validateFile must return a FileValidationResult or undefined.');
	}
	if (verdict.valid === true) return undefined;
	if (verdict.valid === false && typeof verdict.reason === 'string') return verdict.reason;

	throw new TypeError('validateFile must return a FileValidationResult or undefined.');
}

/**
 * Checks files against explicit browser-level constraints and never inspects their content.
 *
 * Each file meets the checks in order, and the first that fails rejects it: `fileTypes.deny`,
 * `fileTypes.allow`, the `accept` string (only when `fileTypes` is absent), `maxFileSize`, the
 * count (one file unless `multiple`, and `maxFiles`), then `validateFile`. Type patterns are
 * case-insensitive globs where `*` is the only wildcard: a pattern with a slash matches the MIME
 * type, one starting with a dot matches a filename suffix, and any other matches the whole name.
 *
 * Throws a `TypeError` for a malformed MIME pattern and for a `validateFile` that is asynchronous
 * or returns something else than a {@link FileValidationResult}.
 */
export function validateFiles(
	files: readonly File[],
	constraints: FileConstraints
): { accepted: File[]; rejected: FileRejection[] } {
	const accepted: File[] = [];
	const rejected: FileRejection[] = [];
	const allow = compilePatterns(constraints.fileTypes?.allow);
	const deny = compilePatterns(constraints.fileTypes?.deny);
	const fileTypesSpecified = constraints.fileTypes !== undefined;
	const { maxFiles, maxFileSize } = constraints;
	const countLimit = constraints.multiple ? maxFiles : Math.min(1, maxFiles ?? 1);

	for (const file of files) {
		if (fileTypesSpecified && matches(file, deny)) {
			rejected.push({ file, code: 'type-denied' });
		} else if (fileTypesSpecified && allow.length > 0 && !matches(file, allow)) {
			rejected.push({ file, code: 'type-not-allowed' });
		} else if (!fileTypesSpecified && !acceptsLegacy(file, constraints.accept)) {
			rejected.push({ file, code: 'type-not-allowed' });
		} else if (maxFileSize !== undefined && file.size > maxFileSize) {
			rejected.push({ file, code: 'file-too-large', limit: maxFileSize });
		} else if (countLimit !== undefined && accepted.length >= countLimit) {
			rejected.push({ file, code: 'too-many-files', limit: countLimit });
		} else {
			const reason = customVerdict(file, constraints.validateFile);

			if (reason === undefined) accepted.push(file);
			else rejected.push({ file, code: 'custom', reason });
		}
	}

	return { accepted, rejected };
}
