import type { FeedbackAnnouncement, FeedbackVariant } from './feedback.js';

/** The level of a title heading a component renders: `<h2>` to `<h6>`, below the page's `<h1>`. */
export type HeadingLevel = 2 | 3 | 4 | 5 | 6;

/** The status a {@link Badge} conveys, exposed as its `data-variant`. */
export type BadgeVariant = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';

/** The axis a {@link Separator} divides along, exposed as its `data-orientation`. */
export type SeparatorOrientation = 'horizontal' | 'vertical';

/** Visual treatment of a {@link Callout}, exposed as `data-variant`. It never decides announcement. */
export type CalloutVariant = FeedbackVariant;

/** When assistive technology announces a {@link Callout}, exposed as `data-announcement`. */
export type CalloutAnnouncement = FeedbackAnnouncement;

/** Visual treatment of a {@link Banner}, exposed as `data-variant`. It never decides announcement. */
export type BannerVariant = FeedbackVariant;

/** When assistive technology announces a {@link Banner}, exposed as `data-announcement`. */
export type BannerAnnouncement = FeedbackAnnouncement;

/** The tone a {@link Tag} has, exposed as its `data-variant`. */
export type TagVariant = 'neutral' | 'accent' | 'info' | 'success' | 'warning' | 'danger';

/** Emphasis or intent a theme can style, exposed as `data-variant`. */
export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost';

/** Scale a theme can style, exposed as `data-size`. */
export type ButtonSize = 'small' | 'medium' | 'large';

/** Corner treatment a theme can style, exposed as `data-shape`. */
export type ButtonShape = 'default' | 'square' | 'circle';

/** The side of the label the icon, or the loading spinner, sits on. */
export type ButtonIconPlacement = 'start' | 'end';

/** Surface treatment a theme can style, exposed as `data-variant`. */
export type CardVariant = 'outlined' | 'elevated';

/** Padding scale a theme can style, exposed as `data-size`. */
export type CardSize = 'small' | 'medium' | 'large';

/** The shape of a {@link Skeleton} block, exposed as `data-shape`. */
export type SkeletonShape = 'rectangle' | 'rounded' | 'circle';

/** How large a {@link Switch} is drawn, exposed as its `data-size`. */
export type SwitchSize = 'small' | 'medium' | 'large';
