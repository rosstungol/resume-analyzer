import { describe, expect, it } from 'vite-plus/test'

import { feedbackSchema } from './schemas'

const validFeedback = {
	overallScore: 82,
	ATS: {
		score: 78,
		tips: [{ type: 'good', tip: 'Clear headings' }],
	},
	toneAndStyle: {
		score: 74,
		tips: [{ type: 'good', tip: 'Professional', explanation: 'Sounds calm.' }],
	},
	content: {
		score: 80,
		tips: [
			{ type: 'improve', tip: 'Add numbers', explanation: 'Use metrics.' },
		],
	},
	structure: {
		score: 76,
		tips: [{ type: 'good', tip: 'Short lines', explanation: 'Easy to scan.' }],
	},
	skills: {
		score: 72,
		tips: [
			{ type: 'improve', tip: 'List tools', explanation: 'Name the stack.' },
		],
	},
}

describe('feedbackSchema', () => {
	it('rejects missing required fields', () => {
		const result = feedbackSchema.safeParse({ overallScore: 80 })
		expect(result.success).toBe(false)
	})

	it('accepts a complete AI payload', () => {
		expect(feedbackSchema.safeParse(validFeedback).success).toBe(true)
	})

	it('clamps out-of-range scores and unknown tip types', () => {
		const result = feedbackSchema.safeParse({
			...validFeedback,
			overallScore: 105,
			ATS: { score: -5, tips: [{ type: 'warning', tip: 'Odd type' }] },
		})

		expect(result.success).toBe(true)
		if (!result.success) return

		expect(result.data.overallScore).toBe(100)
		expect(result.data.ATS.score).toBe(0)
		expect(result.data.ATS.tips[0]?.type).toBe('improve')
	})
})
