import { HugeiconsIcon } from '@hugeicons/react'
import {
	BadgeAlertIcon,
	BadgeCheckIcon,
	BadgeXIcon,
} from '@hugeicons/core-free-icons'

import type { Tip } from '@/data/types'
import { normalizeScore, scoreTier } from '@/lib/utils'

type ATSProps = {
	score: number
	tips: Pick<Tip, 'type' | 'tip'>[]
}

export function ATS({ score, tips }: ATSProps) {
	const tipsId = tips.map((item, index) => ({
		...item,
		id: ++index,
	}))

	const normalizedScore = normalizeScore(score)
	const tier = scoreTier(normalizedScore)
	const iconSrc =
		tier === 'excellent' ? (
			<HugeiconsIcon
				icon={BadgeCheckIcon}
				aria-hidden='true'
				className='size-10 text-success'
			/>
		) : tier === 'good' ? (
			<HugeiconsIcon
				icon={BadgeAlertIcon}
				aria-hidden='true'
				className='size-10 text-warning'
			/>
		) : (
			<HugeiconsIcon
				icon={BadgeXIcon}
				aria-hidden='true'
				className='size-10 text-destructive'
			/>
		)
	const subtitle =
		tier === 'excellent'
			? 'Great Job!'
			: tier === 'good'
				? 'Good Start'
				: 'Needs Improvement'

	return (
		<div className='card p-8 card-shadow'>
			<div className='mb-6 flex items-center gap-2 md:gap-4'>
				<div className='size-10'>{iconSrc}</div>
				<div>
					<h2 className='flex items-center gap-1 font-heading'>
						<span className='text-2xl font-semibold'>
							ATS Score - {normalizedScore}
						</span>
						<span className='text-sm text-muted-foreground'>/ 100</span>
					</h2>
				</div>
			</div>

			<div className='mb-6'>
				<h3 className='mb-2 text-xl font-semibold'>{subtitle}</h3>
				<p className='mb-4'>
					This score represents how well your resume is likely to perform in
					Applicant Tracking Systems used by employers.
				</p>

				<div className='space-y-3'>
					{tipsId.map((item) => (
						<div key={item.id} className='flex items-start gap-2'>
							<div className='size-6'>
								{item.type === 'good' ? (
									<HugeiconsIcon
										icon={BadgeCheckIcon}
										aria-hidden='true'
										className='text-success'
									/>
								) : (
									<HugeiconsIcon
										icon={BadgeAlertIcon}
										aria-hidden='true'
										className='text-warning'
									/>
								)}
							</div>

							<p>{item.tip}</p>
						</div>
					))}
				</div>
			</div>

			<p className='text-sm text-muted-foreground'>
				Keep refining your resume to improve your chances of getting past ATS
				filters and into the hands of recruiters.
			</p>
		</div>
	)
}
