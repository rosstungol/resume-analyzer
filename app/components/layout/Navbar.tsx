import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { usePuterStore } from '@/lib/puter'
import { cn } from '@/lib/utils'

export function Navbar({ children }: { children?: ReactNode }) {
	const auth = usePuterStore((state) => state.auth)

	return (
		<nav
			className={cn(
				'flex h-fit w-full flex-col items-center justify-between card py-2 card-shadow md:min-h-18 md:flex-row md:px-5',
				auth.isAuthenticated && 'gap-4'
			)}
		>
			<Link to='/'>
				<h1 className='font-heading text-4xl font-black text-accent-foreground text-stroke'>
					resmyze
				</h1>
			</Link>
			{children && <div className='flex gap-2'>{children}</div>}
		</nav>
	)
}
