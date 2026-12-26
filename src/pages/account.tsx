import { useAuthUser, useRedirectIfLoggedOut } from '@components/AuthProvider';
import { useDeleteAccount } from '@hooks/authentication';
import { useUser } from '@hooks/user';

import { PageWrapper } from '@components/PageWrapper';
import { Polls } from '@components/Polls';
import { UserIcon } from '@heroicons/react/solid';
import dayjs from 'dayjs';
import { useUserPolls } from '@hooks/polls';

const AccountPage = () => {
	const authUser = useAuthUser();
	const { data: user } = useUser(authUser.id);
	const { data: polls } = useUserPolls(authUser.id);
	const { mutate: deleteAccount, isPending: isDeleting } = useDeleteAccount();

	useRedirectIfLoggedOut(`/login`);

	const onDeleteUser = () => {
		const res = confirm(
			`Are you sure? This will permanently delete your account and all of your polls, including their votes. This action is irreversible!\n\nVotes you cast on other people's polls will still be counted, but will no longer be linked to you.`
		);
		if (res) deleteAccount();
	};

	const date = user?.createdAt ? dayjs(user?.createdAt).format(`MMMM D, YYYY`) : ``;

	const metadata = {
		title: `Account - SteelPoll`,
		description: `View your account details`,
	};

	return (
		<PageWrapper metadata={metadata}>
			<main className='container flex justify-center min-h-content bg-brand-primary'>
				<div className='flex flex-col items-center w-full max-w-7xl'>
					<div className='flex flex-col items-center mt-4 space-y-3'>
						<div className='flex items-center justify-center w-32 h-32 rounded-full bg-brand-secondary '>
							<UserIcon className='w-16 h-16 text-brand-primary' />
						</div>
						<p className='text-3xl font-medium text-brand-primary'>{user?.name}</p>
						<p className='font-normal text-md text-brand-primary'>{user?.email}</p>
						<p className='pb-1 text-sm font-normal text-brand-primary'>
							Account created on{` `}
							{date}
						</p>
						<button type='button' onClick={onDeleteUser} disabled={isDeleting} className='px-4 py-1 text-sm font-normal btn-primary'>
							Delete Account
						</button>
					</div>
					<h1 className='w-full pt-2 pl-2 text-2xl font-medium text-left text-brand-primary'>My Polls</h1>
					<Polls polls={polls} />
				</div>
			</main>
		</PageWrapper>
	);
};

export default AccountPage;
