import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { FileRejection, FileTypeRule, FileValidationResult } from '@tosic/uikit-core/files';
import type { DataDrivenAuthoring } from '../../authoring.js';
import type { SnippetOrLabel } from '../../utils/index.js';

/** What changed the selection of a {@link FileUploader}. */
export type FileUploaderChangeSource = 'pick' | 'drop' | 'remove' | 'clear' | 'reset';

/** The change `onfileschange` reports. */
export interface FileUploaderChange {
	/** The selection after the change. */
	files: readonly File[];
	/** The files this change accepted: the accepted part of a pick or drop, and empty for any other source. */
	accepted: readonly File[];
	/** The files this change rejected, with the check that rejected each. Empty for any other source than pick or drop. */
	rejected: readonly FileRejection[];
	/** What caused the change. */
	source: FileUploaderChangeSource;
	/** The change or drop event, for `pick` and `drop`. */
	event?: Event;
}

/** Every user-facing string of a {@link FileUploader}. */
export interface FileUploaderLabels {
	/** Text of the default trigger. @default 'Choose file', or 'Choose files' with `multiple` */
	choose: string;
	/** Drop instructions, shown while `drop` is on. @default 'Drag files here, or choose them.' */
	hint: string;
	/** Name of the button that removes the file called `name`. @default `Remove ${name}` */
	remove: (name: string) => string;
	/** Name of the list of selected files. @default 'Selected files' */
	list: string;
	/** The summary of the selection from the file count and their total size in bytes. For example `3 files, 12 kB`. */
	summary: (count: number, bytes: number) => string;
	/** The announcement after a pick or drop. For example `2 files accepted, 1 rejected.` */
	status: (accepted: number, rejected: number) => string;
	/** Why a file was rejected, from the code and limit of its {@link FileRejection}. */
	reason: (rejection: FileRejection) => string;
}

/** What `state.props` carries onto the trigger button: the Field wiring, its click and its part marker. */
export interface FileUploaderTriggerProps {
	/** Id a Field label points at. */
	id?: string;
	/** Always `'button'`, so it never submits a form. */
	type: 'button';
	/** Whether the uploader is disabled. */
	disabled: boolean;
	/** Ids of the Field's description and errors. */
	'aria-describedby'?: string;
	/** Id of the Field's errors, set only while invalid. */
	'aria-errormessage'?: string;
	/** Set while the Field has issues. */
	'aria-invalid'?: boolean | 'true' | 'false';
	/** Opens the file chooser. */
	onclick: () => void;
	/** Marks the button as the `trigger` part. Present, with an empty value. */
	'data-ui-file-uploader-trigger': '';
}

/** What the `trigger` snippet receives. */
export interface FileUploaderTriggerState {
	/** Spread onto your button. */
	props: FileUploaderTriggerProps;
	/** Opens the file chooser, unless disabled. */
	open: () => void;
	/** Whether the uploader is disabled. */
	disabled: boolean;
}

/** What the `item` snippet receives next to its file. */
export interface FileUploaderItemState {
	/** Position of the file in the selection. */
	index: number;
	/** Removes the file, and moves focus to the neighbouring remove button. */
	remove: () => void;
	/** The name `labels.remove` gives the remove button of this file. */
	removeLabel: string;
}

/** Native `<div>` attributes, minus those the uploader owns. They go to the root. */
type NativeRootProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'id' | 'aria-describedby' | 'aria-errormessage' | 'aria-invalid'
>;

/** The Field control wiring, which goes onto the trigger button. */
type FieldWiringProps = {
	/** Id of the trigger button, so a Field label points at it. */
	id?: string;
	/** Ids of the Field's description and errors, on the trigger. */
	'aria-describedby'?: string;
	/** Id of the Field's errors, on the trigger. */
	'aria-errormessage'?: string;
	/** Marks the trigger invalid. */
	'aria-invalid'?: boolean | 'true' | 'false';
};

/** The behaviour props of {@link FileUploader}: the selection, its policy, the form wiring and the callbacks. */
type FileUploaderOptions = FieldWiringProps & {
	/** Bindable selection. Changing it from outside updates the native input and is not revalidated. @default [] */
	files?: readonly File[];
	/** A native `accept` hint for the chooser, also the type policy when `fileTypes` is absent. */
	accept?: string;
	/** Allows more than one file. @default false */
	multiple?: boolean;
	/** The most files to accept in one pick or drop. */
	maxFiles?: number;
	/** The largest accepted file, in bytes. */
	maxFileSize?: number;
	/** The authoritative allow and deny patterns; `*` globs on MIME types, `.suffix` or names. Malformed MIME patterns throw. */
	fileTypes?: FileTypeRule;
	/** The final synchronous check, after the type, size and count checks. */
	validateFile?: (file: File) => FileValidationResult | undefined;
	/** Browser capture preference for compatible devices. */
	capture?: boolean | 'user' | 'environment';
	/** Disables the trigger, the drop target and the input. @default false */
	disabled?: boolean;
	/** Name of the file input in a form. */
	name?: string;
	/** Id of the form the input belongs to. */
	form?: string;
	/** Makes the input required. @default false */
	required?: boolean;
	/** Makes the root a drop target, with `data-dragging` while files are over it. @default true */
	drop?: boolean;
	/** Replaces the English strings. Missing entries keep their defaults. */
	labels?: Partial<FileUploaderLabels>;
	/** The drop instructions: a string or a snippet. Defaults to `labels.hint`. */
	hint?: SnippetOrLabel;
	/** Renders your own trigger button. Spread `state.props` on it. */
	trigger?: Snippet<[FileUploaderTriggerState]>;
	/** Called after the user changes the selection, and after a form reset changes it; not when the parent sets `files`. */
	onfileschange?: (change: FileUploaderChange) => void;
};

/** Props of {@link FileUploader}. Other attributes, `class` included, go to the root. */
export type FileUploaderProps = NativeRootProps &
	DataDrivenAuthoring<
		FileUploaderOptions,
		{
			/** Customizes one row of the list. The uploader still owns the list, keys and focus. */
			item?: Snippet<[File, FileUploaderItemState]>;
		}
	>;
