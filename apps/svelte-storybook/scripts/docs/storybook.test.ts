import { describe, expect, test } from 'vitest';
import { StorybookDocsError, storybookPage, type DocsTools } from './storybook.ts';

type Call = { tool: string; input: Record<string, unknown> | undefined };

function fakeTools(answers: Record<string, { ok: boolean; markdown: string | string[] }>) {
	const calls: Call[] = [];
	const tools: DocsTools = {
		call: async (tool, input) => {
			calls.push({ tool, input });
			const answer = answers[`${tool} ${JSON.stringify(input)}`];
			if (!answer) throw new Error(`unexpected call ${tool} ${JSON.stringify(input)}`);

			return { ...answer, data: {} } as Awaited<ReturnType<DocsTools['call']>>;
		}
	};

	return { tools, calls };
}

describe('storybookPage', () => {
	const show = `# Button

ID: components-button

## Stories

### Primary

Story ID: components-button--primary

\`\`\`
<Button />
\`\`\`

### Other Stories

Get the code of one of these stories with the docs.showStory tool and its story ID.

- Link (components-button--link)`;
	const story = ['# Button', 'Story ID: components-button--link\n\n```\n<Button href="/" />\n```'];

	test('formats one entry with its remaining stories inline from the same host', async () => {
		const { tools, calls } = fakeTools({
			'docs.show {"id":"components-button"}': { ok: true, markdown: show },
			'docs.showStory {"storyId":"components-button--link"}': { ok: true, markdown: story }
		});

		const page = await storybookPage(tools, 'components-button');

		expect(calls).toEqual([
			{ tool: 'docs.show', input: { id: 'components-button' } },
			{ tool: 'docs.showStory', input: { storyId: 'components-button--link' } }
		]);
		expect(page).toBe(
			[
				'## Examples',
				'### Primary',
				'```svelte\n<Button />\n```',
				'### Link',
				'```svelte\n<Button href="/" />\n```'
			].join('\n\n')
		);
	});

	test('rejects with the tool, its input and its message when a tool reports a failure', async () => {
		const { tools } = fakeTools({
			'docs.show {"id":"missing"}': { ok: false, markdown: 'Component not found: "missing".' }
		});

		const failure = storybookPage(tools, 'missing');

		await expect(failure).rejects.toBeInstanceOf(StorybookDocsError);
		await expect(failure).rejects.toMatchObject({
			tool: 'docs.show',
			input: { id: 'missing' },
			message: expect.stringContaining('Component not found: "missing".')
		});
	});
});
