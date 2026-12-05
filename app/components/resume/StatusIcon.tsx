import { HugeiconsIcon } from '@hugeicons/react'
import {
	BadgeAlertIcon,
	BadgeCheckIcon,
	BadgeXIcon,
} from '@hugeicons/core-free-icons'

type StatusType = 'good' | 'improve' | 'poor'

export function StatusIcon({ type }: { type: StatusType }) {
	if (type === 'poor') {
		return (
			<div className='size-6'>
				<HugeiconsIcon icon={BadgeXIcon} className='text-destructive' />
			</div>
		)
	}

	return type === 'good' ? (
		<div className='size-6'>
			<HugeiconsIcon icon={BadgeCheckIcon} className='text-success' />
		</div>
	) : (
		<div className='size-6'>
			<HugeiconsIcon icon={BadgeAlertIcon} className='text-warning' />
		</div>
	)
}
