import { HugeiconsIcon } from '@hugeicons/react'
import {
	ArrowLeft01Icon,
	FileTextIcon,
	House01Icon,
	LoaderIcon,
	TrashIcon,
} from '@hugeicons/core-free-icons'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useShallow } from 'zustand/shallow'

import { GridBlankState } from '@/components/home/GridBlankState'
import { Navbar } from '@/components/layout/Navbar'
import { AuthButton } from '@/components/ui/AuthButton'
import { Button } from '@/components/ui/Button'
import { TextLink } from '@/components/ui/TextLink'
import { Modal } from '@/components/wipe/Modal'
import type { FSItem } from '@/data/types/puter'
import { usePuterStore } from '@/lib/puter'

export default function WipePage() {
	const { auth, isLoading, error, fs, kv } = usePuterStore(
		useShallow((state) => ({
			auth: state.auth,
			isLoading: state.isLoading,
			error: state.error,
			fs: state.fs,
			kv: state.kv,
		}))
	)

	const navigate = useNavigate()
	const [files, setFiles] = useState<FSItem[]>([])
	const [loadingFiles, setLoadingFiles] = useState<boolean>(
		auth.isAuthenticated
	)
	const [openModal, setOpenModal] = useState(false)
	const [deleting, setDeleting] = useState(false)
	const [deleteError, setDeleteError] = useState<string | null>(null)

	const loadFiles = async (fallback: FSItem[] = []) => {
		setLoadingFiles(true)

		try {
			const loadedFiles = (await fs.readDir('./')) as FSItem[]
			setFiles(loadedFiles ?? fallback)
		} catch (error) {
			console.error('Failed to load files:', error)
			setFiles(fallback)
		} finally {
			setLoadingFiles(false)
		}
	}

	useEffect(() => {
		if (!auth.isAuthenticated) {
			setFiles([])
			setLoadingFiles(false)
			return
		}

		void loadFiles()
	}, [auth.isAuthenticated, fs])

	const handleDelete = async () => {
		if (files.length === 0) return

		setDeleting(true)
		setDeleteError(null)

		try {
			const flushed = await kv.flush()
			if (!flushed) {
				setDeleteError('Failed to clear stored reviews. No files were deleted.')
				return
			}

			const results = await Promise.allSettled(
				files.map((file) => fs.delete(file.path))
			)
			const failedFiles = files.filter(
				(_, index) => results[index]?.status === 'rejected'
			)
			if (failedFiles.length > 0) {
				setDeleteError(
					`Failed to delete ${failedFiles.length} file${failedFiles.length === 1 ? '' : 's'}.`
				)
				await loadFiles(failedFiles)
				return
			}

			setOpenModal(false)
			await loadFiles()
		} catch (err) {
			console.error('Failed to wipe data:', err)
			setDeleteError('Failed to wipe data. Please try again.')
		} finally {
			setDeleting(false)
		}
	}

	if (error) {
		return (
			<>
				<Navbar />
				<main className='mx-auto flex-center pt-16 sm:m-4'>
					<div className='mx-auto w-fit card p-8 text-center card-shadow sm:max-w-full'>
						<div className='mb-6'>
							<h2 className='mb-2 font-heading text-2xl font-bold'>
								Something went wrong
							</h2>
							<p>{error}</p>
						</div>
						<Button onClick={() => navigate('/')} className='mx-auto'>
							<HugeiconsIcon icon={House01Icon} />
							Go Home
						</Button>
					</div>
				</main>
			</>
		)
	}

	if (!isLoading && !auth.isAuthenticated) {
		return <Navigate to='/' replace />
	}

	return (
		<>
			<Navbar>
				{!isLoading ? (
					<>
						<AuthButton />
						<Button
							variant='destructive'
							onClick={() => {
								setDeleteError(null)
								setOpenModal(true)
							}}
							disabled={files.length === 0 || deleting}
						>
							<HugeiconsIcon icon={TrashIcon} />
							Delete All Files
						</Button>
					</>
				) : (
					<HugeiconsIcon
						icon={LoaderIcon}
						className='size-8 animate-spin text-accent-foreground'
					/>
				)}
			</Navbar>

			{openModal && (
				<Modal
					open={openModal}
					onClose={() => setOpenModal(false)}
					action={handleDelete}
					busy={deleting}
					error={deleteError}
				/>
			)}

			<section className='my-8 lg:m-12'>
				{loadingFiles && (
					<HugeiconsIcon
						icon={LoaderIcon}
						className='m-auto size-16 animate-spin text-accent-foreground'
					/>
				)}

				{!loadingFiles && files.length > 0 && (
					<>
						<div className='mb-4 flex flex-col-reverse items-center justify-between gap-4 md:flex-row'>
							<div>
								<h2 className='font-heading text-2xl font-bold'>
									Existing Files
								</h2>
							</div>
							<p className='font-semibold text-muted-foreground'>
								<TextLink href='/'>
									<HugeiconsIcon icon={ArrowLeft01Icon} />
									<span className='font-semibold'>Back to home</span>
								</TextLink>
							</p>
						</div>
						<h3 className='mb-4 text-center md:text-left'>
							<span className='mr-2'>Username:</span>
							<span className='font-heading font-semibold'>
								{auth.user?.username}
							</span>
						</h3>
						<div className='card p-6 card-shadow lg:p-10'>
							<div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
								{files.map((file) => (
									<div key={file.id} className='flex gap-1'>
										<div className='size-6'>
											<HugeiconsIcon icon={FileTextIcon} />
										</div>
										<p className='line-clamp-3'>{file.name}</p>
									</div>
								))}
							</div>
						</div>
					</>
				)}

				{!loadingFiles && files.length === 0 && (
					<GridBlankState message='Upload your resume to see your files here.' />
				)}
			</section>
		</>
	)
}
