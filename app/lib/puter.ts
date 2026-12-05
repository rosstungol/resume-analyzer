import { create } from 'zustand'

import type {
	AIResponse,
	ChatMessage,
	FSItem,
	KVItem,
	PuterChatOptions,
	PuterUser,
} from '@/data/types/puter'
import { AI_MODEL } from './response'

declare global {
	interface Window {
		puter: {
			auth: {
				getUser: () => Promise<PuterUser>
				isSignedIn: () => Promise<boolean>
				signIn: () => Promise<void>
				signOut: () => Promise<void>
			}
			fs: {
				read: (path: string) => Promise<Blob>
				upload: (file: File[] | Blob[]) => Promise<FSItem>
				delete: (path: string) => Promise<void>
				readdir: (path: string) => Promise<FSItem[] | undefined>
			}
			ai: {
				chat: (
					prompt: string | ChatMessage[],
					options?: PuterChatOptions
				) => Promise<object>
			}
			kv: {
				get: (key: string) => Promise<string | null>
				set: (key: string, value: string) => Promise<boolean>
				list: (
					pattern: string,
					returnValues?: boolean
				) => Promise<string[] | KVItem[]>
				flush: () => Promise<boolean>
			}
		}
	}
}

type PuterStore = {
	isLoading: boolean
	error: string | null
	auth: {
		user: PuterUser | null
		isAuthenticated: boolean
		signIn: () => Promise<void>
		signOut: () => Promise<void>
		checkAuthStatus: () => Promise<boolean>
	}
	fs: {
		read: (path: string) => Promise<Blob | undefined>
		upload: (file: File[] | Blob[]) => Promise<FSItem | undefined>
		delete: (path: string) => Promise<void>
		readDir: (path: string) => Promise<FSItem[] | undefined>
	}
	ai: {
		feedback: (path: string, message: string) => Promise<AIResponse | undefined>
	}
	kv: {
		get: (key: string) => Promise<string | null | undefined>
		set: (key: string, value: string) => Promise<boolean | undefined>
		list: (
			pattern: string,
			returnValues?: boolean
		) => Promise<string[] | KVItem[] | undefined>
		flush: () => Promise<boolean | undefined>
	}

	init: () => void
}

const getPuter = (): typeof window.puter | null =>
	typeof window !== 'undefined' && window.puter ? window.puter : null

export const usePuterStore = create<PuterStore>((set, get) => {
	const authBase = () => ({
		signIn: get().auth.signIn,
		signOut: get().auth.signOut,
		checkAuthStatus: get().auth.checkAuthStatus,
	})

	const setError = (msg: string) => {
		set({
			error: msg,
			isLoading: false,
			auth: { ...authBase(), user: null, isAuthenticated: false },
		})
	}

	const checkAuthStatus = async (): Promise<boolean> => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return false
		}

		set({ isLoading: true, error: null })

		try {
			const isSignedIn = await puter.auth.isSignedIn()
			if (isSignedIn) {
				const user = await puter.auth.getUser()
				set({
					auth: { ...authBase(), user, isAuthenticated: true },
					isLoading: false,
				})
				return true
			}

			set({
				auth: { ...authBase(), user: null, isAuthenticated: false },
				isLoading: false,
			})
			return false
		} catch (err) {
			const msg =
				err instanceof Error ? err.message : 'Failed to check auth status'
			setError(msg)
			return false
		}
	}

	const signIn = async (): Promise<void> => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}

		set({ isLoading: true, error: null })

		try {
			await puter.auth.signIn()
			await checkAuthStatus()
		} catch (err) {
			const msg = err instanceof Error ? err.message : 'Sign in failed'
			setError(msg)
		}
	}

	const signOut = async (): Promise<void> => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}

		set({ isLoading: true, error: null })

		try {
			await puter.auth.signOut()
			set({
				auth: { ...authBase(), user: null, isAuthenticated: false },
				isLoading: false,
			})
		} catch (err) {
			const msg = err instanceof Error ? err.message : 'Sign out failed'
			setError(msg)
		}
	}

	const init = (): void => {
		const puter = getPuter()
		if (puter) {
			void checkAuthStatus()
			return
		}

		const interval = setInterval(() => {
			if (getPuter()) {
				clearInterval(interval)
				void checkAuthStatus()
			}
		}, 100)

		setTimeout(() => {
			clearInterval(interval)
			if (!getPuter()) {
				setError('Puter.js failed to load within 10 seconds')
			}
		}, 10000)
	}

	const readFile = async (path: string) => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}
		return puter.fs.read(path)
	}

	const upload = async (files: File[] | Blob[]) => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}
		return puter.fs.upload(files)
	}

	const deleteFile = async (path: string) => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}
		return puter.fs.delete(path)
	}

	const readDir = async (path: string) => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}
		return puter.fs.readdir(path)
	}

	const feedback = async (path: string, message: string) => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}

		return puter.ai.chat(
			[
				{
					role: 'user',
					content: [
						{
							type: 'file',
							puter_path: path,
						},
						{
							type: 'text',
							text: message,
						},
					],
				},
			],
			{ model: AI_MODEL }
		) as Promise<AIResponse | undefined>
	}

	const getKV = async (key: string) => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}
		return puter.kv.get(key)
	}

	const setKV = async (key: string, value: string) => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}
		return puter.kv.set(key, value)
	}

	const listKV = async (pattern: string, returnValues?: boolean) => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}
		return puter.kv.list(pattern, returnValues ?? false)
	}

	const flushKV = async () => {
		const puter = getPuter()
		if (!puter) {
			setError('Puter.js not available')
			return
		}
		return puter.kv.flush()
	}

	return {
		isLoading: true,
		error: null,
		auth: {
			user: null,
			isAuthenticated: false,
			signIn,
			signOut,
			checkAuthStatus,
		},
		fs: {
			read: (path: string) => readFile(path),
			readDir: (path: string) => readDir(path),
			upload: (files: File[] | Blob[]) => upload(files),
			delete: (path: string) => deleteFile(path),
		},
		ai: {
			feedback: (path: string, message: string) => feedback(path, message),
		},
		kv: {
			get: (key: string) => getKV(key),
			set: (key: string, value: string) => setKV(key, value),
			list: (pattern: string, returnValues?: boolean) =>
				listKV(pattern, returnValues),
			flush: () => flushKV(),
		},
		init,
	}
})
