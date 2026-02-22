'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import Footer from '@/components/Footer'

export default function AttendancePage() {
    const supabase = createClient()
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [success, setSuccess] = useState(false)
    const [guestNames, setGuestNames] = useState<string[]>([])
    const [companies, setCompanies] = useState<any[]>([])
    const [numAttendees, setNumAttendees] = useState(1)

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
        const event_code = formData.get('event_code') as string
        const location = formData.get('location') as string

        if (!company_name) {
            setMessage('Error: Please select a company from the list.')
            setLoading(false)
            return
        }

        const attendeesToInsert = []
        const savedNames = []

        for (let i = 0; i < numAttendees; i++) {
            const name = formData.get(`guest_name_${i}`) as string
            const contact = formData.get(`guest_contact_${i}`) as string

            if (!name || !name.trim() || !contact || !contact.trim()) {
                setMessage(`Error: Please fill in all name and contact details for Guest ${i + 1}.`)
                setLoading(false)
                return
            }

            attendeesToInsert.push({
                name: name.trim(),
                contact: contact.trim(),
                company_name,
                event_code,
                location
            })
            savedNames.push(name.trim())
        }

        if (attendeesToInsert.length === 0) {
            setMessage('Error: Please fill in at least one guest name and contact.')
            setLoading(false)
            return
        }

        const { error } = await supabase
            .from('attendees')
            .insert(attendeesToInsert)

        if (error) {
            setMessage('Error checking in: ' + error.message)
            setLoading(false)
        } else {
            setGuestNames(savedNames)
            setSuccess(true)
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-black font-sans text-white p-4 overflow-hidden">
                {/* Background decoration */}
                <div className="fixed inset-0 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] rounded-full bg-emerald-500/20 blur-[150px] animate-pulse" />
                </div>

                <div className="relative z-10 w-full max-w-md space-y-8 rounded-2xl border border-white/10 bg-zinc-900/80 p-10 backdrop-blur-xl shadow-2xl text-center transform transition-all animate-in fade-in zoom-in duration-700">
                    <div className="mx-auto h-24 w-24 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-[0_0_40px_rgba(52,211,153,0.4)] mb-8">
                        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>

                    <h1 className="text-4xl font-bold tracking-tight text-white mb-2">Welcome!</h1>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                        {guestNames.map((name, i) => (
                            <p key={i} className="text-xl text-emerald-400 font-medium">{name}</p>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-white/10">
                        <p className="text-zinc-400 mb-6">Successfully checked in {guestNames.length} {guestNames.length === 1 ? 'guest' : 'guests'}.</p>
                        <button
                            onClick={() => { setSuccess(false); setGuestNames([]); setNumAttendees(1); }}
                            className="rounded-lg border border-white/10 bg-white/5 px-6 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                        >
                            Check in another guest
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

            <div className="relative z-10 w-full max-w-md space-y-8 rounded-2xl border border-white/10 bg-zinc-900/80 p-8 backdrop-blur-xl shadow-2xl">
                <div className="text-center">
                    <img src="/images/logo.png" alt="Prospira Logo" className="h-[48px] w-auto object-contain mx-auto mb-6" />
                    <h1 className="text-3xl font-bold tracking-tight">Guest Check-in</h1>
                    <p className="mt-2 text-sm text-zinc-400">Welcome! Please provide your details to attend the event.</p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-6" suppressHydrationWarning>
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="company_name" className="block text-sm font-medium text-zinc-300 mb-1">Company / Organization</label>
                                <select
                                    id="company_name"
                                    name="company_name"
                                    suppressHydrationWarning
                                    className="block w-full rounded-lg border-0 bg-white/5 py-3 px-3 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-colors [&>option]:bg-zinc-900"
                                >
                                    <option value="">Select Company</option>
                                    {companies.map(c => (
                                        <option key={c.id} value={c.name}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label htmlFor="numAttendees" className="block text-sm font-medium text-zinc-300 mb-1">Number of Persons</label>
                                <select
                                    id="numAttendees"
                                    value={numAttendees}
                                    suppressHydrationWarning
                                    onChange={(e) => setNumAttendees(parseInt(e.target.value))}
                                    className="block w-full rounded-lg border-0 bg-white/5 py-3 px-3 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-colors [&>option]:bg-zinc-900"
                                >
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                        <option key={num} value={num}>{num} {num === 1 ? 'Person' : 'People'}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="my-6 border-t border-white/10 pt-4">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-indigo-400 mb-4">Guest Details</h3>
                            <div className="space-y-6 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                                {Array.from({ length: numAttendees }).map((_, i) => (
                                    <div key={i} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs font-bold text-zinc-500 uppercase">Guest {i + 1}</span>
                                        </div>
                                        <div>
                                            <input
                                                name={`guest_name_${i}`}
                                                type="text"
                                                suppressHydrationWarning
                                                className="block w-full rounded-lg border-0 bg-white/5 py-2.5 px-3 text-white ring-1 ring-inset ring-white/10 placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-colors hover:bg-white/10"
                                                placeholder="Full Name"
                                            />
                                        </div>
                                        <div>
                                            <input
                                                name={`guest_contact_${i}`}
                                                type="text"
                                                suppressHydrationWarning
                                                className="block w-full rounded-lg border-0 bg-white/5 py-2.5 px-3 text-white ring-1 ring-inset ring-white/10 placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-colors hover:bg-white/10"
                                                placeholder="Phone or Email"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="event_code" className="block text-sm font-medium text-zinc-300 mb-1">Event Code (Optional)</label>
                            <input
                                id="event_code"
                                name="event_code"
                                type="text"
                                suppressHydrationWarning
                                className="block w-full rounded-lg border-0 bg-white/5 py-3 px-4 text-white ring-1 ring-inset ring-white/10 placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-colors hover:bg-white/10"
                                placeholder="XYZ-123"
                            />
                        </div>

                        <div>
                            <label htmlFor="location" className="block text-sm font-medium text-zinc-300 mb-1">Location (Optional)</label>
                            <input
                                id="location"
                                name="location"
                                type="text"
                                suppressHydrationWarning
                                className="block w-full rounded-lg border-0 bg-white/5 py-3 px-4 text-white ring-1 ring-inset ring-white/10 placeholder:text-zinc-500 focus:ring-2 focus:ring-indigo-500 sm:text-sm transition-colors hover:bg-white/10"
                                placeholder="Main Hall"
                            />
                        </div>
                    </div>

                    {message && (
                        <div className={`text-sm p-3 rounded-lg ${message.startsWith('Error') ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="group relative flex w-full justify-center rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-500 disabled:opacity-50 shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] active:scale-[0.98]"
                    >
                        {loading ? (
                            <div className="flex items-center gap-2">
                                <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                                Checking in...
                            </div>
                        ) : 'Check-in Now'}
                    </button>
                </form>
            </div>
            <Footer />
        </div>
    )
}
