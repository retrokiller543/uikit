/**
 * A component passed as a prop to render part of another one, as in `item={Row}`. It receives its
 * data as named props, so TypeScript checks that the component asks for nothing it does not get.
 */
export type Template<Props> = (props: Props) => unknown;
