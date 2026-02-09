'use client'

import { useState, useEffect } from 'react'
import { useAccount, useConnect, useWriteContract, useWaitForTransactionReceipt, useReadContract, useChainId } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/utils/constants'
import { Activity, Wallet, Lock, CheckCircle2, FileText, User, Clock, AlertTriangle, ShieldAlert, Search, ExternalLink } from 'lucide-react'

export default function PatientPortal() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const chainId = useChainId()
  const [mounted, setMounted] = useState(false)
  const [doctorAddr, setDoctorAddr] = useState('')

  // 1. Grant Access Logic
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash })

  // 2. Fetch Records Logic
  const { data: records, refetch: refetchRecords } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getRecords',
    args: [address],
  })

  useEffect(() => { 
    setMounted(true) 
    if (isConnected) refetchRecords()
  }, [isConnected, address, isConfirmed])

  const handleGrantAccess = () => {
    if (!doctorAddr || !doctorAddr.startsWith('0x')) {
      alert("Please enter a valid wallet address.")
      return
    }
    
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'grantAccess',
      args: [doctorAddr],
    })
  }

  // New: Function to view the file on IPFS
  const viewFile = (cid: string) => {
    const gatewayUrl = `https://gateway.pinata.cloud/ipfs/${cid}`;
    window.open(gatewayUrl, '_blank');
  };

  if (!mounted) return null

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 font-sans pb-20">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-10 py-6 border-b border-slate-800/60 bg-[#020617]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
            <Activity className="text-white h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Medichain <span className="text-indigo-500 text-sm font-medium uppercase ml-1 tracking-widest">Patient</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className={`px-3 py-1 rounded-full text-[10px] font-black border ${chainId === 31337 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
            {chainId === 31337 ? 'NETWORK: HARDHAT' : 'WRONG NETWORK'}
          </div>

          {isConnected ? (
            <div className="bg-slate-900/80 border border-slate-700/50 px-4 py-2 rounded-2xl text-xs font-mono text-slate-400">
              {address?.slice(0, 6)}...{address?.slice(-4)}
            </div>
          ) : (
            <button onClick={() => connect({ connector: injected() })} className="bg-indigo-600 hover:bg-indigo-500 px-5 py-2 rounded-xl text-sm font-bold transition-all">
              Connect Wallet
            </button>
          )}
        </div>
      </nav>

      <div className="max-w-6xl mx-auto pt-16 px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        <div className="lg:col-span-5">
          <div className="bg-slate-900/40 border border-slate-800 p-10 rounded-[2.5rem] backdrop-blur-md sticky top-28 shadow-2xl">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-indigo-500/10 p-3 rounded-2xl">
                <Lock className="text-indigo-400 h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold">Privacy Control</h3>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-3 ml-1">Authorize Doctor (Account 1)</label>
                <input 
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-indigo-600/40 outline-none text-slate-200 font-mono text-sm placeholder:text-slate-800"
                  placeholder="0x..."
                  value={doctorAddr}
                  onChange={(e) => setDoctorAddr(e.target.value)}
                />
              </div>

              <button 
                onClick={handleGrantAccess}
                disabled={isPending || isConfirming || !isConnected}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-black py-6 rounded-2xl transition-all shadow-lg shadow-indigo-900/20 active:scale-95"
              >
                {isPending || isConfirming ? "Broadcasting Permission..." : "Authorize Professional"}
              </button>

              {isConfirmed && (
                <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl animate-in fade-in zoom-in">
                  <CheckCircle2 className="text-emerald-400 h-5 w-5" />
                  <p className="text-emerald-400 text-sm font-bold">Access Granted Successfully!</p>
                </div>
              )}

              {writeError && (
                <div className="bg-red-500/10 border border-red-500/20 p-5 rounded-2xl flex gap-3">
                  <AlertTriangle className="text-red-400 h-5 w-5 shrink-0" />
                  <p className="text-red-400 text-xs leading-relaxed">
                    {writeError.message.includes("doctor is not verified") 
                      ? "This doctor is not registered in our system yet." 
                      : "Permission Reverted: Ensure you haven't already authorized this address."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="mb-10">
            <h2 className="text-5xl font-black mb-3 tracking-tight text-white">My <span className="text-indigo-500">Records</span></h2>
            <p className="text-slate-500 text-lg leading-relaxed">Secure, immutable health data associated with your identity.</p>
          </div>

          <div className="space-y-6">
            {records && (records as any[]).length > 0 ? (
              (records as any[]).map((record, index) => (
                <div key={index} className="bg-slate-900/40 border border-slate-800/60 p-8 rounded-[2.5rem] hover:border-indigo-500/40 transition-all group backdrop-blur-sm">
                  <div className="flex justify-between items-start">
                    <div className="flex items-start gap-5">
                      <div className="bg-slate-950 p-5 rounded-3xl border border-slate-800 group-hover:bg-indigo-500/10 transition-colors">
                        <FileText className="text-indigo-400 h-7 w-7" />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-slate-100 mb-1">{record.filename}</h4>
                        <div className="flex items-center gap-3">
                           <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-black uppercase tracking-tighter">Verified Provider</span>
                           <p className="text-xs text-slate-500 font-mono">
                             ID: {record.doctor.slice(0,10)}...
                           </p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-slate-950/50 px-4 py-2 rounded-2xl border border-slate-800">
                      <p className="text-[9px] text-slate-500 uppercase font-black tracking-[0.2em] mb-1">Upload Date</p>
                      <p className="text-xs text-slate-300 font-bold">
                        {new Date(Number(record.timestamp) * 1000).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-slate-800/50 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black uppercase text-slate-600 tracking-widest mb-1">Content ID</span>
                      <span className="text-xs text-slate-500 font-mono italic">{record.cid}</span>
                    </div>
                    {/* Updated this button below */}
                    <button 
                      onClick={() => viewFile(record.cid)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold py-2 px-6 rounded-xl transition-all border border-slate-700 flex items-center gap-2"
                    >
                      <ExternalLink size={14} />
                      View Document
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-24 border-2 border-dashed border-slate-800/50 rounded-[3rem] bg-slate-900/10">
                <ShieldAlert className="mx-auto text-slate-800 mb-6 h-16 w-16" />
                <h3 className="text-slate-400 text-xl font-bold">No Records Found</h3>
                <p className="text-slate-600 text-sm mt-2 max-w-xs mx-auto">

                  Your medical history is currently empty. Authorize a provider to begin your on-chain journey.

                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </main>
  )
}