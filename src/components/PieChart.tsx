import { createChoiceColors } from "@utils/chartColors";
import * as d3 from "d3";
import type * as React from "react";

interface ArcProps {
	d: d3.PieArcDatum<PieData>;
	createArc: d3.Arc<unknown, d3.PieArcDatum<PieData>>;
	color: (choiceId: PieData["choiceId"]) => string | undefined;
}

const Arc = ({ d, createArc, color }: ArcProps) => {
	const choiceTextFits = d.endAngle - d.startAngle > 0.75;

	return (
		<g key={d.data.choiceId}>
			<path
				className="fill-current"
				d={createArc(d) ?? undefined}
				color={color(d.data.choiceId)}
			/>
			{choiceTextFits ? (
				<text
					className="text-xl font-bold"
					transform={`translate(${createArc.centroid(d)})`}
					textAnchor="middle"
					alignmentBaseline="middle"
					y={-12}
				>
					Choice {d.data.choiceId + 1}
				</text>
			) : null}
			<text
				className="text-xl font-medium"
				transform={`translate(${createArc.centroid(d)})`}
				textAnchor="middle"
				alignmentBaseline="middle"
				y={choiceTextFits ? 12 : 0}
			>
				{(d.value * 100).toFixed(1)}%
			</text>
		</g>
	);
};

interface PieData {
	choiceId: number;
	value: number;
}

interface Props {
	data: PieData[];
}

export const PieChart: React.FC<Props> = ({ data }) => {
	const filteredData = data.filter((x) => !(x.value === 0));
	const innerRadius = 60;
	const outerRadius = 200;

	const createPie = d3
		.pie<PieData>()
		.padAngle(0.04)
		.value((d) => d.value)
		.sortValues(null);
	const createArc = d3
		.arc<d3.PieArcDatum<PieData>>()
		.innerRadius(innerRadius)
		.outerRadius(outerRadius)
		.cornerRadius(8);
	const pieData = createPie(filteredData);

	const color = createChoiceColors(data.map((d) => d.choiceId));

	return (
		<svg viewBox="0 0 400 400" aria-hidden="true">
			<g transform={`translate(${outerRadius} ${outerRadius})`}>
				{pieData.map((d) => (
					<Arc
						key={d.data.choiceId}
						d={d}
						createArc={createArc}
						color={color}
					/>
				))}
			</g>
		</svg>
	);
};
