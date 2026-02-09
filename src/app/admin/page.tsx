'use client'

import { useState, useEffect } from 'react'
import { useAccount, useConnect, useDisconnect, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/utils/constants'
import { ShieldCheck, UserPlus, Activity, Wallet, Info, AlertCircle, LogOut, ChevronLeft, Trash2, Ban, Stethoscope, Users, User } from 'lucide-react'
import Link from 'next/link'

// --- 📸 CONFIG: MAP ADDRESSES TO IMAGES HERE ---
const DOCTOR_PHOTOS: { [key: string]: string } = {
  // REPLACE THESE WITH YOUR REAL WALLET ADDRESSES (Lower case is safer)
 
// Doctor 1 (Account #1) -> Uses doc1.png
"0x70997970c51812dc3a010c7d01b50e0d17dc79c8": "/doctor-pic.png", // Account #1 (Default Hardhat)
  "0x8626f6940e2eb28930efb4cef49b2d1f2c9c1199": "/doc2.png", // Account #2
  "0xdd2fd4581271e230360230f9337d5c0430bf44c0": "/doc3.png", // Account #3
};

// Helper function to pick the image
const getDocImage = (address: string) => {
  const normalizedAddr = address ? address.toLowerCase() : "";
  // Return the mapped image, or a default generic one if not found
  return DOCTOR_PHOTOS[normalizedAddr] || "/doctor-pic.png";
};
// ------------------------------------------------

export default function AdminPortal() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()
  const [mounted, setMounted] = useState(false)
  
  const [docAddress, setDocAddress] = useState('')
  const [docName, setDocName] = useState('')

  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash })

  const { data: allDoctors, refetch: refetchDoctors } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getAllDoctors',
  })

  const { data: allPatients, refetch: refetchPatients } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getAllPatients',
  })

  useEffect(() => {
    setMounted(true)
    if(isConnected) {
        refetchDoctors()
        refetchPatients()
    }
  }, [isConnected, isConfirmed, refetchDoctors, refetchPatients])

  const handleVerify = async () => {
    if (!docAddress || !docName) return alert("Please enter both address and name.")
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'verifyDoctor',
      args: [docAddress, docName],
    })
  }

  const handleRevoke = (targetAddress: string) => {
    if (!confirm("Are you sure you want to revoke this doctor's license?")) return;
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'revokeDoctor', 
      args: [targetAddress],
    })
  }

  if (!mounted) return null

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 selection:bg-blue-500/30 font-sans pb-20">
      <nav className="flex justify-between items-center px-10 py-6 border-b border-slate-800/60 bg-[#020617]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-500 hover:text-white mr-2">
            <ChevronLeft size={20} />
          </Link>
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
            <Activity className="text-white h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Medichain <span className="text-blue-500 text-sm font-medium uppercase ml-1 tracking-widest">Admin</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          {isConnected ? (
            <div className="flex items-center gap-4">
              <div className="group flex items-center gap-3 bg-slate-900/80 border border-slate-700/50 px-4 py-2 rounded-2xl">
                <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                <span className="text-xs font-mono text-slate-400">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </span>
              </div>
              <button onClick={() => disconnect()} className="p-2 hover:bg-red-500/10 rounded-lg text-slate-500 hover:text-red-400 transition-colors" title="Disconnect">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button onClick={() => connect({ connector: injected() })} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-5 py-2.5 rounded-xl transition-all font-bold text-sm shadow-lg shadow-blue-900/40">
              <Wallet className="h-4 w-4" /> Connect Wallet
            </button>
          )}
        </div>
      </nav>

      {!isConnected ? (
        <div className="flex flex-col items-center justify-center pt-32 px-8 text-center">
            <div className="bg-slate-900/50 border border-slate-800 p-12 rounded-[3rem] max-w-lg shadow-2xl">
                <Wallet className="h-16 w-16 text-slate-700 mx-auto mb-6" />
                <h2 className="text-3xl font-bold mb-4">Authentication Required</h2>
                <button onClick={() => connect({ connector: injected() })} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl transition-all text-lg">
                    Connect Wallet
                </button>
            </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 pt-16 px-8">
          
          <div className="lg:col-span-5">
            <div className="bg-slate-900/40 border border-slate-800 p-10 rounded-[2.5rem] shadow-2xl backdrop-blur-md sticky top-28">
              <h3 className="text-2xl font-black mb-6 flex items-center gap-3">
                <ShieldCheck className="text-blue-500" /> Verify Staff
              </h3>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-3 ml-1">Doctor Wallet Address</label>
                  <input className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-5 outline-none text-slate-200 font-mono text-sm" placeholder="0x..." value={docAddress} onChange={(e) => setDocAddress(e.target.value)} />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-3 ml-1">Professional Name</label>
                  <input className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-5 outline-none text-slate-200" placeholder="e.g. Dr. Jane Smith" value={docName} onChange={(e) => setDocName(e.target.value)} />
                </div>

                <button onClick={handleVerify} disabled={isPending || isConfirming} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-6 rounded-2xl transition-all shadow-xl active:scale-[0.97] flex justify-center items-center gap-3">
                  {isPending || isConfirming ? "Processing..." : <><UserPlus className="h-5 w-5" /> Authorize Staff</>}
                </button>

                {isConfirmed && (
                  <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl text-emerald-400 text-sm font-bold">
                    <ShieldCheck className="h-5 w-5" /> Database Updated
                  </div>
                )}
                
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl text-red-400 text-xs">
                    {error.message.split('\n')[0]}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-[2.5rem]">
               <div className="flex items-center justify-between mb-6">
                 <h4 className="text-xl font-bold text-slate-200 flex items-center gap-3">
                    <Stethoscope className="text-emerald-500 h-5 w-5" /> Medical Staff Directory
                 </h4>
                 <span className="bg-slate-800 px-3 py-1 rounded-full text-xs font-mono text-slate-400">Total: {allDoctors ? (allDoctors as any[]).length : 0}</span>
               </div>

               <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                 {allDoctors && (allDoctors as any[]).map((doc, i) => (
                   <div key={i} className={`flex items-center justify-between p-4 rounded-2xl border ${doc.isVerified ? 'bg-slate-950/50 border-slate-800' : 'bg-red-500/5 border-red-500/20'} transition-all`}>
                      <div className="flex items-center gap-4">
                        {/* DYNAMIC IMAGE BASED ON ADDRESS */}
                        <div className="h-12 w-12 rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
                            <img 
                                src={getDocImage(doc.id)} 
                                alt="Doc"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <p className="font-bold text-sm text-slate-200">{doc.name}</p>
                                {doc.isVerified ? 
                                    <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 rounded-full font-bold">VERIFIED</span> 
                                    : 
                                    <span className="text-[10px] bg-red-500/10 text-red-500 px-2 rounded-full font-bold">REVOKED</span>
                                }
                            </div>
                            <p className="font-mono text-[10px] text-slate-500">{doc.id}</p>
                        </div>
                      </div>
                      
                      {doc.isVerified && (
                        <button 
                            onClick={() => handleRevoke(doc.id)}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-500 p-2.5 rounded-xl border border-red-500/20 transition-colors"
                            title="Revoke License"
                        >
                            <Trash2 size={16} />
                        </button>
                      )}
                   </div>
                 ))}
                 {(!allDoctors || (allDoctors as any[]).length === 0) && (
                    <p className="text-center text-slate-600 text-sm py-4">No doctors registered.</p>
                 )}
               </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-[2.5rem]">
               <div className="flex items-center justify-between mb-6">
                 <h4 className="text-xl font-bold text-slate-200 flex items-center gap-3">
                    <Users className="text-blue-500 h-5 w-5" /> Patient Registry
                 </h4>
                 <span className="bg-slate-800 px-3 py-1 rounded-full text-xs font-mono text-slate-400">Total: {allPatients ? (allPatients as any[]).length : 0}</span>
               </div>

               <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                 {allPatients && (allPatients as any[]).map((p, i) => (
                   <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-950/50 border border-slate-800 hover:border-blue-500/30 transition-all">
                      <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
                          <User size={18} />
                      </div>
                      <div>
                          <p className="font-bold text-sm text-slate-200">{p.name} <span className="text-slate-500 font-normal">({p.gender}, {Number(p.age)})</span></p>
                          <p className="font-mono text-[10px] text-slate-500">{p.id}</p>
                      </div>
                   </div>
                 ))}
                 {(!allPatients || (allPatients as any[]).length === 0) && (
                    <p className="text-center text-slate-600 text-sm py-4">No patients registered.</p>
                 )}
               </div>
            </div>

          </div>
        </div>
      )}
    </main>
  )
}