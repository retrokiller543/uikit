import { expect, test } from 'vitest';
import { elementSizes, isTrackLength } from './length.js';

test.each([
	'16rem',
	'240px',
	'0',
	'auto',
	'.5fr',
	'1.5em',
	'25%',
	' 12vw ',
	'minmax(12rem, 20%)',
	'min(20rem, 30vw)',
	'max(10rem, 20vw, 5%)',
	'fit-content(18rem)',
	'clamp(12rem, 25%, 20rem)',
	'minmax(min(10rem, 20%), max(2em, 4rem))',
	'1fr',
	'min-content',
	'max-content',
	'minmax(10rem, 1fr)',
	'minmax(auto, max-content)',
	'minmax(0, 1fr)',
	'fit-content(50%)',
	'10dvmin',
	'2cqi',
	'12Q',
	'1rlh',
	'16rch',
	'2rex',
	'2rcap',
	'2ric'
])('accepts %j', (value) => {
	expect(isTrackLength(value)).toBe(true);
});

test.each<unknown>([
	16,
	undefined,
	null,
	{},
	'',
	'16',
	'-2rem',
	'rem',
	'calc(100% - 2rem)',
	'16rem 2rem',
	'16rem;color:red',
	'16rem}body{display:none',
	'"16rem"',
	"url('x')",
	'var(--size)',
	'minmax(12rem)',
	'clamp(1rem, 2rem)',
	'fit-content(1rem, 2rem)',
	'min()',
	'minmax(1rem, 2rem))',
	'minmax((1rem, 2rem)',
	'min(1rem,)',
	'minmax(1rem, 2rem); x',
	'1s',
	'1rs',
	'1rvw',
	'10abc',
	'1.px',
	'minmax(1fr, 20rem)',
	'minmax(min-content, fit-content(1rem))',
	'minmax(minmax(1rem, 2rem), 3rem)',
	'minmax(10s, 1fr)',
	'min(1fr, 10px)',
	'max(1fr, 4rem)',
	'max(auto, 4rem)',
	'min(min-content, 4rem)',
	'clamp(1rem, auto, 9rem)',
	'min(0, 10px)',
	'fit-content(1fr)',
	'fit-content(auto)'
])('rejects %j', (value) => {
	expect(isTrackLength(value)).toBe(false);
});

test.each<[string, ReturnType<typeof elementSizes>]>([
	['16rem', { size: '16rem' }],
	['clamp(1rem, 50%, 9rem)', { size: 'clamp(1rem, 50%, 9rem)' }],
	['minmax(min(10rem, 50%), 20rem)', { min: 'min(10rem, 50%)', max: '20rem' }],
	['fit-content(20rem)', { max: '20rem' }],
	['1fr', {}],
	['minmax(10rem, 1fr)', {}]
])('%s gives an element those sizes', (track, sizes) => {
	expect(elementSizes(track)).toEqual(sizes);
});
