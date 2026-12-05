import * as z from 'zod'

import { normalizeScore } from '@/lib/utils'

export const uploadFormSchema = z.object({
	companyName: z.string().min(1, 'Company name is required'),
	jobTitle: z.string().min(1, 'Job title is required'),
	jobDescription: z.string().min(1, 'Job description is required'),
	file: z
		.file()
		.max(20 * 1024 * 1024, 'Max file size is 20 MB')
		.mime('application/pdf', 'Only PDF format is supported')
		.nullable(),
})

const atsTipSchema = z.object({
	type: z.enum(['good', 'improve']).catch('improve'),
	tip: z.string(),
})

const categoryTipSchema = atsTipSchema.extend({
	explanation: z.string(),
})

// AI output can be slightly off. Clamp scores and unknown tip types instead of
// hiding an otherwise valid review.
const scoreSchema = z.number().transform(normalizeScore)

const categorySchema = z.object({
	score: scoreSchema,
	tips: z.array(categoryTipSchema),
})

export const feedbackSchema = z.object({
	overallScore: scoreSchema,
	ATS: z.object({
		score: scoreSchema,
		tips: z.array(atsTipSchema),
	}),
	toneAndStyle: categorySchema,
	content: categorySchema,
	structure: categorySchema,
	skills: categorySchema,
})
