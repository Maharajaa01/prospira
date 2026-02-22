'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function ManageCompaniesClient({ initialCompanies }: { initialCompanies: any[] }) {
    const [companies, setCompanies] = useState(initialCompanies)
    const [loading, setLoading] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')
    const [errorMessage, setErrorMessage] = useState('')
    const supabase = createClient()

    useEffect(() => {
        // Option to sync with realtime creation/deletion
        fetchCompanies()
        const channel = supabase
            .channel('public:companies')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'companies' }, () => {
                fetchCompanies()
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [supabase])

    async function fetchCompanies() {
        // Will fail gracefully if table doesnt exist yet
        const { data } = await supabase.from('companies').select('*').order('name', { ascending: true })
        if (data) setCompanies(data)
    }

    async function handleAddCompany(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        const form = e.currentTarget // Save the reference before async operations
        const formData = new FormData(form)
        const name = formData.get('name') as string

        // Check for duplicates (case-insensitive)
        const exists = companies.some(c => c.name.toLowerCase().trim() === name.toLowerCase().trim())
        if (exists) {
            setErrorMessage('This company already exists!')
            setTimeout(() => setErrorMessage(''), 4000)
            setLoading(false)
            return
        }

        const { error } = await supabase.from('companies').insert([{ name: name.trim() }])
        setLoading(false)
        if (!error) {
            form.reset()
            fetchCompanies()
            setErrorMessage('')
            setSuccessMessage(`Company "${name.trim()}" added!`)
            setTimeout(() => setSuccessMessage(''), 4000)
        } else {
            setErrorMessage('Error adding company: ' + error.message)
            setTimeout(() => setErrorMessage(''), 5000)
        }
    }

    async function handleDeleteCompany(id: any) {
        if (!confirm('Are you sure you want to delete this company? It will no longer appear in the attendance form.')) return
        await supabase.from('companies').delete().eq('id', id)
        fetchCompanies()
        setSuccessMessage('Company deleted successfully.')
        setTimeout(() => setSuccessMessage(''), 4000)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">Manage Companies</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-white/10 bg-zinc-900/80 p-6 shadow-2xl">
                    <h3 className="text-lg font-semibold mb-4 text-zinc-300">Add New Company</h3>
                    <form onSubmit={handleAddCompany} className="flex gap-3" suppressHydrationWarning>
                        <input
                            name="name"
                            required
                            placeholder="Company Name"
                            suppressHydrationWarning
                            className="flex-1 rounded-lg border-0 bg-white/5 py-2.5 px-4 text-white ring-1 ring-inset ring-white/10 placeholder:text-zinc-400 focus:ring-2 focus:ring-emerald-500 sm:text-sm transition-colors hover:bg-white/10 outline-none"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-emerald-500 disabled:opacity-50 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                        >
                            {loading ? '...' : 'Add'}
                        </button>
                    </form>
                    <p className="mt-4 text-xs text-zinc-500">
                        Added companies will instantly appear in the dropdown on the public attendance form.
                    </p>

                    {successMessage && (
                        <div className="mt-4 p-4 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-sm font-bold shadow-lg shadow-emerald-500/20">
                            ✓ {successMessage}
                        </div>
                    )}

                    {errorMessage && (
                        <div className="mt-4 p-4 rounded-xl bg-red-500/20 border border-red-400 text-red-300 text-sm font-bold shadow-lg shadow-red-500/20">
                            {errorMessage}
                        </div>
                    )}
                </div>

                <div className="rounded-2xl border border-white/10 bg-zinc-900/80 p-6 max-h-[300px] overflow-y-auto shadow-2xl custom-scrollbar">
                    <h3 className="text-lg font-semibold mb-4 text-emerald-400">Registered Companies ({companies.length})</h3>
                    {companies.length === 0 ? (
                        <p className="text-zinc-500 text-sm italic">No companies added yet. Please add at least one company to display the dropdown in the attendance form.</p>
                    ) : (
                        <ul className="space-y-2">
                            {companies.map(company => (
                                <li key={company.id} className="flex items-center justify-between group rounded-xl border border-white/5 bg-zinc-800/50 px-4 py-3 hover:border-white/10 transition-colors">
                                    <span className="font-medium text-zinc-300 group-hover:text-white transition-colors">{company.name}</span>
                                    <button
                                        onClick={() => handleDeleteCompany(company.id)}
                                        className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-300 text-[10px] uppercase font-bold tracking-wider rounded bg-red-500/10 px-2 py-1 border border-red-500/20"
                                    >
                                        Remove
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    )
}
