import { useAuthUser, useRedirectIfLoggedOut } from "@components/AuthProvider";
import { PageWrapper } from "@components/PageWrapper";
import { Polls } from "@components/Polls";
import { UserIcon } from "@heroicons/react/20/solid";
import { useDeleteAccount } from "@hooks/authentication";
import { useUserPolls } from "@hooks/polls";
import { useUser } from "@hooks/user";
import dayjs from "dayjs";

const AccountPage = () => {
	const authUser = useAuthUser();
	const { data: user } = useUser(authUser.id);
	const { data: polls } = useUserPolls(authUser.id);
	const { mutate: deleteAccount, isPending: isDeleting } = useDeleteAccount();

	useRedirectIfLoggedOut("/login");

	const onDeleteUser = () => {
		const res = confirm(
			`Are you sure? This will permanently delete your account and all of your polls, including their votes. This action is irreversible!\n\nVotes you cast on other people's polls will still be counted, but will no longer be linked to you.`,
		);
		if (res) deleteAccount();
	};

	const date = user?.createdAt
		? dayjs(user?.createdAt).format("MMMM D, YYYY")
		: "";

	const metadata = {
		title: "Account - SteelPoll",
		description: "View your account details",
	};

	return (
		<PageWrapper metadata={metadata}>
			<main className="min-h-content bg-brand-primary page-container flex justify-center">
				<div className="flex w-full max-w-7xl flex-col items-center">
					<div className="mt-4 flex flex-col items-center space-y-3">
						<div className="bg-brand-secondary flex h-32 w-32 items-center justify-center rounded-full">
							<UserIcon className="text-brand-primary h-16 w-16" />
						</div>
						<p className="text-brand-primary text-3xl font-medium">
							{user?.name}
						</p>
						<p className="text-md text-brand-primary font-normal">
							{user?.email}
						</p>
						<p className="text-brand-primary pb-1 text-sm font-normal">
							Account created on {date}
						</p>
						<button
							type="button"
							onClick={onDeleteUser}
							disabled={isDeleting || !authUser.id}
							className="btn-primary px-4 py-1 text-sm font-normal"
						>
							Delete Account
						</button>
					</div>
					<h1 className="text-brand-primary w-full pt-2 pl-2 text-left text-2xl font-medium">
						My Polls
					</h1>
					<Polls polls={polls} />
				</div>
			</main>
		</PageWrapper>
	);
};

export default AccountPage;
