import { useRedirectIfLoggedIn } from "@components/AuthProvider";
import { PageWrapper } from "@components/PageWrapper";

import { EyeIcon, EyeSlashIcon } from "@heroicons/react/20/solid";
import {
	useEmailSignup,
	useGithubLogin,
	useGoogleLogin,
} from "@hooks/authentication";
import type { SignupRequest } from "@utils/userTypes";
import Link from "next/link";
import * as React from "react";
import { useForm } from "react-hook-form";

const SignupPage = () => {
	const { mutate: createAuthWithEmail, isPending } = useEmailSignup();
	const { mutate: githubAuth } = useGithubLogin();
	const { mutate: googleAuth } = useGoogleLogin();

	const [passwordIsVisible, setPasswordIsVisible] = React.useState(false);
	const { register, handleSubmit } = useForm({
		defaultValues: {
			name: "",
			email: "",
			password: "",
			comment: "",
		},
	});

	const onSubmit = (x: SignupRequest) => {
		createAuthWithEmail(x);
	};

	useRedirectIfLoggedIn("/");

	const metadata = {
		title: "Sign Up - SteelPoll",
		description: "Sign Up for a free SteelPoll account",
	};

	return (
		<PageWrapper metadata={metadata}>
			<main className="min-h-content bg-brand-primary page-container flex items-center justify-center">
				<div className="bg-brand-secondary my-4 max-w-sm rounded-lg px-4 py-4 shadow-sm sm:px-10 sm:py-8">
					<h1 className="text-brand-primary mb-3 text-center text-2xl font-extrabold">
						Sign Up
					</h1>
					<form onSubmit={handleSubmit(onSubmit)}>
						<div>
							<label
								htmlFor="name"
								className="text-brand-accent text-sm font-medium"
							>
								Name
							</label>
							<input
								{...register("name")}
								id="name"
								type="text"
								placeholder="John Doe"
								autoComplete="name"
								className="placeholder-brand bg-brand-secondary border-brand text-brand-primary focus-brand-with-border mt-2 w-full rounded-md border shadow-xs sm:text-sm"
							/>
						</div>
						<div className="mt-5">
							<label
								htmlFor="email"
								className="text-brand-accent text-sm font-medium"
							>
								Email Address
							</label>
							<input
								{...register("email")}
								id="email"
								type="email"
								placeholder="john@example.com"
								autoComplete="email"
								required
								className="placeholder-brand bg-brand-secondary border-brand text-brand-primary focus-brand-with-border mt-2 w-full rounded-md border shadow-xs sm:text-sm"
							/>
						</div>

						<div className="mt-5">
							<label
								htmlFor="password"
								className="text-brand-accent text-sm font-medium"
							>
								Password
							</label>
							<div className="relative mt-2">
								<input
									{...register("password")}
									id="password"
									type={passwordIsVisible ? "text" : "password"}
									autoComplete="new-password"
									required
									className="placeholder-brand bg-brand-secondary border-brand text-brand-primary focus-brand-with-border w-full rounded-md border pr-10 shadow-xs sm:text-sm"
								/>
								<button
									type="button"
									className="focus-brand-without-border absolute top-0 right-1 bottom-0 rounded-md p-2"
									onClick={() => {
										setPasswordIsVisible(!passwordIsVisible);
									}}
								>
									<span className="sr-only">
										{passwordIsVisible ? "Hide Password" : "Show password"}
									</span>
									{passwordIsVisible ? (
										<EyeSlashIcon className="text-brand-primary h-4 w-4" />
									) : (
										<EyeIcon className="text-brand-primary h-4 w-4" />
									)}
								</button>
							</div>
						</div>

						{/* Hidden from people and screen readers. Bots that fill in every field give themselves away */}
						<div
							aria-hidden="true"
							className="absolute h-px w-px overflow-hidden"
							style={{ left: "-9999px" }}
						>
							<label htmlFor="comment">Comment</label>
							<input
								{...register("comment")}
								id="comment"
								type="text"
								tabIndex={-1}
								autoComplete="off"
							/>
						</div>

						<button
							type="submit"
							disabled={isPending}
							className="focus-brand-with-border mt-6 w-full rounded-md border border-transparent bg-sky-700 px-4 py-2 text-sm font-medium text-white shadow-xs"
						>
							Sign Up
						</button>
					</form>

					<div className="mt-6">
						<div className="relative">
							<div className="absolute inset-0 flex items-center">
								<div className="border-brand w-full border-t"></div>
							</div>
							<div className="relative flex justify-center text-sm">
								<span className="text-brand-primary bg-brand-secondary px-2">
									Or continue with
								</span>
							</div>
						</div>

						<div className="mt-6 grid grid-cols-2 gap-3">
							<button
								type="button"
								onClick={() => githubAuth()}
								className="text-brand-primary bg-brand-secondary border-brand focus-brand-with-border hover-brand inline-flex w-full justify-center rounded-md border px-4 py-2 text-sm font-medium shadow-xs"
							>
								<span className="sr-only">Sign up with GitHub</span>
								<svg
									className="h-5 w-5"
									fill="currentColor"
									viewBox="0 0 20 20"
									aria-hidden="true"
								>
									<path
										fillRule="evenodd"
										d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z"
										clipRule="evenodd"
									/>
								</svg>
							</button>
							<button
								type="button"
								onClick={() => googleAuth()}
								className="text-brand-primary bg-brand-secondary border-brand focus-brand-with-border hover-brand inline-flex w-full justify-center rounded-md border px-4 py-2 text-sm font-medium shadow-xs"
							>
								<span className="sr-only">Sign up with Google</span>
								<svg
									className="h-5 w-5"
									aria-hidden="true"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
								</svg>
							</button>
						</div>
					</div>
					<p className="text-brand-secondary mt-5 max-w-sm text-center text-xs">
						By signing up, you agree to the{" "}
						<Link href="/privacy" className="link-brand">
							Privacy Policy
						</Link>{" "}
						and{" "}
						<Link href="/terms" className="link-brand">
							Terms of Use
						</Link>
					</p>
				</div>
			</main>
		</PageWrapper>
	);
};

export default SignupPage;
