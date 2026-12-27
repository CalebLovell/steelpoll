import { ErrorMessage } from "@components/ErrorMessage";

const NotFoundPage = () => (
	<ErrorMessage
		title="Page Not Found"
		message="This page doesn't exist. If it was a poll, check that you have the whole link."
	/>
);

export default NotFoundPage;
