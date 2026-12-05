import { normalizeScore, scoreTier } from '@/lib/utils'
import { ScoreBadge } from '../ui/ScoreBadge'
import { StatusIcon } from './StatusIcon'

const STATUS_BY_TIER = {
	excellent: 'good',
	good: 'improve',
	poor: 'poor',
} as const

type CategoryHeaderProps = {
	title: string
	categoryScore: number
}

export function CategoryHeader({ title, categoryScore }: CategoryHeaderProps) {
	const normalizedScore = normalizeScore(categoryScore)

	return (
		<div className='flex gap-2 py-2 md:items-center md:gap-4'>
			<div className='p-1'>
				<StatusIcon type={STATUS_BY_TIER[scoreTier(normalizedScore)]} />
			</div>
			<div className='flex flex-col gap-2 md:flex-row md:items-center md:gap-6'>
				<h2 className='flex items-center gap-2 font-heading'>
					<span className='text-2xl font-semibold'>
						{title} - {normalizedScore}
					</span>
					<span className='text-sm text-muted-foreground'>/ 100</span>
				</h2>

				<ScoreBadge score={normalizedScore} />
			</div>
		</div>
	)
}
