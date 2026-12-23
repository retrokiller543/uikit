import type { AstroRenderer } from '@storybook-astro/framework';
import type { ComponentAnnotations, StoryAnnotations } from 'storybook/internal/types';

/** Args of a story: the component's props, and its slots as HTML strings. */
type StoryArgs<Props> = Partial<Props> & { slots?: Record<string, string> };

/** The default export of a stories file. */
export type Meta<Props> = ComponentAnnotations<AstroRenderer, StoryArgs<Props>>;

/** A story: either `args` for the component, or an example `.astro` file as `render`. */
export type Story<Props> = StoryAnnotations<AstroRenderer, StoryArgs<Props>>;
