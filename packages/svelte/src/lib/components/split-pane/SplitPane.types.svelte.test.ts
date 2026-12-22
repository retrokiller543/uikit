import type { ComponentProps, Snippet } from 'svelte';
import { expect, expectTypeOf, test } from 'vitest';
import SplitPane from './SplitPane.svelte';
import type { SplitPanePane, SplitPaneProps, SplitPaneState } from './types.js';

type FilePane = SplitPanePane & { path: string };
type Props = SplitPaneProps<FilePane>;
type ResizeEvent = Parameters<NonNullable<Props['onresize']>>[0];
type ResizeEndEvent = Parameters<NonNullable<Props['onresizeend']>>[0];
type Labels = NonNullable<Props['labels']>;

test('extra members of a pane reach the snippet, the labels and the events typed', () => {
	expectTypeOf<NonNullable<Props['pane']>>().toEqualTypeOf<Snippet<[FilePane, SplitPaneState]>>();
	expectTypeOf<ResizeEvent['before']['path']>().toEqualTypeOf<string>();
	expectTypeOf<ResizeEndEvent['after']['path']>().toEqualTypeOf<string>();
	expectTypeOf<Labels['separator']>().toEqualTypeOf<
		((before: FilePane, after: FilePane) => string) | undefined
	>();
	expectTypeOf<ComponentProps<typeof SplitPane<FilePane>>>().toExtend<Props>();
	expect(true).toBe(true);
});

test('content may name its own pane type; children and bad limits are rejected', () => {
	const content = null as unknown as Snippet<[FilePane, SplitPaneState]>;
	const pane = { id: 'a', label: 'A', path: '/' };

	expectTypeOf({ panes: [{ ...pane, content }] }).toExtend<Props>();
	expectTypeOf({ panes: [{ ...pane, min: '20px' as const, max: 50 }] }).toExtend<Props>();
	expectTypeOf({ panes: [{ ...pane, min: '20rem' as const }] }).not.toExtend<Props>();
	expectTypeOf({ panes: [pane], children: null as unknown as Snippet }).not.toExtend<Props>();
	expect(true).toBe(true);
});
