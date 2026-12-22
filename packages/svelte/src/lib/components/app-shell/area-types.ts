// The types of an AppShell's Area, apart from types.ts to keep each file short.
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type {
	AppShellAreaId,
	AppShellDefinition,
	AppShellModeId,
	AppShellOpenControls,
	AppShellRegionId
} from './types.js';

/** What an Area's `custom` snippet receives. */
export type AppShellAreaCustomContext<
	Mode extends string = string,
	Region extends string = string,
	Area extends string = string
> = AppShellOpenControls & {
	/** The area's element with its content. Render it once. */
	content: Snippet;
	/** The region the area is in. */
	region: Region;
	/** The area. */
	area: Area;
	/** The current mode. */
	mode: Mode;
};

/** How an area is shown: `inline`, `hidden`, or by its `custom` snippet. */
export type AppShellAreaPresentation = 'inline' | 'hidden' | 'custom';

/** Elements an Area can render. */
export type AppShellAreaElement = 'div' | 'section' | 'header' | 'footer' | 'nav';

/** Props of the Area of one area. */
export type AppShellAreaPropsFor<
	Definition extends AppShellDefinition,
	Region extends AppShellRegionId<Definition>,
	Area extends AppShellAreaId<Definition, Region>
> = Omit<HTMLAttributes<HTMLElement>, 'children' | 'id' | 'hidden'> & {
	/** The region the area is in; the Area must be inside that Region. */
	region: Region;
	/** The area's id. */
	id: Area;
	/** The area's content. */
	children: Snippet;
	/** The element the area renders. @default 'div' */
	as?: AppShellAreaElement;
	/** Makes the area the scroll owner of its content. @default false */
	scroll?: boolean;
	/** How the area is shown, in every mode or by mode; a mode left out is `inline`. @default 'inline' */
	presentation?:
		AppShellAreaPresentation | { [Mode in AppShellModeId<Definition>]?: AppShellAreaPresentation };
	/** Renders the area in the `custom` presentation. */
	custom?: Snippet<[AppShellAreaCustomContext<AppShellModeId<Definition>, Region, Area>]>;
};

/** Props of Area: those of one area of one region, picked by `region` and `id`. */
export type AppShellAreaProps<Definition extends AppShellDefinition> = {
	[Region in AppShellRegionId<Definition>]: {
		[Area in AppShellAreaId<Definition, Region>]: AppShellAreaPropsFor<Definition, Region, Area>;
	}[AppShellAreaId<Definition, Region>];
}[AppShellRegionId<Definition>];
