import { HugeiconsIcon } from '@hugeicons/react'
import {
	ArrowLeft01Icon,
	LoaderIcon,
	SquareArrowOutUpRightIcon,
} from '@hugeicons/core-free-icons'
import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { useShallow } from 'zustand/shallow'

import { Navbar } from '@/components/layout/Navbar'
import { ATS } from '@/components/resume/ATS'
import { Details } from '@/components/resume/Details'
import { Summary } from '@/components/resume/Summary'
import { AuthButton } from '@/components/ui/AuthButton'
import { LinkButton } from '@/components/ui/LinkButton'
import { TextLink } from '@/components/ui/TextLink'
import { feedbackSchema } from '@/data/schemas'
import type { ResumeFeedbackData } from '@/data/types'
import { usePuterStore } from '@/lib/puter'

export function meta() {
	return [
		{ title: 'resmyze | resume' },
		{
			name: 'description',
			content: 'Detailed overview of your resume',
		},
	]
}

const INITIAL_RESUME_DATA: ResumeFeedbackData = {
	fileUrl: null,
	companyName: '',
	jobTitle: '',
	feedback: null,
}

type ResumeState =
	| { status: 'loading' }
	| { status: 'missing' }
	| { status: 'ready'; data: ResumeFeedbackData }

export default function ResumePage() {
	const { auth, fs, isLoading, kv } = usePuterStore(
		useShallow((state) => ({
			auth: state.auth,
			fs: state.fs,
			isLoading: state.isLoading,
			kv: state.kv,
		}))
	)

	const { id } = useParams()
	const [resumeState, setResumeState] = useState<ResumeState>({
		status: 'loading',
	})

	useEffect(() => {
		setResumeState({ status: 'loading' })

		if (isLoading || !auth.isAuthenticated || !id) return

		let active = true
		let objectUrl: string | null = null

		const loadResume = async () => {
			try {
				const resume = await kv.get(`resume:${id}`)

				if (!active) return
				if (!resume) {
					setResumeState({ status: 'missing' })
					return
				}

				const data = JSON.parse(resume)
				const parsedFeedback = feedbackSchema.safeParse(data.feedback)
				if (!parsedFeedback.success) {
					setResumeState({ status: 'missing' })
					return
				}

				const resumeBlob = await fs.read(data.resumePath)

				if (!active) return
				if (!resumeBlob) {
					setResumeState({ status: 'missing' })
					return
				}

				const pdfBlob = new Blob([resumeBlob], { type: 'application/pdf' })
				objectUrl = URL.createObjectURL(pdfBlob)

				if (!active) {
					URL.revokeObjectURL(objectUrl)
					return
				}

				setResumeState({
					status: 'ready',
					data: {
						jobTitle: data.jobTitle ?? '',
						companyName: data.companyName ?? '',
						fileUrl: objectUrl,
						feedback: parsedFeedback.data,
					},
				})
			} catch (error) {
				console.error('Failed to load resume:', error)
				if (active) setResumeState({ status: 'missing' })
			}
		}

		void loadResume()

		return () => {
			active = false
			if (objectUrl) URL.revokeObjectURL(objectUrl)
		}
	}, [id, fs, kv, isLoading, auth.isAuthenticated])

	if (!isLoading && !auth.isAuthenticated) {
		return <Navigate to='/' replace />
	}

	const resumeFeedbackData =
		resumeState.status === 'ready' ? resumeState.data : INITIAL_RESUME_DATA

	return (
		<>
			<Navbar>
				{!isLoading ? (
					<>
						<AuthButton />
						{resumeFeedbackData.fileUrl && (
							<LinkButton
								href={resumeFeedbackData.fileUrl}
								variant='primary'
								fileRoute
							>
								<HugeiconsIcon icon={SquareArrowOutUpRightIcon} />
								<span>View Resume</span>
							</LinkButton>
						)}
					</>
				) : (
					<HugeiconsIcon
						icon={LoaderIcon}
						className='size-8 animate-spin text-accent-foreground'
					/>
				)}
			</Navbar>

			<section className='my-8 lg:m-12'>
				{(isLoading || resumeState.status === 'loading') && (
					<HugeiconsIcon
						icon={LoaderIcon}
						className='m-auto size-16 animate-spin text-accent-foreground'
					/>
				)}

				{!isLoading && resumeState.status === 'missing' && (
					<div className='mx-auto w-fit card p-8 text-center card-shadow'>
						<h2 className='mb-2 font-heading text-2xl font-bold'>
							Resume not found
						</h2>
						<p className='mb-4 text-muted-foreground'>
							This review is missing or no longer valid.
						</p>
						<TextLink href='/'>Back to home</TextLink>
					</div>
				)}

				{!isLoading && resumeState.status === 'ready' && (
					<>
						<div className='mb-4 flex flex-col-reverse items-center justify-between gap-4 md:flex-row'>
							<div>
								<h2 className='font-heading text-2xl font-bold'>
									Resume Review
								</h2>
							</div>
							<p className='font-semibold text-muted-foreground'>
								<TextLink href='/'>
									<HugeiconsIcon icon={ArrowLeft01Icon} />
									<span className='font-semibold'>Back to home</span>
								</TextLink>
							</p>
						</div>

						<div className='flex flex-col gap-8'>
							<Summary
								companyName={resumeFeedbackData.companyName}
								jobTitle={resumeFeedbackData.jobTitle}
								feedback={resumeFeedbackData.feedback!}
							/>
							<ATS
								score={resumeFeedbackData.feedback!.ATS.score}
								tips={resumeFeedbackData.feedback!.ATS.tips}
							/>
							<Details feedback={resumeFeedbackData.feedback!} />
						</div>
					</>
				)}
			</section>
		</>
	)
}
