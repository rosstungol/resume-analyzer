import { HugeiconsIcon } from '@hugeicons/react'
import { CircleXIcon } from '@hugeicons/core-free-icons'
import { useCallback } from 'react'
import { useDropzone, type FileRejection } from 'react-dropzone'

import { formatSize } from '@/lib/utils'

type FileUploaderProps = {
	inputId: string
	file: File | null
	onFileSelect: (file: File | null) => void
	onFileError?: (message: string) => void
}

export function FileUploader({
	inputId,
	file,
	onFileSelect,
	onFileError,
}: FileUploaderProps) {
	const onDrop = useCallback(
		(acceptedFiles: File[]) => {
			const file = acceptedFiles[0] || null
			onFileSelect?.(file)
		},
		[onFileSelect]
	)

	const onDropRejected = useCallback(
		(rejections: FileRejection[]) => {
			const message = rejections[0]?.errors[0]?.message
			if (message) onFileError?.(message)
		},
		[onFileError]
	)

	const { getRootProps, getInputProps } = useDropzone({
		onDrop,
		onDropRejected,
		multiple: false,
		accept: { 'application/pdf': ['.pdf'] },
		maxSize: 20 * 1024 * 1024,
	})

	return (
		<div {...getRootProps()}>
			<input {...getInputProps()} id={inputId} />

			<div className='w-full cursor-pointer form-input'>
				{file ? (
					<div className='relative flex-center h-48 flex-col'>
						<h3 className='line-clamp-2 font-heading text-2xl font-semibold text-balance'>
							{file.name}
						</h3>
						<p className='text-sm text-muted-foreground'>
							{formatSize(file.size)}
						</p>
						<button
							type='button'
							aria-label='Remove selected file'
							className='absolute top-1 right-1 cursor-pointer'
							onClick={(e) => {
								e.stopPropagation()
								e.preventDefault()
								onFileSelect?.(null)
							}}
						>
							<HugeiconsIcon icon={CircleXIcon} aria-hidden='true' />
						</button>
					</div>
				) : (
					<div className='flex-center h-48 flex-col'>
						<h3 className='font-heading text-2xl font-semibold'>Upload</h3>
						<p>Click to upload or drag and drop</p>
						<p className='text-sm text-muted-foreground'>PDF (max 20 MB)</p>
					</div>
				)}
			</div>
		</div>
	)
}
