import { HugeiconsIcon } from '@hugeicons/react'
import { FileUpIcon } from '@hugeicons/core-free-icons'

import { LinkButton } from '../ui/LinkButton'
import { BlankImage } from './BlankImage'

export function GridBlankState({ message }: { message: string }) {
	return (
		<div className='mx-auto flex-center sm:m-4 sm:mt-16'>
			<div className='mx-auto w-fit card p-8 text-center card-shadow sm:max-w-full'>
				<div className='m-auto size-60'>
					<BlankImage />
				</div>
				<div className='mb-6'>
					<h2 className='mb-2 font-heading text-2xl font-bold'>
						There's nothing here
					</h2>
					<p>{message}</p>
				</div>
				<LinkButton variant='primary' href='/upload'>
					<HugeiconsIcon icon={FileUpIcon} />
					<span>Upload Resume</span>
				</LinkButton>
			</div>
		</div>
	)
}
