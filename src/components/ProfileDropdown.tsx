import { Menu, Transition } from "@headlessui/react";
import { UserCircleIcon } from "@heroicons/react/outline";
import { useLogout } from "@hooks/authentication";
import * as React from "react";

export const ProfileDropdown = () => {
	const { mutate: logout } = useLogout();
	return (
		<Menu as="div" className="relative ml-4 flex-shrink-0">
			{({ open }) => (
				<>
					<Menu.Button className="text-brand-primary hover-brand focus-brand-without-border flex rounded-md p-2 text-sm">
						<span className="sr-only">Open user menu</span>
						<UserCircleIcon className="h-6 w-6" />
					</Menu.Button>
					<Transition
						show={open}
						as={React.Fragment}
						enter="transition ease-out duration-100"
						enterFrom="transform opacity-0 scale-95"
						enterTo="transform opacity-100 scale-100"
						leave="transition ease-in duration-75"
						leaveFrom="transform opacity-100 scale-100"
						leaveTo="transform opacity-0 scale-95"
					>
						<Menu.Items
							static
							className="bg-brand-secondary focus-brand-without-border absolute right-0.5 mt-2 w-48 origin-top-right rounded-md py-1 shadow-lg"
						>
							<Menu.Item
								as="a"
								href="/account"
								className="text-brand-primary hover-brand block w-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
							>
								My Account
							</Menu.Item>
							<Menu.Item
								as="button"
								type="button"
								onClick={() => logout()}
								className="text-brand-primary hover-brand block w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
							>
								Log Out
							</Menu.Item>
						</Menu.Items>
					</Transition>
				</>
			)}
		</Menu>
	);
};
