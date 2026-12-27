import dynamic from "next/dynamic";
import { AboutDropdown } from "./AboutDropdown";
import { useAuthUser } from "./AuthProvider";
import { DarkModeButton } from "./DarkModeButton";
import { Link } from "./Link";
import { Logo } from "./Logo";
import { MobileMenuButton } from "./MobileMenuButton";

const ProfileDropdown = dynamic(() =>
	import("./ProfileDropdown").then((x) => x.ProfileDropdown),
);

export const Header = () => {
	const authUser = useAuthUser();

	return (
		<>
			<div className="bg-brand-gradient h-1" />
			<header className="bg-brand-secondary page-container flex h-14 items-center justify-center shadow-md">
				<div className="w-full max-w-7xl">
					<div className="flex h-full items-center justify-between md:hidden">
						<MobileMenuButton />
						<DarkModeButton />
					</div>
					<nav className="hidden h-full items-center justify-between md:flex">
						<div className="flex items-center md:space-x-2">
							<Logo label={"SteelPoll"} />
							<Link href="/create" label={"Create a Poll"} variant="link" />
							<Link href="/polls" label={"Explore Polls"} variant="link" />
							<AboutDropdown />
						</div>
						<div className="flex items-center md:space-x-2 xl:space-x-10">
							<div className="flex items-center space-x-2">
								{/* <LanguageButton /> */}
								<DarkModeButton />
							</div>
							<div className="flex items-center md:space-x-2">
								{authUser.id ? (
									<ProfileDropdown />
								) : (
									<>
										<Link href="/login" label={"Log In"} variant="link" />
										<Link href="/signup" label={"Sign Up"} variant="button" />
									</>
								)}
							</div>
						</div>
					</nav>
				</div>
			</header>
		</>
	);
};
