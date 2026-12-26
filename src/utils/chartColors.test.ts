import { expect, it } from 'vitest';
import { createChoiceColors } from './chartColors';

it(`gives every choice a different color, whether its id is a number or text`, () => {
	const ids = [0, 1, 2, 3, 4];
	const color = createChoiceColors(ids);
	expect(new Set(ids.map(color)).size).toBe(5);
	expect(ids.map(id => color(String(id)))).toEqual(ids.map(color));
});
