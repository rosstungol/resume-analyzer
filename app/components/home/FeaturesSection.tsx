import { useRef } from 'react'

import { useIsVisible } from '@/hooks/useIsVisible'
import { cn } from '@/lib/utils'

export function FeaturesSection() {
	const sectionRef = useRef<HTMLElement>(null)
	const isVisible = useIsVisible(sectionRef)

	return (
		<section
			ref={sectionRef}
			className={cn(
				'card bg-card-highlight p-6 card-shadow sm:p-10',
				'transition duration-200 ease-in',
				isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
			)}
		>
			<h2 className='mb-8 font-heading text-4xl font-bold text-balance heading-shadow sm:text-5xl'>
				What We Actually Check
			</h2>

			<ul className='space-y-2 text-pretty sm:text-lg'>
				<li>
					<strong>ATS:</strong> does it survive the filter, or does it not
					exist?
				</li>
				<li>
					<strong>Tone:</strong> does it sound like you, or like a LinkedIn bio?
				</li>
				<li>
					<strong>Content:</strong> evidence, or filler?
				</li>
				<li>
					<strong>Structure:</strong> flow, or a wall of text?
				</li>
				<li>
					<strong>Match:</strong> this job, or a different one?
				</li>
			</ul>

			<p className='mt-8 text-pretty'>
				Each suggestion comes with the line it applies to and the reason it's
				dragging your score down. No "try to be more concise". You'll see the
				before and after.
			</p>
		</section>
	)
}
