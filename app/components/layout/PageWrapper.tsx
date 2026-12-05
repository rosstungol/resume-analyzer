import type { ReactNode } from 'react'

import { CursorGrid } from './CursorGrid'

export function PageWrapper({ children }: { children: ReactNode }) {
	return (
		<div className='relative min-h-screen'>
			<div
				className='pointer-events-none fixed top-0 left-0 z-10 h-screen w-full'
				aria-hidden='true'
			>
				<CursorGrid
					cellSize={40}
					color='rgb(255, 227, 227)'
					gridColor='#e9e6e0'
					gridStyle='lines'
					radius={120}
					gridOpacity={1}
					fillOpacity={0}
					edgeFade={0}
				/>
			</div>
			<div className='relative z-20 container m-auto px-4 py-5'>{children}</div>
		</div>
	)
}
