import { HugeiconsIcon } from '@hugeicons/react'
import {
	ArrowUpRight01Icon,
	FileUpIcon,
	LoaderIcon,
	SquareArrowOutUpRightIcon,
} from '@hugeicons/core-free-icons'
import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/shallow'
import { Divider } from '@/components/home/Divider'
import { FeaturesSection } from '@/components/home/FeaturesSection'
import { GridBlankState } from '@/components/home/GridBlankState'
import { HeroSection } from '@/components/home/HeroSection'
import { InstructionsSection } from '@/components/home/InstructionsSection'
import { ResumeGrid } from '@/components/home/ResumeGrid'
import { Navbar } from '@/components/layout/Navbar'
import { AuthButton } from '@/components/ui/AuthButton'
import { LinkButton } from '@/components/ui/LinkButton'
import { TextLink } from '@/components/ui/TextLink'
import type { Resume } from '@/data/types'
import type { KVItem } from '@/data/types/puter'
import { usePuterStore } from '@/lib/puter'

export function meta() {
	return [
		{ title: 'resmyze' },
		{
			name: 'description',
			content:
				'Generate AI-powered resume feedback for landing that dream job!',
		},
	]
}

export default function HomePage() {
	const { auth, isLoading, kv } = usePuterStore(
		useShallow((state) => ({
			auth: state.auth,
			isLoading: state.isLoading,
			kv: state.kv,
		}))
	)

	const [resumes, setResumes] = useState<Resume[]>([])
	const [loadingResumes, setLoadingResumes] = useState<boolean>(
		auth.isAuthenticated
	)

	useEffect(() => {
		if (!auth.isAuthenticated) {
			setResumes([])
			return
		}

		const loadResumes = async () => {
			setLoadingResumes(true)

			try {
				const items = (await kv.list('resume:*', true)) as KVItem[]
				const parsedResumes = (items ?? []).flatMap((resume) => {
					try {
						return [JSON.parse(resume.value) as Resume]
					} catch (e) {
						console.error('Skipping malformed resume:', resume.key, e)
						return []
					}
				})

				parsedResumes.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))
				setResumes(parsedResumes)
			} catch (error) {
				console.error('Failed to load resumes:', error)

				setResumes([])
			} finally {
				setLoadingResumes(false)
			}
		}

		void loadResumes()
	}, [kv, auth.isAuthenticated])

	if (auth.isAuthenticated)
		return (
			<>
				<Navbar>
					{!isLoading ? (
						<>
							<AuthButton />
							<LinkButton variant='primary' href='/upload'>
								<HugeiconsIcon icon={FileUpIcon} />
								<span>Upload Resume</span>
							</LinkButton>
						</>
					) : (
						<HugeiconsIcon
							icon={LoaderIcon}
							className='size-8 animate-spin text-accent-foreground'
						/>
					)}
				</Navbar>

				<section className='my-8 lg:m-12'>
					{loadingResumes && (
						<HugeiconsIcon
							icon={LoaderIcon}
							className='m-auto size-16 animate-spin text-accent-foreground'
						/>
					)}

					{!loadingResumes && resumes.length > 0 && (
						<>
							<div className='mb-4 flex flex-col-reverse items-center justify-between gap-4 md:flex-row'>
								<h2 className='font-heading text-2xl font-bold'>
									Resume Reviews
								</h2>
								<TextLink href='/wipe'>
									<span className='font-semibold'>Manage Files</span>
									<HugeiconsIcon icon={ArrowUpRight01Icon} />
								</TextLink>
							</div>
							<ResumeGrid resumes={resumes} />
						</>
					)}

					{!loadingResumes && resumes.length === 0 && (
						<GridBlankState message='Upload your resume to get feedback.' />
					)}
				</section>
			</>
		)

	return (
		<>
			<Navbar>
				{!isLoading ? (
					<div className='hidden md:inline-block'>
						<AuthButton />
					</div>
				) : (
					<HugeiconsIcon
						icon={LoaderIcon}
						className='size-8 animate-spin text-accent-foreground'
					/>
				)}
			</Navbar>

			{!isLoading && (
				<>
					<HeroSection />
					<Divider />
					<div className='mb-12 grid gap-6 lg:mx-8 lg:grid-cols-2'>
						<InstructionsSection />
						<FeaturesSection />
					</div>
					<p className='mb-8 text-center text-sm text-muted-foreground'>
						<a
							href='https://storyset.com/online'
							target='_blank'
							rel='noopener noreferrer'
							className='flex-center gap-1'
						>
							<HugeiconsIcon
								icon={SquareArrowOutUpRightIcon}
								className='size-4'
							/>
							<span>Illustrations by Storyset</span>
						</a>
					</p>
				</>
			)}
		</>
	)
}
