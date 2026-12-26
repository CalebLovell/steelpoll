import * as React from 'react';

import { Appearance, Toast } from '@components/Toast';

const DISMISS_AFTER_MS = 10000;

type AddToast = (message: string, options: { appearance: Appearance }) => void;

const ToastContext = React.createContext<{ addToast: AddToast } | undefined>(undefined);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
	const [toasts, setToasts] = React.useState<{ id: number; message: string; appearance: Appearance }[]>([]);
	const nextId = React.useRef(0);

	const removeToast = React.useCallback((id: number) => setToasts(current => current.filter(x => x.id !== id)), []);
	const value = React.useMemo(() => {
		const addToast: AddToast = (message, { appearance }) => {
			const id = nextId.current++;
			setToasts(current => [...current, { id, message, appearance }]);
			setTimeout(() => removeToast(id), DISMISS_AFTER_MS);
		};
		return { addToast };
	}, [removeToast]);

	return (
		<ToastContext.Provider value={value}>
			{children}
			<div className='container fixed bottom-0 z-50 flex flex-col items-center max-h-full pb-2 overflow-hidden pointer-events-none'>
				{toasts.map(({ id, message, appearance }) => (
					<div key={id} className='pointer-events-auto'>
						<Toast appearance={appearance} onDismiss={() => removeToast(id)}>
							{message}
						</Toast>
					</div>
				))}
			</div>
		</ToastContext.Provider>
	);
};

export const useToasts = () => {
	const context = React.useContext(ToastContext);
	if (context === undefined) throw new Error(`useToasts must be used within a ToastProvider`);
	return context;
};
