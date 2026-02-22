'use client'

export default function Footer() {
    return (
        <footer className="mt-12 py-8 bg-black/40 backdrop-blur-sm border-t border-white/5">
            <div className="container mx-auto px-4 text-center">
                <p className="text-zinc-500 text-xs font-bold uppercase tracking-[0.2em]">
                    Miracles Event Management
                </p>
                <p className="text-[10px] text-zinc-600 mt-2 font-medium">
                    © {new Date().getFullYear()} • All rights reserved
                </p>
            </div>
        </footer>
    );
}
