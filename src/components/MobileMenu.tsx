import { Link as MyLink } from "@components/Link";
import { Logo } from "@components/Logo";
import { MobileMenuButton } from "@components/MobileMenuButton";
import { useLogout } from "@hooks/authentication";
import Link from "next/link";
import * as React from "react";
import FocusLock from "react-focus-lock";
import { useAuthUser } from "./AuthProvider";
import { useGlobalDispatch } from "./GlobalProvider";

export const MobileMenu = () => {
	const globalDispatch = useGlobalDispatch();
	const authUser = useAuthUser();
	const { mutate: logout } = useLogout();

	React.useEffect(() => {
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape")
				globalDispatch({ type: "SET_MOBILE_NAV_OPEN", payload: false });
		};
		document.addEventListener("keydown", closeOnEscape);
		return () => document.removeEventListener("keydown", closeOnEscape);
	}, [globalDispatch]);

	return (
		<FocusLock>
			<div className="absolute inset-x-0 top-0 z-20 m-2 origin-top-right transform transition">
				<div className="bg-brand-secondary min-height-mobile divide-y-2 divide-gray-100 rounded-lg shadow-lg dark:divide-gray-700">
					<div className="flex items-center justify-between p-2">
						<MobileMenuButton />
						<Logo label={"SteelPoll"} />
					</div>
					<nav className="flex flex-col items-start space-y-2 p-2">
						<p className="text-brand-secondary mt-2 ml-2 text-sm font-semibold tracking-wider uppercase">
							{"Website"}
						</p>
						<MyLink href="/create" label="Create a Poll" variant="mobile" />
						<MyLink href="/polls" label="Explore Polls" variant="mobile" />
						<p className="text-brand-secondary ml-2 text-sm font-semibold tracking-wider uppercase">
							{"About"}
						</p>
						<MyLink href="/tech" label="Tech Stack" variant="mobile" />
						<p className="text-brand-secondary ml-2 text-sm font-semibold tracking-wider uppercase">
							{"Legal"}
						</p>
						<MyLink href="/privacy" label="Privacy Policy" variant="mobile" />
						<MyLink href="/terms" label="Terms of Use" variant="mobile" />
						{authUser.id && (
							<>
								<p className="text-brand-secondary ml-2 text-sm font-semibold tracking-wider uppercase">
									{"Account"}
								</p>
								<MyLink href="/account" label={"My Account"} variant="mobile" />
								<button
									type="button"
									onClick={() => logout()}
									className="focus-brand-without-border hover-brand text-brand-primary ml-6 rounded-md p-2 text-left font-medium transition duration-150 ease-in-out lg:px-4"
								>
									Logout
								</button>
							</>
						)}
						{!authUser.id && (
							<div className="w-full">
								<div className="flex flex-col p-2">
									<Link
										href="/signup"
										className="btn-primary p-2 text-center font-medium"
										onClick={() =>
											globalDispatch({
												type: "SET_MOBILE_NAV_OPEN",
												payload: false,
											})
										}
									>
										Sign Up
									</Link>
								</div>
								<div className="flex items-center justify-center p-2">
									<p className="text-brand-secondary pr-2 text-center font-medium">
										Already have an account?
									</p>
									<Link
										href="/login"
										className="text-brand-primary hover-brand focus-brand-without-border rounded-md p-1 text-base font-semibold"
										onClick={() =>
											globalDispatch({
												type: "SET_MOBILE_NAV_OPEN",
												payload: false,
											})
										}
									>
										Log In
									</Link>
								</div>
							</div>
						)}
					</nav>
				</div>
			</div>
		</FocusLock>
	);
};
