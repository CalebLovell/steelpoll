import { ErrorMessage } from "@components/ErrorMessage";

const ServerErrorPage = () => (
	<ErrorMessage
		title="Something Went Wrong"
		message="The error has been reported. Please try again in a few minutes."
	/>
);

export default ServerErrorPage;
