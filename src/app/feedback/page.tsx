'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import Footer from '@/components/Footer'

export default function FeedbackPage() {
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(false)
    const [submitted, setSubmitted] = useState(false)
    const [rating, setRating] = useState(5)
    const [message, setMessage] = useState('')
    const [companies, setCompanies] = useState<any[]>([])

    useEffect(() => {
        const fetchCompanies = async () => {
            const { data } = await supabase.from('companies').select('*').order('name', { ascending: true })
            if (data) setCompanies(data)
        }
        fetchCompanies()
    }, [supabase])

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        const formData = new FormData(e.currentTarget)
        const company_name = formData.get('company_name') as string
        const name = formData.get('name') as string
        const contact = formData.get('contact') as string
        const comments = formData.get('comments') as string

        if (!company_name) {
            setMessage('Error: Please select your company.')
            setLoading(false)
            return
        }

        const { error } = await supabase
            .from('feedback')
            .insert([
                {
                    rating,
                    comments,
                    experience_questions: {
                        name: name,
                        contact: contact,
                        company_name: company_name
                    }
                }
            ])

        setLoading(false)
        if (error) {
            setMessage('Error submitting feedback: ' + error.message)
        } else {
            setSubmitted(true)
        }
    }

    if (submitted) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-black font-sans text-white p-4 overflow-hidden">
                <div className="fixed inset-0 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] rounded-full bg-indigo-500/20 blur-[150px] animate-pulse" />
                </div>

                <div className="relative z-10 w-full max-w-md space-y-8 rounded-2xl border border-white/10 bg-zinc-900/80 p-10 backdrop-blur-xl shadow-2xl text-center transform transition-all animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="mx-auto h-24 w-24 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center shadow-[0_0_40px_rgba(99,102,241,0.4)] mb-8">
                        <span className="text-4xl">🎉</span>
                    </div>

                    <h2 className="text-3xl font-bold mb-2">Thank you!</h2>
                    <p className="text-zinc-400">Your feedback has been received and helps us improve.</p>

                    <div className="mt-8 pt-6 border-t border-white/10">
                        <button
                            onClick={() => { setSubmitted(false); setRating(5); }}
                            className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
                        >
                            Submit another response
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-black font-sans text-white p-4">
            {/* Background decoration */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/10 blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-md space-y-8 rounded-2xl border border-white/10 bg-zinc-900/80 p-8 backdrop-blur-xl shadow-2xl transition-all">
                <div className="text-center">
                    <img src="/images/logo.png" alt="Prospira Logo" className="h-[48px] w-auto object-contain mx-auto mb-6" />
                    <h1 className="text-3xl font-bold tracking-tight">Post-Event Feedback</h1>
                    <p className="mt-2 text-sm text-zinc-400">We hope you enjoyed the event! We value your opinion.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6" suppressHydrationWarning>
                    <div className="space-y-6">
                        {/* 1. Company Selection */}
                        <div>
                            <label htmlFor="company_name" className="block text-sm font-medium text-zinc-300 mb-1">Company / Organization</label>
                            <select
                                id="company_name"
                                name="company_name"
                                required
                                suppressHydrationWarning
                                className="block w-full rounded-lg border-0 bg-white/5 py-3 px-4 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-colors hover:bg-white/10 [&>option]:bg-zinc-900 outline-none"
                            >
                                <option value="">Select Company</option>
                                {companies.map(c => (
                                    <option key={c.id} value={c.name}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* 2. Guest Details */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-zinc-300 mb-1">Name</label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    required
                                    suppressHydrationWarning
                                    className="block w-full rounded-lg border-0 bg-white/5 py-2.5 px-4 text-white ring-1 ring-inset ring-white/10 placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-colors hover:bg-white/10"
                                    placeholder="John Doe"
                                />
                            </div>
                            <div>
                                <label htmlFor="contact" className="block text-sm font-medium text-zinc-300 mb-1">Phone / Email</label>
                                <input
                                    id="contact"
                                    name="contact"
                                    type="text"
                                    required
                                    suppressHydrationWarning
                                    className="block w-full rounded-lg border-0 bg-white/5 py-2.5 px-4 text-white ring-1 ring-inset ring-white/10 placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-colors hover:bg-white/10"
                                    placeholder="Contact info"
                                />
                            </div>
                        </div>

                        {/* 3. Rating Section */}
                        <div className="pt-2">
                            <label className="block text-sm font-medium text-zinc-300 mb-3 text-center">Overall Rating</label>
                            <div className="flex gap-3 justify-center">
                                {[1, 2, 3, 4, 5].map((num) => (
                                    <button
                                        key={num}
                                        type="button"
                                        onClick={() => setRating(num)}
                                        className={`h-12 w-12 rounded-xl flex items-center justify-center text-lg font-bold transition-all border ${rating === num
                                            ? 'bg-indigo-600 border-indigo-400 text-white scale-110 shadow-lg shadow-indigo-500/30'
                                            : 'bg-white/5 border-white/10 text-zinc-500 hover:border-white/20 hover:bg-white/10'
                                            }`}
                                    >
                                        {num}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 4. Comments (Last feedback) */}
                        <div>
                            <label htmlFor="comments" className="block text-sm font-medium text-zinc-300 mb-2">Any additional comments?</label>
                            <textarea
                                id="comments"
                                name="comments"
                                rows={4}
                                suppressHydrationWarning
                                className="block w-full rounded-lg border-0 bg-white/5 py-3 px-4 text-white ring-1 ring-inset ring-white/10 placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-colors hover:bg-white/10"
                                placeholder="Tell us what you liked or how we can improve..."
                            />
                        </div>
                    </div>

                    {message && (
                        <div className="text-sm p-3 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20">
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="group relative flex w-full justify-center rounded-lg bg-indigo-600 px-4 py-3.5 text-sm font-semibold text-white transition-all hover:bg-indigo-500 disabled:opacity-50 shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] active:scale-[0.98]"
                    >
                        {loading ? (
                            <div className="flex items-center gap-2">
                                <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                                Submitting...
                            </div>
                        ) : 'Submit Feedback'}
                    </button>
                </form>
            </div>
            <Footer />
        </div>
    )
}
