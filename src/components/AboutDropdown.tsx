import { Popover, Transition } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/solid";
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
	return (
		<Popover className="relative">
			{({ open }) => (
				<>
					<Popover.Button className="text-brand-primary group hover-brand focus-brand-without-border ml-2 inline-flex items-center rounded-md p-2 text-base font-medium">
						<span>About</span>
						<ChevronDownIcon
							className="text-brand-primary group-hover:text-brand-blue ml-2 h-5 w-5"
							aria-hidden="true"
						/>
					</Popover.Button>
					<Transition
						show={open}
						as={React.Fragment}
						enter="transition ease-out duration-200"
						enterFrom="opacity-0 translate-y-1"
						enterTo="opacity-100 translate-y-0"
						leave="transition ease-in duration-150"
						leaveFrom="opacity-100 translate-y-0"
						leaveTo="opacity-0 translate-y-1"
					>
						<Popover.Panel
							static
							className="absolute left-1/2 z-10 mt-3 w-screen max-w-xs -translate-x-1/2 transform px-2 sm:px-0"
						>
							<div className="bg-brand-secondary flex flex-col space-y-4 overflow-hidden rounded-lg p-4 shadow-lg">
								{options.map((item) => (
									<Link
										href={item.href}
										key={item.name}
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
						</Popover.Panel>
					</Transition>
				</>
			)}
		</Popover>
	);
};
