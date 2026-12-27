import Link from "next/link";
import { useGlobalDispatch } from "./GlobalProvider";
import { PieSVG } from "./PieSVG";

interface Props {
	label: string;
}

export const Logo = ({ label }: Props) => {
	const globalDispatch = useGlobalDispatch();
	return (
		<Link
			href="/"
			className="text-brand-primary hover-brand focus-brand-without-border flex items-center rounded-md p-2 font-medium transition duration-150 ease-in-out lg:px-4"
			onClick={() =>
				globalDispatch({ type: "SET_MOBILE_NAV_OPEN", payload: false })
			}
		>
			<PieSVG />
			<span className="ml-2">{label}</span>
		</Link>
	);
};
