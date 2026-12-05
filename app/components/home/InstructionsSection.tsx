import { useRef } from 'react'

import { useIsVisible } from '@/hooks/useIsVisible'
import { cn } from '@/lib/utils'

const steps = [
	{
		title: 'The job.',
		body: 'Paste the title and description. We use it as the yardstick. Without it, we’re guessing.',
	},
	{
		title: 'Your resume.',
		body: 'Drop in your resume in PDF format.',
	},
	{
		title: 'The verdict.',
		body: 'Overall score plus category-level tips. You’ll know exactly what to change before you hit send.',
	},
]

export function InstructionsSection() {
	const sectionRef = useRef<HTMLElement>(null)
	const isVisible = useIsVisible(sectionRef)

	return (
		<section
			ref={sectionRef}
			className={cn(
				'card p-6 card-shadow sm:p-10',
				'transition duration-200 ease-in',
				isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
			)}
		>
			<h2 className='mb-8 font-heading text-4xl font-bold heading-shadow sm:text-5xl'>
				How it works
			</h2>
			<ol>
				{steps.map((step, i) => (
					<li key={step.title} className='flex gap-4 sm:gap-6'>
						<div className='flex flex-col items-center'>
							<span className='flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-border bg-(--shadow-heading) font-heading text-lg font-bold text-foreground dark:text-background'>
								{i + 1}
							</span>
							{i < steps.length - 1 && (
								<div className='w-0.5 flex-1 bg-border' />
							)}
						</div>
						<div className={i < steps.length - 1 ? 'pb-8' : ''}>
							<h3 className='font-heading text-2xl leading-10 font-bold'>
								{step.title}
							</h3>
							<p className='mt-2 text-balance'>{step.body}</p>
						</div>
					</li>
				))}
			</ol>
		</section>
	)
}
