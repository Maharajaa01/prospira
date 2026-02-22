import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import DashboardClient from '@/components/DashboardClient'
import FeedbackDashboardClient from '@/components/FeedbackDashboardClient'
import ManageCompaniesClient from '@/components/ManageCompaniesClient'
import LiveStatsClient from '@/components/LiveStatsClient'

export default async function Home() {
  const cookieStore = await cookies()
  const session = cookieStore.get('admin_session')

  if (!session) {
    return redirect('/login')
  }

  const supabase = await createClient()

  // Fetch Stats
  const { count: totalAttendees } = await supabase
    .from('attendees')
    .select('*', { count: 'exact', head: true })

  const { data: feedbackData } = await supabase
    .from('feedback')
    .select('rating')

  const avgRating = feedbackData && feedbackData.length > 0
    ? (feedbackData.reduce((acc, curr) => acc + curr.rating, 0) / feedbackData.length).toFixed(1)
    : "N/A"

  // Fetch Latest Attendees (Live-ish)
  const { data: latestAttendees } = await supabase
    .from('attendees')
    .select('*')
    .order('check_in_time', { ascending: false })
    .limit(10)

  // Fetch Latest Feedback
  const { data: latestFeedback } = await supabase
    .from('feedback')
    .select('*')
    .order('id', { ascending: false })
    .limit(10)

  // Fetch Companies
  const { data: latestCompanies, count: totalCompanies } = await supabase
    .from('companies')
    .select('*', { count: 'exact' })
    .order('name', { ascending: true })

  // Calculate unique attended companies
  const { data: attendedCompaniesData } = await supabase
    .from('attendees')
    .select('company_name')

  const uniqueAttendedCompanies = new Set(
    attendedCompaniesData
      ?.map(a => a.company_name)
      .filter(name => name && name.trim() !== '')
  ).size

  return (
    <div className="flex min-h-screen flex-col bg-black font-sans text-white selection:bg-indigo-500/30">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/10 blur-[120px]" />
      </div>

      <nav className="relative z-20 border-b border-white/5 bg-black/50 backdrop-blur-md px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/images/logo.png" alt="Prospira Logo" className="h-[40px] w-auto object-contain" />
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs uppercase tracking-widest text-zinc-500 font-bold">Session Active</span>
            <form action="/auth/logout" method="POST">
              <button className="rounded-full bg-white/5 px-4 py-1.5 text-xs font-semibold hover:bg-white/10 transition-colors">Sign Out</button>
            </form>
          </div>
        </div>
      </nav>

      <main className="relative z-10 mx-auto w-full max-w-7xl px-6 py-12 space-y-12">
        {/* Live Stats Grid */}
        <LiveStatsClient
          initialTotalAttendees={totalAttendees || 0}
          initialAvgRating={avgRating}
          initialTotalCompanies={totalCompanies || 0}
          initialAttendedCompanies={uniqueAttendedCompanies || 0}
        />

        {/* Live List Counter Component */}
        <DashboardClient initialAttendees={latestAttendees || []} />

        {/* Live Feedback Dashboard */}
        <FeedbackDashboardClient initialFeedback={latestFeedback || []} />

        {/* Manage Companies */}
        <ManageCompaniesClient initialCompanies={latestCompanies || []} />

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <a href="/attendance" target="_blank" className="flex items-center justify-between rounded-xl border border-white/5 bg-gradient-to-r from-indigo-500/5 to-transparent p-6 hover:border-indigo-500/20 transition-all group">
            <div>
              <h3 className="text-lg font-semibold">Attendance Page</h3>
              <p className="text-sm text-zinc-500">Public link for guest check-in</p>
            </div>
            <span className="text-indigo-400 group-hover:translate-x-1 transition-transform">→</span>
          </a>
          <a href="/feedback" target="_blank" className="flex items-center justify-between rounded-xl border border-white/5 bg-gradient-to-r from-purple-500/5 to-transparent p-6 hover:border-purple-500/20 transition-all group">
            <div>
              <h3 className="text-lg font-semibold">Feedback Page</h3>
              <p className="text-sm text-zinc-500">Public link for guest feedback</p>
            </div>
            <span className="text-purple-400 group-hover:translate-x-1 transition-transform">→</span>
          </a>
        </div>
      </main>

      <footer className="mt-auto py-8 text-center text-[10px] uppercase tracking-[0.2em] text-zinc-600">
        &copy; 2026 Prospira Dashboard &bull; Intelligence System
      </footer>
    </div>
  )
}
