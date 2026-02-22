'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function LiveStatsClient({
    initialTotalAttendees,
    initialAvgRating,
    initialTotalCompanies,
    initialAttendedCompanies
}: {
    initialTotalAttendees: number,
    initialAvgRating: string | number,
    initialTotalCompanies: number,
    initialAttendedCompanies: number
}) {
    const supabase = createClient()
    const [totalAttendees, setTotalAttendees] = useState(initialTotalAttendees)
    const [avgRating, setAvgRating] = useState(initialAvgRating)
    const [totalCompanies, setTotalCompanies] = useState(initialTotalCompanies)
    const [attendedCompanies, setAttendedCompanies] = useState(initialAttendedCompanies)

    // Helper to fetch and update attended companies
    const updateAttendedCompanies = async () => {
        const { data } = await supabase.from('attendees').select('company_name')
        const uniqueCount = new Set(
            data?.map(a => a.company_name).filter(name => name && name.trim() !== '')
        ).size
        setAttendedCompanies(uniqueCount)
    }

    useEffect(() => {
        const pollStats = async () => {
            // 1. Fetch total attendees and calculate unique companies
            const { data: attendeesData } = await supabase.from('attendees').select('company_name')
            if (attendeesData) {
                setTotalAttendees(attendeesData.length)
                const uniqueCount = new Set(
                    attendeesData.map(a => a.company_name).filter(name => name && name.trim() !== '')
                ).size
                setAttendedCompanies(uniqueCount)
            }

            // 2. Fetch total registered companies count
            const { count: companiesCount } = await supabase.from('companies').select('*', { count: 'exact', head: true })
            if (companiesCount !== null) {
                setTotalCompanies(companiesCount)
            }

            // 3. Fetch feedback to calculate average rating
            const { data: feedbackData } = await supabase.from('feedback').select('rating')
            if (feedbackData && feedbackData.length > 0) {
                const avg = (feedbackData.reduce((acc, curr) => acc + curr.rating, 0) / feedbackData.length).toFixed(1)
                setAvgRating(avg)
            }
        }

        // Poll every 5 seconds
        const intervalId = setInterval(pollStats, 5000)

        return () => {
            clearInterval(intervalId)
        }
    }, [supabase])

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[
                { label: 'Total Attendees', value: totalAttendees, icon: 'Users', trend: 'Live' },
                { label: 'Avg Feedback', value: `${avgRating}/5`, icon: 'Star', trend: 'Live' },
                { label: 'Attended / Total Companies', value: `${attendedCompanies} / ${totalCompanies}`, icon: 'Building', trend: 'Live' },
            ].map((stat, i) => (
                <div key={i} className="group rounded-2xl border border-white/10 bg-zinc-900/80 p-6 transition-all hover:bg-zinc-800/80 relative overflow-hidden shadow-xl">
                    <div className="flex items-center justify-between mb-4 relative z-10">
                        <span className="text-sm font-medium text-zinc-400">{stat.label}</span>
                        <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">{stat.trend}</span>
                        </div>
                    </div>
                    <div className="text-4xl font-bold relative z-10">{stat.value}</div>

                    {/* Subtle animated background glow on hover */}
                    <div className="absolute -inset-x-4 -bottom-4 h-1/2 bg-gradient-to-t from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity blur-xl z-0 pointer-events-none" />
                </div>
            ))}
        </div>
    )
}
