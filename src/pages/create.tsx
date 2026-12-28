import { useAuthUser } from "@components/AuthProvider";
import { LoadingSpinner } from "@components/LoadingSpinner";
import { PageWrapper } from "@components/PageWrapper";
import { useToasts } from "@components/Toasts";
import { MinusIcon, PlusIcon } from "@heroicons/react/20/solid";
import { useCreatePoll } from "@hooks/polls";
import { usePageIsLoading } from "@hooks/usePageIsLoading";
import { newPollRequestSchema } from "@utils/dataSchemas";
import { INSTANT_RUNOFF } from "@utils/pollTypes";
import { reportError } from "@utils/sentry";
import { useFieldArray, useForm } from "react-hook-form";
import { assert, StructError } from "superstruct";

interface FormValues {
	title: string;
	description: string;
	choices: { choice: string }[];
	votingSystems: {
		id: number;
		slug: string;
		name: string;
		description: string;
		selected: boolean;
	}[];
	options: { private: boolean; protected: boolean };
}

const CreatePage = () => {
	const authUser = useAuthUser();
	const pageIsLoading = usePageIsLoading();
	const { addToast } = useToasts();
	const { mutate: createPoll, isPending: isLoading } = useCreatePoll();

	const votingSystems = [
		{
			id: 0,
			slug: "first-past-the-post",
			name: "First Past the Post",
			description:
				"Also known as Winner Take All, the choice with a plurality of votes wins",
		},
		{
			id: 1,
			slug: INSTANT_RUNOFF,
			name: "Ranked Choice",
			description: `Rank each choice in order of preference. Also known as Instant Runoff: the choice with the fewest votes is eliminated and its votes move to each voter's next choice, until one choice has more than half of the votes`,
		},
		{
			id: 2,
			slug: "STAR",
			name: "Score then Automatic Runoff (STAR)",
			description:
				"Rank each choice between 1 and 5. The two choices with the highest total scores will compete in an instant runoff, which will select the choice preferred on more ballots as the final winner. This system allows voters to weight their preferences",
		},
	];

	const { control, register, handleSubmit } = useForm<FormValues>({
		defaultValues: {
			title: "",
			description: "",
			choices: [{ choice: "" }, { choice: "" }, { choice: "" }],
			votingSystems: votingSystems.map((x) => {
				return { ...x, selected: false };
			}),
			options: {
				private: false,
				protected: false,
			},
		},
	});
	const choicesFieldArray = useFieldArray({
		control,
		name: "choices",
		keyName: "key",
	});
	const votingSystemsArray = useFieldArray({
		control,
		name: "votingSystems",
		keyName: "key",
	});

	const onSubmit = (form: FormValues) => {
		const formattedData = {
			...form,
			userId: authUser.id,
			choices: form.choices.map(({ choice }, id) => ({ id, choice })),
			votingSystems: form.votingSystems
				.filter((x) => x.selected)
				.map(({ id, slug }) => ({ id, slug })),
		};
		try {
			assert(formattedData, newPollRequestSchema);
			createPoll(formattedData);
		} catch (error) {
			if (error instanceof StructError) {
				switch (error.key) {
					case "title":
						return addToast(
							"Please enter a title that is no more than 100 characters long.",
							{ appearance: "error" },
						);
					case "description":
						return addToast(
							"Please enter a description that is no more than 2000 characters long.",
							{ appearance: "error" },
						);
					case "choices":
						return addToast(
							"Please enter between 2 and 20 choices, no more than 500 characters long each.",
							{ appearance: "error" },
						);
					case "votingSystems":
						return addToast(
							"Please choose at least one type of voting system.",
							{ appearance: "error" },
						);
					default:
						// Not the error itself, whose message contains what the person typed
						reportError(new Error(`Unexpected validation error: ${error.key}`));
						return addToast(
							"An unexpected error has been logged. Please try again later.",
							{ appearance: "error" },
						);
				}
			}
		}
	};

	const metadata = {
		title: "Create a Poll - SteelPoll",
		description: "Create three different kinds of polls",
	};

	return (
		<PageWrapper metadata={metadata}>
			<main className="min-h-content bg-brand-primary page-container flex justify-center">
				<div className="flex w-full max-w-7xl items-center justify-center sm:px-1.5">
					<form
						className="bg-brand-secondary my-4 w-full rounded-lg px-4 py-8 shadow-sm sm:px-10"
						onSubmit={handleSubmit(onSubmit)}
						autoComplete="off"
					>
						<div className="flex justify-center">
							<h1 className="text-brand-primary mb-2 text-center text-3xl font-bold">
								Create a Poll
							</h1>
						</div>
						<label
							htmlFor="title"
							className="text-brand-primary block text-base font-semibold"
						>
							Title
						</label>
						<input
							{...register("title")}
							id="title"
							className="placeholder-brand bg-brand-secondary border-brand text-brand-primary focus-brand-with-border mt-1 block w-full rounded-md border shadow-xs sm:text-sm"
							placeholder="Add a title here..."
							type="text"
							required
							maxLength={100}
						/>
						<div className="mt-4 flex items-end justify-between">
							<label
								htmlFor="description"
								className="text-brand-primary block text-base font-semibold"
							>
								Description
							</label>
							<span className="text-brand-secondary cursor-default text-sm italic">
								Optional
							</span>
						</div>
						<div className="mt-1">
							<textarea
								{...register("description")}
								id="description"
								className="placeholder-brand border-brand bg-brand-secondary text-brand-primary focus-brand-with-border mt-1 block w-full rounded-md border shadow-xs sm:text-sm"
								placeholder="Add a description here..."
								rows={3}
								maxLength={2000}
							/>
						</div>
						<div className="mt-4 flex">
							<p className="text-brand-primary inline-flex text-base font-semibold">
								Choices
							</p>
						</div>
						{choicesFieldArray.fields.map((item, index) => (
							<div className={`flex ${index ? "mt-3" : "mt-1"}`} key={item.key}>
								<input
									{...register(`choices.${index}.choice`)}
									type="text"
									className="placeholder-brand bg-brand-secondary border-brand text-brand-primary focus-brand-with-border block w-full rounded-md border shadow-xs sm:text-sm"
									placeholder="Add a choice here..."
									required
									aria-label={`Choice ${index + 1}`}
									maxLength={500}
								/>
								<button
									className="border-brand focus-brand-with-border ml-3 inline-flex items-center rounded-md border p-2 shadow-xs"
									type="button"
									onClick={() => choicesFieldArray.remove(index)}
								>
									<span className="sr-only">{`Delete choice ${index + 1}`}</span>
									<MinusIcon className="text-brand-primary w-4" />
								</button>
							</div>
						))}
						<div className="flex w-full justify-end">
							<button
								className="border-brand focus-brand-with-border mt-3 inline-flex items-center rounded-md border p-2 shadow-xs"
								type="button"
								onClick={() => choicesFieldArray.append({ choice: "" })}
							>
								<span className="sr-only">Add another choice</span>
								<PlusIcon className="text-brand-primary w-4" />
							</button>
						</div>
						<div>
							<p className="text-brand-primary block text-base font-semibold">
								Voting Systems
							</p>
							{votingSystemsArray.fields.map((item, index) => (
								<div key={item.key} className="mt-2 flex">
									<div className="flex h-5 items-center">
										<input
											id={item.slug}
											{...register(`votingSystems.${index}.selected`)}
											type="checkbox"
											className="placeholder-brand bg-brand-secondary border-brand focus-brand-with-border h-4 w-4 rounded-sm border"
										/>
									</div>
									<label
										htmlFor={item.slug}
										className="text-brand-primary ml-3 text-sm font-medium"
									>
										{item.name}
										<p className="text-brand-secondary font-normal">
											{item.description}
										</p>
									</label>
								</div>
							))}
						</div>
						<p className="text-brand-primary mt-3 block text-base font-semibold">
							Options
						</p>
						<div className="mt-2 flex">
							<div className="flex h-5 items-center">
								<input
									id="options.private"
									{...register("options.private")}
									type="checkbox"
									className="placeholder-brand bg-brand-secondary border-brand focus-brand-with-border h-4 w-4 rounded-sm border"
								/>
							</div>
							<label
								htmlFor="options.private"
								className="text-brand-primary ml-3 block text-sm font-medium"
							>
								Private
								<p className="text-brand-secondary font-normal">
									Only discoverable via URL
								</p>
							</label>
						</div>
						<div className="mt-2 flex">
							<div className="flex h-5 items-center">
								<input
									id="options.protected"
									{...register("options.protected")}
									type="checkbox"
									className="placeholder-brand bg-brand-secondary border-brand focus-brand-with-border h-4 w-4 rounded-sm border"
								/>
							</div>
							<label
								htmlFor="options.protected"
								className="text-brand-primary ml-3 block text-sm font-medium"
							>
								Protected
								<p className="text-brand-secondary font-normal">
									Only registered users can vote
								</p>
							</label>
						</div>
						<button
							type="submit"
							disabled={isLoading || pageIsLoading || authUser.isLoading}
							className="btn-primary mt-4 inline-flex items-center border px-4 py-2 text-sm leading-4 font-medium"
						>
							Submit
							{isLoading && <LoadingSpinner />}
						</button>
					</form>
				</div>
			</main>
		</PageWrapper>
	);
};

export default CreatePage;
