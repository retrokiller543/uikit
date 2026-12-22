/** Why an AppShell rejected its definition, its markup or a call. */
export type AppShellErrorCode =
	| 'unknown-main'
	| 'invalid-modes'
	| 'undeclared-mode'
	| 'no-edges'
	| 'duplicate-area'
	| 'undeclared-area'
	| 'invalid-default-open'
	| 'missing-mode'
	| 'outside-root'
	| 'outside-region'
	| 'unknown-region'
	| 'duplicate-region'
	| 'missing-region'
	| 'missing-area'
	| 'missing-edge'
	| 'missing-label'
	| 'not-openable';

/** The error every part of an AppShell throws. It carries a stable code. */
export class AppShellError extends Error {
	/** The reason for the error. */
	readonly code: AppShellErrorCode;

	/** Creates an error with a code and a message. */
	constructor(code: AppShellErrorCode, message: string) {
		super(message);
		this.name = 'AppShellError';
		this.code = code;
	}
}
