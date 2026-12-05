import { cn, scoreTier } from '@/lib/utils'

const TIERS = {
	excellent: { text: 'Excellent', color: 'bg-success' },
	good: { text: 'Good', color: 'bg-warning' },
	poor: { text: 'Needs work', color: 'bg-destructive' },
}

export function ScoreBadge({ score }: { score: number }) {
	const { text, color } = TIERS[scoreTier(score)]

	return (
		<div
			className={cn(
				'inline-block h-fit w-fit rounded-full px-2 py-1 text-xs font-semibold text-white',
				color
			)}
		>
			<p className='text-stroke-sm'>{text}</p>
		</div>
	)
}
