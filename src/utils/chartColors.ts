import * as d3 from 'd3';

type ChoiceId = string | number;

/**
 * Gives each choice its own color. Pass every choice, including those without votes,
 * so that the chart and the table agree.
 */
export const createChoiceColors = (choiceIds: ChoiceId[]) => {
	const colors: string[] = d3.quantize(t => d3.interpolateSinebow(t * 0.91 + 0.05), choiceIds.length + 1).reverse();
	const colorByChoice = new Map(choiceIds.map((id, i) => [Number(id), colors[i]]));
	return (id: ChoiceId) => colorByChoice.get(Number(id));
};
