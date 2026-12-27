import { ChevronDownIcon } from "@heroicons/react/20/solid";
import Link from "next/link";
import * as React from "react";

export const AboutDropdown = () => {
	const options = [
		{
			name: "Tech Stack",
			description: "Learn about how this site was built",
			href: "/tech",
		},
		{
			name: "Privacy Policy",
			description: "Learn how this site protects your privacy",
			href: "/privacy",
		},
		{
			name: "Terms of Use",
			description: "Learn about the rules for using this site",
			href: "/terms",
		},
	];
	const [isOpen, setIsOpen] = React.useState(false);
	const container = React.useRef<HTMLDivElement>(null);
	const button = React.useRef<HTMLButtonElement>(null);

	React.useEffect(() => {
		if (!isOpen) return;
		const closeOnOutsideClick = (event: PointerEvent) => {
			if (!container.current?.contains(event.target as Node)) setIsOpen(false);
		};
		document.addEventListener("pointerdown", closeOnOutsideClick);
		return () =>
			document.removeEventListener("pointerdown", closeOnOutsideClick);
	}, [isOpen]);

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: only listens for keys and focus on the button and links inside
		<div
			ref={container}
			className="relative"
			onKeyDown={(event) => {
				if (event.key !== "Escape" || !isOpen) return;
				setIsOpen(false);
				button.current?.focus();
			}}
			onBlur={(event) => {
				// Something outside the menu got the focus
				if (
					event.relatedTarget &&
					!event.currentTarget.contains(event.relatedTarget)
				)
					setIsOpen(false);
			}}
		>
			<button
				ref={button}
				type="button"
				aria-expanded={isOpen}
				onClick={() => setIsOpen(!isOpen)}
				className="text-brand-primary group hover-brand focus-brand-without-border ml-2 inline-flex items-center rounded-md p-2 text-base font-medium"
			>
				<span>About</span>
				<ChevronDownIcon
					className="text-brand-primary group-hover:text-brand-blue ml-2 h-5 w-5"
					aria-hidden="true"
				/>
			</button>
			{isOpen && (
				<div className="absolute left-1/2 z-10 mt-3 w-screen max-w-xs -translate-x-1/2 transform px-2 sm:px-0">
					<div className="animate-appear bg-brand-secondary flex flex-col space-y-4 overflow-hidden rounded-lg p-4 shadow-lg">
						{options.map((item) => (
							<Link
								href={item.href}
								key={item.name}
								onClick={() => setIsOpen(false)}
								className="hover-brand focus-brand-without-border rounded-md p-2 transition duration-150 ease-in-out hover:bg-gray-100 dark:hover:bg-gray-700"
							>
								<p className="text-brand-primary text-base font-medium">
									{item.name}
								</p>
								<p className="text-brand-secondary mt-1 text-sm">
									{item.description}
								</p>
							</Link>
						))}
					</div>
				</div>
			)}
		</div>
	);
};
