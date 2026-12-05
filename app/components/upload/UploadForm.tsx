import { HugeiconsIcon } from '@hugeicons/react'
import {
	ArrowLeft01Icon,
	FileSearchCornerIcon,
	FileUpIcon,
	ListRestartIcon,
} from '@hugeicons/core-free-icons'
import { type SyntheticEvent, useState } from 'react'
import { useNavigate } from 'react-router'
import { useShallow } from 'zustand/shallow'

import { feedbackSchema, uploadFormSchema } from '@/data/schemas'
import type { UploadFormData } from '@/data/types'
import type { AIResponse } from '@/data/types/puter'
import { usePuterStore } from '@/lib/puter'
import { prepareInstructions } from '@/lib/response'
import { cn } from '@/lib/utils'
import { Button } from '../ui/Button'
import { TextLink } from '../ui/TextLink'
import { FileUploader } from './FileUploader'
import { ResumeImage } from './ResumeImage'

const INITIAL_FORM_DATA: UploadFormData = {
	companyName: '',
	jobTitle: '',
	jobDescription: '',
	file: null,
}

export function UploadForm() {
	const { ai, fs, kv } = usePuterStore(
		useShallow((state) => ({
			ai: state.ai,
			fs: state.fs,
			kv: state.kv,
		}))
	)

	const [formData, setFormData] = useState<UploadFormData>(INITIAL_FORM_DATA)

	const [statusText, setStatusText] = useState<string>('')
	const [isProcessing, setIsProcessing] = useState<boolean>(false)
	const [isProcessingError, setIsProcessingError] = useState<boolean>(false)
	const [formErrors, setFormErrors] = useState<Record<string, string>>({})
	const navigate = useNavigate()

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		setFormData((prev) => ({
			...prev,
			[e.target.name]: e.target.value,
		}))

		setFormErrors((prev) => ({
			...prev,
			[e.target.name]: '',
		}))
	}

	const handleFileSelect = (file: File | null) => {
		setFormData((prev) => ({
			...prev,
			file: file,
		}))

		setFormErrors((prev) => ({ ...prev, file: '' }))
	}

	const handleAnalyze = async ({
		companyName,
		jobTitle,
		jobDescription,
		file,
	}: {
		companyName: string
		jobTitle: string
		jobDescription: string
		file: File
	}) => {
		setIsProcessing(true)
		setIsProcessingError(false)
		let uploadedPath: string | undefined

		try {
			setStatusText('Uploading file...')
			const uploadedFile = await fs.upload([file])
			if (!uploadedFile) {
				setStatusText('Error: Failed to upload file')
				setIsProcessingError(true)
				return
			}
			uploadedPath = uploadedFile.path
			const fail = async (message: string) => {
				if (uploadedPath) {
					try {
						await fs.delete(uploadedPath)
					} catch (cleanupErr) {
						console.error('Failed to clean up uploaded file:', cleanupErr)
					}
				}
				setStatusText(message)
				setIsProcessingError(true)
			}

			setStatusText('Analyzing...')
			let feedback: AIResponse | undefined
			try {
				feedback = await ai.feedback(
					uploadedFile.path,
					prepareInstructions({ jobTitle, jobDescription })
				)
			} catch (err) {
				console.error('Failed to analyze resume:', err)
			}

			if (!feedback) {
				await fail('Error: Failed to analyze resume')
				return
			}

			const feedbackText =
				typeof feedback.message.content === 'string'
					? feedback.message.content
					: Array.isArray(feedback.message.content)
						? feedback.message.content.find(
								(part): part is { text: string } =>
									typeof part === 'object' &&
									part !== null &&
									typeof (part as Record<string, unknown>).text === 'string'
							)?.text
						: undefined

			if (!feedbackText) {
				await fail('Error: Empty response from AI')
				return
			}

			let parsedFeedback
			try {
				const cleanedText = feedbackText
					.trim()
					.replace(/^```(?:json)?\s*/i, '')
					.replace(/\s*```$/, '')
				parsedFeedback = feedbackSchema.safeParse(JSON.parse(cleanedText))
			} catch (err) {
				console.error('Failed to parse AI feedback:', err, feedbackText)
				await fail('Error: Failed to parse AI response')
				return
			}

			if (!parsedFeedback.success) {
				console.error('Invalid AI feedback:', parsedFeedback.error)
				await fail('Error: AI response was missing required fields')
				return
			}

			const uuid = crypto.randomUUID()
			const key = `resume:${uuid}`
			const data = {
				id: uuid,
				resumePath: uploadedFile.path,
				companyName,
				jobTitle,
				createdAt: Date.now(),
				feedback: parsedFeedback.data,
			}

			setStatusText('Saving analysis...')
			let savedData: boolean | undefined
			try {
				savedData = await kv.set(key, JSON.stringify(data))
			} catch (err) {
				console.error('Failed to save analysis:', err)
			}

			if (!savedData) {
				let storedData: string | null | undefined
				try {
					storedData = await kv.get(key)
				} catch (err) {
					console.error('Failed to confirm saved analysis:', err)
				}

				if (storedData) {
					uploadedPath = undefined
					setStatusText('Analysis complete. Redirecting...')
					void navigate(`/resume/${uuid}`)
					return
				}

				if (storedData === null) {
					await fail('Error: Failed to save analysis')
					return
				}

				uploadedPath = undefined
				setStatusText('Error: Could not confirm analysis was saved')
				setIsProcessingError(true)
				return
			}

			uploadedPath = undefined
			setStatusText('Analysis complete. Redirecting...')
			void navigate(`/resume/${uuid}`)
		} catch (err) {
			console.error('Failed to process resume:', err)
			if (uploadedPath) {
				try {
					await fs.delete(uploadedPath)
				} catch (cleanupErr) {
					console.error('Failed to clean up uploaded file:', cleanupErr)
				}
			}
			setStatusText('Error: Something went wrong. Please try again.')
			setIsProcessingError(true)
		}
	}

	const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
		e.preventDefault()

		setFormErrors({})

		const dataValidation = uploadFormSchema.safeParse(formData)

		if (!dataValidation.success) {
			dataValidation.error.issues.forEach((err) => {
				const field = err.path[0] as string

				setFormErrors((prev) => ({ ...prev, [field]: err.message }))
			})
		}

		if (!formData.file)
			return setFormErrors((prev) => ({
				...prev,
				file: 'Resume PDF file is required',
			}))

		const { companyName, jobTitle, jobDescription, file } = formData

		if (dataValidation.success)
			void handleAnalyze({ companyName, jobTitle, jobDescription, file })
	}

	if (isProcessing)
		return (
			<div className='mx-auto w-fit min-w-80 space-y-4 card p-8 text-center card-shadow'>
				<h2 className='font-heading text-2xl font-semibold'>{statusText}</h2>
				{!isProcessingError ? (
					<div className='m-auto size-60'>
						<ResumeImage />
					</div>
				) : (
					<Button
						onClick={() => {
							setFormData(INITIAL_FORM_DATA)
							setStatusText('')
							setIsProcessingError(false)
							setIsProcessing(false)
							setFormErrors({})
						}}
						className='mx-auto'
					>
						<HugeiconsIcon icon={FileUpIcon} />
						<span>Retry Upload</span>
					</Button>
				)}
			</div>
		)

	return (
		<>
			<div className='mb-4 flex flex-col-reverse items-center justify-between gap-4 md:flex-row'>
				<div>
					<h2 className='font-heading text-2xl font-bold'>
						Upload your resume
					</h2>
				</div>
				<p className='font-semibold text-muted-foreground'>
					<TextLink href='/'>
						<HugeiconsIcon icon={ArrowLeft01Icon} />
						<span className='font-semibold'>Back to home</span>
					</TextLink>
				</p>
			</div>

			<div className='card p-6 card-shadow lg:p-10'>
				<form
					id='upload-form'
					onSubmit={handleSubmit}
					className='flex flex-col gap-8 md:flex-row lg:gap-12'
				>
					<div className='flex-1'>
						<div
							className={cn(
								'flex flex-col gap-2',
								formErrors.companyName ? 'mb-4' : 'mb-11'
							)}
						>
							<label htmlFor='companyName' className='text-sm font-semibold'>
								Company Name
							</label>
							<input
								type='text'
								id='companyName'
								name='companyName'
								placeholder='XYZ Company'
								value={formData.companyName}
								onChange={handleChange}
								className='form-input'
							/>
							{formErrors.companyName && (
								<p className='text-sm text-destructive'>
									{formErrors.companyName}
								</p>
							)}
						</div>
						<div
							className={cn(
								'flex flex-col gap-2',
								formErrors.jobTitle ? 'mb-4' : 'mb-11'
							)}
						>
							<label htmlFor='jobTitle' className='text-sm font-semibold'>
								Job Title
							</label>
							<input
								type='text'
								id='jobTitle'
								name='jobTitle'
								placeholder='Project Manager'
								value={formData.jobTitle}
								onChange={handleChange}
								className='form-input'
							/>
							{formErrors.jobTitle && (
								<p className='text-sm text-destructive'>
									{formErrors.jobTitle}
								</p>
							)}
						</div>
						<div className='flex flex-col gap-2'>
							<label htmlFor='jobDescription' className='text-sm font-semibold'>
								Job Description
							</label>
							<p className='text-sm text-muted-foreground'>
								Copy the entire job description from the job posting and paste
								it here.
							</p>
							<textarea
								rows={4}
								id='jobDescription'
								name='jobDescription'
								placeholder='Job summary, responsibilities, requirements'
								value={formData.jobDescription}
								onChange={handleChange}
								className='flex-1 resize-none form-input'
							/>
							{formErrors.jobDescription && (
								<p className='text-sm text-destructive'>
									{formErrors.jobDescription}
								</p>
							)}
						</div>
					</div>
					<div className='flex flex-1 flex-col justify-between gap-4'>
						<div className='flex flex-col gap-2'>
							<label htmlFor='uploader' className='text-sm font-semibold'>
								Upload Resume
							</label>
							<FileUploader
								inputId='uploader'
								file={formData.file}
								onFileSelect={handleFileSelect}
								onFileError={(message) =>
									setFormErrors((prev) => ({ ...prev, file: message }))
								}
							/>
							{formErrors.file && (
								<p className='text-sm text-destructive'>{formErrors.file}</p>
							)}
						</div>
						<div
							className={cn(
								'flex flex-row gap-3',
								formErrors.jobDescription && 'md:mb-7'
							)}
						>
							<Button
								type='reset'
								variant='secondary'
								onClick={() => {
									setFormData(INITIAL_FORM_DATA)
									setFormErrors({})
								}}
							>
								<HugeiconsIcon icon={ListRestartIcon} />
								<span className='hidden sm:inline'>Reset</span>
							</Button>
							<Button
								type='submit'
								variant='primary'
								className='flex-1'
								disabled={isProcessing}
							>
								<HugeiconsIcon icon={FileSearchCornerIcon} />
								<span>Analyze Resume</span>
							</Button>
						</div>
					</div>
				</form>
			</div>
		</>
	)
}
