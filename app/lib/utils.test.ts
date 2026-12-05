import { describe, expect, it } from 'vite-plus/test'

import { formatSize, normalizeScore, scoreTier } from './utils'

describe('formatSize', () => {
	it('formats bytes and has no trailing space', () => {
		expect(formatSize(0)).toBe('0 bytes')
		expect(formatSize(1024)).toBe('1 KB')
		expect(formatSize(1536)).toBe('1.5 KB')
	})
})

describe('score helpers', () => {
	it('normalizes and maps tiers consistently', () => {
		expect(normalizeScore(105)).toBe(100)
		expect(normalizeScore(-1)).toBe(0)
		expect(scoreTier(70)).toBe('excellent')
		expect(scoreTier(60)).toBe('good')
		expect(scoreTier(49)).toBe('poor')
	})
})
