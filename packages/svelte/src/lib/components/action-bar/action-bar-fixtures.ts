// Shared by the ActionBar tests; excluded from the package.

/** The room the bar reserves on `host`, as written in `--ui-action-bar-size`, or `''` when none. */
export function reservedSize(host: Element): string {
	return (host as HTMLElement).style.getPropertyValue('--ui-action-bar-size');
}
