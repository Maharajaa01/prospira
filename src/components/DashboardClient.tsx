'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/utils/supabase/client'
import Footer from '@/components/Footer'

export default function DashboardClient({ initialAttendees }: { initialAttendees: any[] }) {
    const [attendees, setAttendees] = useState(initialAttendees)
    const [companies, setCompanies] = useState<any[]>([])
    const [selectedCompany, setSelectedCompany] = useState<string>('all')
    const [notification, setNotification] = useState<{ message: string, id: number, title?: string } | null>(null)
    const [isAudioUnlocked, setIsAudioUnlocked] = useState(false)
    const isAudioUnlockedRef = useRef(false)
    const [lastFetchTime, setLastFetchTime] = useState<string>('--:--:--')
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const lastSeenIdRef = useRef<string | null>(null)
    const isInitialLoad = useRef(true)
    const supabase = createClient()

    useEffect(() => {
        // Initialize audio explicitly on client
        if (!audioRef.current) {
            audioRef.current = new Audio('/notification.mp3')
            audioRef.current.volume = 0.8
        }

        // Unlock browser audio context on first user interaction anywhere
        const unlockAudio = () => {
            if (audioRef.current) {
                audioRef.current.play().then(() => {
                    audioRef.current!.pause()
                    audioRef.current!.currentTime = 0
                    setIsAudioUnlocked(true)
                    isAudioUnlockedRef.current = true
                    console.log('🔊 Audio system unlocked successfully')
                }).catch((err) => {
                    console.warn('🔇 Audio unlock failed:', err)
                })
            }
            document.removeEventListener('click', unlockAudio)
        }
        document.addEventListener('click', unlockAudio)

        const fetchCompanies = async () => {
            const { data } = await supabase.from('companies').select('*').order('name', { ascending: true })
            if (data) setCompanies(data)
        }
        fetchCompanies()

        // Robust Polling Mechanism - Highest Reliability
        const pollAttendees = async () => {
            const { data, error } = await supabase
                .from('attendees')
                .select('*')
                .order('check_in_time', { ascending: false })
                .limit(50)

            setLastFetchTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }))

            if (error) {
                console.error('❌ Attendee Poll Error:', error)
                return
            }

            if (data) {
                const latest = data.length > 0 ? data[0] : null
                const latestId = latest ? String(latest.id) : null

                // CRITICAL FIX: Mark initial load as done even if table is empty
                if (isInitialLoad.current) {
                    console.log('✅ Attendee Poll: Initialized. Current latest ID:', latestId)
                    lastSeenIdRef.current = latestId
                    setAttendees(data)
                    isInitialLoad.current = false
                    return
                }

                // If we see a new ID at the top, something new happened!
                // We compare to ensure it's not null (if it was empty before)
                if (latestId !== null && latestId !== lastSeenIdRef.current) {
                    console.log('🔔 NEW ATTENDEE DETECTED:', latest?.name)
                    lastSeenIdRef.current = latestId

                    // Trigger sound ONLY if unlocked to avoid console errors
                    // Using Ref to avoid stale closure in polling loop
                    if (isAudioUnlockedRef.current && audioRef.current) {
                        try {
                            audioRef.current.currentTime = 0
                            const playPromise = audioRef.current.play()
                            if (playPromise !== undefined) {
                                playPromise.catch(() => { }) // Silent catch
                            }
                        } catch (error) { }
                    }

                    // Show notification
                    setNotification({
                        message: latest?.company_name ? `From ${latest.company_name}` : 'Just checked in',
                        title: latest?.name || 'New Guest',
                        id: Date.now()
                    } as any)
                    setTimeout(() => setNotification(null), 5000)
                }

                setAttendees(data)
            }
        }

        pollAttendees()
        const intervalId = setInterval(pollAttendees, 5000)

        return () => {
            clearInterval(intervalId)
            document.removeEventListener('click', unlockAudio)
        }
    }, [])

    const filteredAttendees = selectedCompany === 'all'
        ? attendees
        : attendees.filter(a => a.company_name === selectedCompany)

    const exportToCSV = () => {
        if (filteredAttendees.length === 0) return
        const headers = ['ID', 'Name', 'Contact', 'Company', 'Event Code', 'Check-in Time', 'Location']
        const csvContent = [
            headers.join(','),
            ...filteredAttendees.map(row => [
                row.id,
                `"${row.name}"`,
                `"${row.contact}"`,
                `"${row.company_name || ''}"`,
                `"${row.event_code || ''}"`,
                row.check_in_time,
                `"${row.location || ''}"`
            ].join(','))
        ].join('\n')

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', `attendees_${new Date().toISOString().split('T')[0]}.csv`)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <h2 className="text-2xl font-bold">All Attendees</h2>
                    <div className="flex items-center gap-2 text-[10px] text-zinc-500 uppercase tracking-widest font-bold" suppressHydrationWarning>
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        Last Sync: {lastFetchTime}
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <select
                        value={selectedCompany}
                        onChange={(e) => setSelectedCompany(e.target.value)}
                        suppressHydrationWarning
                        className="flex-1 sm:flex-none rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition-colors [&>option]:bg-zinc-900 outline-none"
                    >
                        <option value="all">All Companies</option>
                        {companies.map(c => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                    </select>

                    <button
                        onClick={exportToCSV}
                        className="flex-1 sm:flex-none rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium hover:bg-white/10 transition-colors"
                    >
                        Export CSV
                    </button>
                    <div className="flex items-center gap-2 rounded-lg bg-indigo-500/10 px-3 py-2 border border-indigo-500/20">
                        <span className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                        <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Live</span>
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto overflow-y-auto max-h-[500px] rounded-2xl border border-white/10 bg-zinc-900/80 w-full shadow-2xl">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                    <thead>
                        <tr className="border-b border-white/10 bg-zinc-900/40">
                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">Guest</th>
                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">Contact</th>
                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">Company</th>
                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">Event</th>
                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">Time</th>
                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">Location</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {filteredAttendees.map((attendee) => (
                            <tr key={attendee.id} className="hover:bg-white/[0.04] transition-colors group">
                                <td className="px-6 py-4 font-semibold text-zinc-200">{attendee.name}</td>
                                <td className="px-6 py-4 text-zinc-400 text-sm">{attendee.contact}</td>
                                <td className="px-6 py-4 text-zinc-300 text-sm">{attendee.company_name || '--'}</td>
                                <td className="px-6 py-4">
                                    <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] font-bold text-zinc-500 border border-white/5">
                                        {attendee.event_code || 'General'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-zinc-500 text-xs" suppressHydrationWarning>
                                    {new Date(attendee.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                                </td>
                                <td className="px-6 py-4 text-zinc-400 text-sm italic">{attendee.location || '--'}</td>
                            </tr>
                        ))}
                        {filteredAttendees.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-zinc-500 italic">No attendees yet. Waiting for first guest...</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Live Notification Toast - Professional UI */}
            {notification && (
                <div key={notification.id} className="fixed bottom-6 right-6 left-6 sm:left-auto z-50 animate-in slide-in-from-right-8 fade-in duration-500">
                    <div className="relative overflow-hidden flex items-start gap-4 rounded-xl border border-white/10 bg-zinc-900/95 p-4 pr-12 shadow-[0_8px_30px_rgb(0,0,0,0.5)] backdrop-blur-2xl ring-1 ring-white/5 w-full sm:w-80">
                        {/* Glow effect */}
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500" />

                        <div className="relative mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-inner">
                            <span className="text-white font-bold text-lg">{notification.title?.charAt(0) || 'G'}</span>
                            <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-zinc-900"></span>
                            </span>
                        </div>
                        <div className="flex flex-col gap-0.5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">New Attendee</p>
                            <p className="text-sm font-bold text-white leading-tight truncate w-48">{notification.title}</p>
                            <p className="text-xs text-zinc-400 mt-0.5">{notification.message}</p>
                        </div>
                        <button
                            onClick={() => setNotification(null)}
                            className="absolute top-3 right-3 text-zinc-500 hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-full p-1"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
