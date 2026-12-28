import { MoonIcon, SunIcon } from "@heroicons/react/20/solid";
import { useTheme } from "next-themes";
import * as React from "react";

export const DarkModeButton = () => {
	const [mounted, setMounted] = React.useState(false);
	const { theme, setTheme } = useTheme();

	// Wait for theme to load
	React.useEffect(() => setMounted(true), []);

	return (
		<button
			name="dark-mode-toggle"
			aria-label={"Toggle dark mode"}
			type="button"
			className="focus-brand-without-border hover-brand text-brand-primary rounded-md p-2"
			onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
		>
			{mounted &&
				(theme === "dark" ? (
					<SunIcon className="h-6 w-6" />
				) : (
					<MoonIcon className="h-6 w-6" />
				))}
		</button>
	);
};
