import { HugeiconsIcon } from '@hugeicons/react'
import { TrashIcon, XIcon } from '@hugeicons/core-free-icons'
import { useEffect, useRef, useState } from 'react'

import { Button } from '../ui/Button'

type ModalProps = {
	open: boolean
	onClose: () => void
	action: () => void | Promise<void>
	busy?: boolean
	error?: string | null
}

export function Modal({
	open,
	onClose,
	action,
	busy = false,
	error,
}: ModalProps) {
	const dialogRef = useRef<HTMLDialogElement | null>(null)
	const [inputValue, setInputValue] = useState<string>('')

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return

		if (open && !dialog.open) {
			dialog.showModal()
		} else if (!open && dialog.open) {
			dialog.close()
		}
	}, [open])

	const isConfirmationValid = inputValue.toLowerCase() === 'delete all data'

	return (
		<dialog
			ref={dialogRef}
			onClose={onClose}
			onCancel={(event) => {
				if (busy) event.preventDefault()
			}}
			className='fixed m-auto max-w-80 animate-in justify-between card rounded-lg p-8 card-shadow duration-200 fade-in zoom-in backdrop:animate-in backdrop:bg-black/20 backdrop:backdrop-blur-sm backdrop:duration-300 backdrop:fade-in sm:max-w-96 starting:scale-95 starting:opacity-0 backdrop:starting:opacity-0'
		>
			<div className='mb-4'>
				<h2 className='mb-2 font-heading text-2xl font-bold'>Delete Data</h2>
				<p className='text-pretty'>
					Are you sure about deleting all data? This is an irreversible action.
				</p>
			</div>
			<div className='mb-6'>
				<p className='mb-2 text-pretty'>Type "delete all data" to proceed.</p>
				<input
					type='text'
					value={inputValue}
					onChange={(e) => setInputValue(e.target.value)}
					className='w-full form-input'
				/>
			</div>
			{error && <p className='mb-4 text-sm text-destructive'>{error}</p>}
			<Button
				type='button'
				variant='destructive'
				className='w-full'
				disabled={!isConfirmationValid || busy}
				onClick={() => {
					void action()
				}}
			>
				<HugeiconsIcon icon={TrashIcon} />
				{busy ? 'Deleting...' : 'Delete All Files'}
			</Button>
			<button
				type='button'
				onClick={() => dialogRef.current?.close()}
				className='absolute top-3 right-3 cursor-pointer'
				disabled={busy}
			>
				<HugeiconsIcon icon={XIcon} />
			</button>
		</dialog>
	)
}
