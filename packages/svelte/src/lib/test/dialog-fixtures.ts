// Shared by the Dialog tests; excluded from the package.

/** The open dialog element of a rendered screen. */
export const dialogOf = (screen: { getByRole(role: string): { element(): Element } }) =>
	screen.getByRole('dialog').element() as HTMLDialogElement;
