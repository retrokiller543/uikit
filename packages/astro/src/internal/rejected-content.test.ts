import { expect, test } from 'vitest';
import { Breadcrumbs } from '../components/breadcrumbs/index.js';
import { Button } from '../components/button/index.js';
import { CheckboxGroup } from '../components/checkbox-group/index.js';
import { Checkbox } from '../components/checkbox/index.js';
import { EmptyState } from '../components/empty-state/index.js';
import { Input } from '../components/field/index.js';
import { Meter } from '../components/meter/index.js';
import { PageHeader } from '../components/page-header/index.js';
import { ProgressBar } from '../components/progress-bar/index.js';
import { RadioGroup } from '../components/radio-group/index.js';
import { Select } from '../components/select/index.js';
import { Separator } from '../components/separator/index.js';
import { Skeleton, SkeletonLines } from '../components/skeleton/index.js';
import { Spinner } from '../components/spinner/index.js';
import { Steps } from '../components/steps/index.js';
import { Switch } from '../components/switch/index.js';
import { Textarea } from '../components/textarea/index.js';
import { ValidationSummary } from '../components/validation-summary/index.js';
import ForwardingContent from '../test/fixtures/ForwardingContent.astro';
import { render, renderRoot, type Component } from '../test/render.js';

/** A component under test, with the hint its error gives and what it needs to render. */
type Case = {
	name: string;
	component: Component;
	hint?: string;
	props?: Record<string, unknown>;
	slots?: Record<string, string>;
};

const options = [{ value: 'sek', label: 'Swedish krona' }];
const labelHint = 'the label as the "label" prop or slot';
const group = { legend: 'Currency', options };

/** Every component that takes no content between its tags, with what it needs to render. */
const cases: Case[] = [
	{
		name: 'Breadcrumbs',
		component: Breadcrumbs,
		hint: 'the trail as "items"',
		props: { items: [{ id: 'home', label: 'Home' }] }
	},
	{ name: 'Button', component: Button, hint: labelHint, props: { label: 'Save' } },
	{ name: 'Checkbox', component: Checkbox, hint: labelHint, props: { label: 'Accept' } },
	{
		name: 'CheckboxGroup',
		component: CheckboxGroup,
		hint: 'the checkboxes as "options"',
		props: group
	},
	{
		name: 'EmptyState',
		component: EmptyState,
		hint: 'the text as the "description" slot',
		props: { title: 'No accounts' }
	},
	{ name: 'Input', component: Input, hint: 'the text as "value"' },
	{ name: 'Meter', component: Meter, hint: 'the measurement as "value"', props: { value: 1 } },
	{
		name: 'PageHeader',
		component: PageHeader,
		hint: 'the heading as the "title" slot',
		slots: { title: '<h1>Accounts</h1>' }
	},
	{ name: 'ProgressBar', component: ProgressBar, hint: 'the progress as "value"' },
	{ name: 'RadioGroup', component: RadioGroup, hint: 'the radios as "options"', props: group },
	{ name: 'Select', component: Select, hint: 'the choices as "options"', props: { options } },
	{ name: 'Separator', component: Separator },
	{ name: 'Skeleton', component: Skeleton },
	{ name: 'SkeletonLines', component: SkeletonLines },
	{ name: 'Spinner', component: Spinner, hint: 'the text as "label"' },
	{
		name: 'Steps',
		component: Steps,
		hint: 'the steps as "steps"',
		props: { steps: [{ id: 'placed', label: 'Placed', status: 'current' }] }
	},
	{ name: 'Switch', component: Switch, hint: labelHint, props: { label: 'Notify' } },
	{ name: 'Textarea', component: Textarea, hint: 'the text as "value"' },
	{
		name: 'ValidationSummary',
		component: ValidationSummary,
		hint: 'the problems as "issues"',
		props: { issues: [{ targetId: 'name', message: 'Enter a name.' }] }
	}
];

test.each(cases)(
	'$name throws for content between its tags',
	async ({ name, component, hint, props, slots }) => {
		const rendered = render(component, { props, slots: { ...slots, default: '<b>kept</b>' } });
		const problem = hint ? `pass ${hint}, not` : 'takes no content';

		await expect(rendered).rejects.toThrow(`${name}: ${problem} between its tags.`);
	}
);

test.each(cases)(
	'$name renders with blank content between its tags',
	async ({ component, props = {}, slots }) => {
		const blank = { props, slots: { ...slots, default: ' \n<!-- none --> ' } };
		const forwarded = { props: { of: component, props }, slots };

		await expect(renderRoot(component, blank)).resolves.toBeDefined();
		await expect(renderRoot(ForwardingContent, forwarded)).resolves.toBeDefined();
	}
);
