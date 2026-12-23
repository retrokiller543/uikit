import type { HTMLAttributes } from 'astro/types';
import type { SwitchSize } from '@tosic/uikit-core/markup';

export type { SwitchSize };

/** Props of {@link Switch}. `class` goes to the root element and every other attribute to the input. */
export type SwitchProps = Omit<
	HTMLAttributes<'input'>,
	'type' | 'role' | 'size' | 'checked' | 'children'
> & {
	/** Visible label as text; use the `label` slot for phrasing content. One of the two is required. */
	label?: string;
	/** Supporting text, referenced by the input's `aria-describedby`; or the `description` slot. */
	description?: string;
	/** Whether the switch starts on, and is reset to that. @default false */
	checked?: boolean;
	/** Scale of the switch, exposed as `data-size` for themes. @default 'medium' */
	size?: SwitchSize;
};
