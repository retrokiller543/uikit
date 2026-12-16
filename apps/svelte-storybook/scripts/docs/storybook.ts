import { setTelemetryEnabled } from 'storybook/internal/telemetry';
import { createTools, type LocalTools } from 'storybook/internal/tools';
import { cleanStorybookPage, inlineOtherStories } from './stories.ts';

// Storybook's docs tools, hosted in this process: the configuration, story index and manifests
// load once, and every page and inlined story is formatted from them.

/** The part of Storybook's tools host the docs pages use. */
export type DocsTools = Pick<LocalTools, 'call'>;

/** The Storybook docs tools the pages call. */
export type DocsTool = 'docs.show' | 'docs.showStory';

/** A Storybook docs tool that ran and reported a failure, such as an unknown id. */
export class StorybookDocsError extends Error {
	/** The tool that failed, such as `docs.show`. */
	readonly tool: DocsTool;
	/** The input it was called with. */
	readonly input: Record<string, string>;

	constructor(tool: DocsTool, input: Record<string, string>, markdown: string) {
		super(`Storybook ${tool} ${JSON.stringify(input)} failed:\n${markdown}`);
		this.name = 'StorybookDocsError';
		this.tool = tool;
		this.input = input;
	}
}

/** Loads the Storybook configuration at `appRoot` in this process; no dev server is needed. */
export async function openStorybookTools(appRoot: string): Promise<LocalTools> {
	await setTelemetryEnabled(false);
	process.chdir(appRoot);

	return createTools({ mode: 'local', cwd: appRoot, autoSpawn: false });
}

async function markdownOf(
	tools: DocsTools,
	tool: DocsTool,
	input: Record<string, string>
): Promise<string> {
	const outcome = await tools.call(tool, input);
	const markdown = Array.isArray(outcome.markdown)
		? outcome.markdown.join('\n\n')
		: outcome.markdown;

	if (!outcome.ok) throw new StorybookDocsError(tool, input, markdown);

	return markdown;
}

/** Storybook's Markdown for one entry id, cleaned, with every story inline. */
export async function storybookPage(tools: DocsTools, id: string): Promise<string> {
	const page = cleanStorybookPage(await markdownOf(tools, 'docs.show', { id }));

	return inlineOtherStories(page, async (storyId) =>
		cleanStorybookPage(await markdownOf(tools, 'docs.showStory', { storyId }))
	);
}
