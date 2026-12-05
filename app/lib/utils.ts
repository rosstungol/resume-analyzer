import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs))
}

export function formatSize(bytes: number): string {
	if (bytes === 0) return '0 bytes'

	const k = 1024
	const sizes: string[] = ['Bytes', 'KB', 'MB', 'GB']

	const i: number = Math.floor(Math.log(bytes) / Math.log(k))

	return `${parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`
}

export function normalizeScore(score: number): number {
	return Number.isFinite(score)
		? Math.max(0, Math.min(100, Math.round(score)))
		: 0
}

export type ScoreTier = 'excellent' | 'good' | 'poor'

export function scoreTier(score: number): ScoreTier {
	const normalized = normalizeScore(score)
	return normalized > 69 ? 'excellent' : normalized > 49 ? 'good' : 'poor'
}

export function scoreColor(score: number) {
	return {
		excellent: '#1ea293',
		good: '#ff9527',
		poor: '#fc5b36',
	}[scoreTier(score)]
}
