'use client'

import Link from 'next/link'
import { Activity, ShieldAlert, User, HeartPulse, ArrowRight } from 'lucide-react'

export default function Launchpad() {
  const roles = [
    { title: "Administrator", icon: ShieldAlert, color: "text-blue-500", path: "/admin", desc: "Verify staff & manage system security." },
    { title: "Medical Staff", icon: HeartPulse, color: "text-emerald-500", path: "/doctor", desc: "Upload diagnostics & request data access." },
    { title: "Patient", icon: User, color: "text-indigo-500", path: "/patient", desc: "Manage privacy & view medical history." }
  ]

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="flex items-center gap-4 mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="bg-blue-600 p-3 rounded-2xl shadow-xl shadow-blue-500/20">
          <Activity className="text-white h-8 w-8" />
        </div>
        <h1 className="text-4xl font-black tracking-tighter italic">Medichain <span className="text-blue-500 not-italic">v1.0</span></h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full">
        {roles.map((role) => (
          <Link key={role.path} href={role.path} className="group relative bg-slate-900/40 border border-slate-800 p-8 rounded-[3rem] hover:border-blue-500/50 transition-all hover:bg-slate-900/60 overflow-hidden">
            <role.icon className={`h-12 w-12 mb-6 transition-transform group-hover:scale-110 duration-500 ${role.color}`} />
            <h3 className="text-2xl font-bold mb-3">{role.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-8">{role.desc}</p>
            <div className="flex items-center text-xs font-black uppercase tracking-widest text-blue-500 group-hover:gap-3 gap-2 transition-all">
              Enter Portal <ArrowRight size={14} />
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}