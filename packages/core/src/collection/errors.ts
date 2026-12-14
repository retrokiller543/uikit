/** Why a collection operation was rejected. */
export type CollectionErrorCode =
	| 'invalid-key'
	| 'duplicate-key'
	| 'invalid-page'
	| 'invalid-page-size'
	| 'unknown-sort'
	| 'unknown-criterion'
	| 'missing-criterion-snippet'
	| 'reserved-criterion'
	| 'ambiguous-option'
	| 'invalid-response'
	| 'unsupported-source'
	| 'reorder-unavailable'
	| 'selection-unavailable'
	| 'invalid-column'
	| 'duplicate-column'
	| 'invalid-threshold'
	| 'virtualizer-bound';

/** The error every collection function throws. It carries a stable code. */
export class CollectionError extends Error {
	/** The reason for the error. */
	readonly code: CollectionErrorCode;

	/** Creates an error with a code and a message. */
	constructor(code: CollectionErrorCode, message: string) {
		super(message);
		this.name = 'CollectionError';
		this.code = code;
	}
}
