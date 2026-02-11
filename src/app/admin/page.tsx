'use client'

import { useState, useEffect } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/utils/constants'
import { ShieldAlert, UserCheck, UserX, Users, Activity, Loader2, Lock, ChevronLeft, Search, PlusCircle } from 'lucide-react'
import Link from 'next/link'

export default function AdminDashboard() {
  const { address, isConnected } = useAccount()
  const [mounted, setMounted] = useState(false)
  
  // Form State
  const [newDocAddr, setNewDocAddr] = useState('')
  const [newDocName, setNewDocName] = useState('')

  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash })

  // 1. GET ADMIN ADDRESS
  const { data: adminAddress } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'admin',
  })

  // 2. GET ALL DOCTORS
  const { data: allDoctors, refetch: refetchDoctors } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getAllDoctors',
  })

  // 3. GET ALL PATIENTS
  const { data: allPatients, refetch: refetchPatients } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getAllPatients',
  })

  useEffect(() => {
    setMounted(true)
    if (isConfirmed) {
      refetchDoctors()
      setNewDocAddr('')
      setNewDocName('')
    }
  }, [isConfirmed, refetchDoctors])

  // --- ADMIN ACTIONS ---
  const handleVerifyDoctor = () => {
    if (!newDocAddr || !newDocName) return alert("Enter Address and Name")
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'verifyDoctor',
      args: [newDocAddr, newDocName],
    })
  }

  const handleRevokeDoctor = (targetAddr: string) => {
    if (!confirm("Are you sure you want to revoke this doctor?")) return;
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'revokeDoctor',
      args: [targetAddr],
    })
  }

  if (!mounted) return null

  // ACCESS CONTROL
  const isAdmin = address && adminAddress && address.toLowerCase() === (adminAddress as string).toLowerCase();

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center text-center p-4">
        <ShieldAlert className="h-24 w-24 text-red-500 mb-6" />
        <h1 className="text-3xl font-black text-white mb-2">ACCESS DENIED</h1>
        <p className="text-slate-500 mb-8">You are not the contract administrator.</p>
        <Link href="/" className="bg-slate-800 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-700 transition-all">Return Home</Link>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 font-sans pb-20">
      <nav className="flex justify-between items-center px-10 py-6 border-b border-slate-800/60 bg-[#020617]/80 sticky top-0 z-50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-500 hover:text-white mr-2"><ChevronLeft size={20} /></Link>
          <div className="bg-red-500/10 p-2 rounded-lg"><Lock className="text-red-500 h-6 w-6" /></div>
          <h1 className="text-xl font-bold tracking-tight">Medichain <span className="text-red-500 text-sm font-black uppercase ml-1 tracking-widest">ADMIN</span></h1>
        </div>
        <div className="px-4 py-2 bg-slate-900 rounded-full border border-slate-800 text-xs font-mono text-slate-400">
          {address}
        </div>
      </nav>

      <div className="max-w-7xl mx-auto pt-12 px-8">
        
        {/* --- STATS ROW --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl flex items-center gap-4">
                <div className="p-4 bg-emerald-500/10 rounded-2xl"><UserCheck className="text-emerald-500 h-8 w-8" /></div>
                <div>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Verified Doctors</p>
                    <h3 className="text-3xl font-black text-white">
                        {(allDoctors as any[])?.filter((d: any) => d.isVerified).length || 0}
                    </h3>
                </div>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl flex items-center gap-4">
                <div className="p-4 bg-blue-500/10 rounded-2xl"><Users className="text-blue-500 h-8 w-8" /></div>
                <div>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Patients</p>
                    <h3 className="text-3xl font-black text-white">{(allPatients as any[])?.length || 0}</h3>
                </div>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl flex items-center gap-4">
                <div className="p-4 bg-purple-500/10 rounded-2xl"><Activity className="text-purple-500 h-8 w-8" /></div>
                <div>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">System Status</p>
                    <h3 className="text-xl font-black text-emerald-400 flex items-center gap-2"><div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></div> ONLINE</h3>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* --- LEFT COL: ADD DOCTOR --- */}
            <div className="lg:col-span-1 space-y-8">
                <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><PlusCircle className="text-emerald-500" /> Add New Doctor</h3>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase text-slate-500 ml-1">Wallet Address</label>
                            <input 
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-slate-200 text-sm font-mono focus:border-emerald-500/50 transition-all" 
                                placeholder="0x..." 
                                value={newDocAddr} 
                                onChange={(e) => setNewDocAddr(e.target.value)} 
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold uppercase text-slate-500 ml-1">Doctor Name</label>
                            <input 
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-slate-200 text-sm focus:border-emerald-500/50 transition-all" 
                                placeholder="Dr. John Doe" 
                                value={newDocName} 
                                onChange={(e) => setNewDocName(e.target.value)} 
                            />
                        </div>
                        <button 
                            onClick={handleVerifyDoctor} 
                            disabled={isPending || isConfirming || !newDocAddr || !newDocName} 
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-xl transition-all flex justify-center items-center gap-2 shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isPending || isConfirming ? <Loader2 className="animate-spin" /> : <UserCheck size={20} />}
                            {isPending ? "Processing..." : "Verify & Add Doctor"}
                        </button>
                    </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem]">
                     <h3 className="text-lg font-bold text-white mb-4">Quick Actions</h3>
                     <p className="text-slate-500 text-sm leading-relaxed">
                        Verifying a doctor grants them the ability to receive permissions from patients and upload records. Revoking them removes all write access immediately.
                     </p>
                </div>
            </div>

            {/* --- RIGHT COL: LISTS --- */}
            <div className="lg:col-span-2 space-y-8">
                
                {/* DOCTORS LIST */}
                <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem]">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><UserCheck className="text-emerald-500" /> Medical Staff Registry</h3>
                    
                    <div className="overflow-hidden rounded-2xl border border-slate-800/50">
                        <table className="w-full text-left text-sm text-slate-400">
                            <thead className="bg-slate-950 text-slate-200 uppercase text-[10px] font-bold tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Address</th>
                                    <th className="px-6 py-4 text-center">Status</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/50 bg-slate-900/20">
                                {(allDoctors as any[])?.length > 0 ? (allDoctors as any[]).map((doc, idx) => (
                                    <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                                        <td className="px-6 py-4 font-bold text-white">{doc.name}</td>
                                        <td className="px-6 py-4 font-mono text-xs">{doc.id.slice(0, 6)}...{doc.id.slice(-4)}</td>
                                        <td className="px-6 py-4 text-center">
                                            {doc.isVerified ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">VERIFIED</span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-500 border border-red-500/20">REVOKED</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {doc.isVerified && (
                                                <button 
                                                    onClick={() => handleRevokeDoctor(doc.id)} 
                                                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-2 rounded-lg transition-all"
                                                    title="Revoke Access"
                                                >
                                                    <UserX size={16} />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500 italic">No doctors registered yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* PATIENTS LIST (READ ONLY) */}
                <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem]">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Users className="text-blue-500" /> Registered Patients</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(allPatients as any[])?.length > 0 ? (allPatients as any[]).map((p, idx) => (
                            <div key={idx} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center gap-4">
                                <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold">{p.name[0]}</div>
                                <div>
                                    <p className="font-bold text-slate-200 text-sm">{p.name}</p>
                                    <p className="text-[10px] font-mono text-slate-500">{p.id.slice(0, 10)}...</p>
                                </div>
                            </div>
                        )) : (
                            <p className="text-slate-500 italic col-span-2 text-center py-4">No patients registered.</p>
                        )}
                    </div>
                </div>

            </div>
        </div>
      </div>
    </main>
  )
}