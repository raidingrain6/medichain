'use client'

import { useState, useEffect } from 'react'
import { useAccount, useConnect, useDisconnect, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/utils/constants'
import { ShieldCheck, UserPlus, Activity, Wallet, Info, AlertCircle, LogOut } from 'lucide-react'

export default function Home() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()
  const [mounted, setMounted] = useState(false)
  
  const [docAddress, setDocAddress] = useState('')
  const [docName, setDocName] = useState('')

  // Transaction hooks
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash })

  // Fix Hydration issues
  useEffect(() => {
    setMounted(true)
  }, [])

  const handleVerify = async () => {
    if (!docAddress || !docName) {
      alert("Please enter both the wallet address and the doctor's name.")
      return
    }
    
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'verifyDoctor',
      args: [docAddress, docName],
    })
  }

  if (!mounted) return null

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 selection:bg-blue-500/30 font-sans">
      {/* Navigation Bar */}
      <nav className="flex justify-between items-center px-10 py-6 border-b border-slate-800/60 bg-[#020617]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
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
              <button 
                onClick={() => disconnect()}
                className="p-2 hover:bg-red-500/10 rounded-lg text-slate-500 hover:text-red-400 transition-colors"
                title="Disconnect"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => connect({ connector: injected() })}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-5 py-2.5 rounded-xl transition-all font-bold text-sm shadow-lg shadow-blue-900/40"
            >
              <Wallet className="h-4 w-4" />
              Connect Wallet
            </button>
          )}
        </div>
      </nav>

      {/* Main Content Area */}
      {!isConnected ? (
        <div className="flex flex-col items-center justify-center pt-32 px-8 text-center">
            <div className="bg-slate-900/50 border border-slate-800 p-12 rounded-[3rem] max-w-lg shadow-2xl">
                <Wallet className="h-16 w-16 text-slate-700 mx-auto mb-6" />
                <h2 className="text-3xl font-bold mb-4">Authentication Required</h2>
                <p className="text-slate-400 mb-8">Please connect your administrative wallet to access the verification gateway.</p>
                <button 
                    onClick={() => connect({ connector: injected() })}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl transition-all text-lg"
                >
                    Connect Wallet
                </button>
            </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 pt-16 px-8 pb-20">
          
          <div className="lg:col-span-7">
            <header className="mb-10">
              <h2 className="text-5xl font-black mb-4 tracking-tight">Staff <span className="text-blue-600">Verification</span></h2>
              <p className="text-slate-400 text-lg leading-relaxed max-w-xl">
                Authorize medical professionals to create and manage patient records on the decentralized ledger.
              </p>
            </header>

            <div className="bg-slate-900/40 border border-slate-800 p-10 rounded-[2.5rem] shadow-2xl backdrop-blur-md relative overflow-hidden">
              <div className="space-y-8 relative z-10">
                <div className="group">
                  <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-3 ml-1">
                    Doctor Wallet Address
                  </label>
                  <input 
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-5 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-600 transition-all text-slate-200 placeholder:text-slate-800 font-mono text-sm"
                    placeholder="0x..."
                    value={docAddress}
                    onChange={(e) => setDocAddress(e.target.value)}
                  />
                </div>

                <div className="group">
                  <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-3 ml-1">
                    Professional Full Name
                  </label>
                  <input 
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-5 focus:outline-none focus:ring-2 focus:ring-blue-600/40 focus:border-blue-600 transition-all text-slate-200 placeholder:text-slate-800"
                    placeholder="e.g. Dr. Jane Smith"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                  />
                </div>

                <button 
                  onClick={handleVerify}
                  disabled={isPending || isConfirming}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-black py-6 rounded-2xl transition-all shadow-xl shadow-blue-900/20 active:scale-[0.97] flex justify-center items-center gap-3 text-lg group"
                >
                  {isPending || isConfirming ? (
                    <>
                      <div className="h-5 w-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Updating Blockchain...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-5 w-5 group-hover:scale-110 transition-transform" />
                      Authorize Staff Member
                    </>
                  )}
                </button>

                {isConfirmed && (
                  <div className="flex items-center gap-4 bg-emerald-500/5 border border-emerald-500/20 p-6 rounded-2xl animate-in fade-in zoom-in duration-300">
                    <div className="bg-emerald-500/20 p-2 rounded-full">
                      <ShieldCheck className="text-emerald-400 h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-emerald-400 font-bold">Successfully Verified</p>
                      <p className="text-emerald-500/60 text-xs">The doctor has been granted system-wide permissions.</p>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="flex items-start gap-4 bg-red-500/5 border border-red-500/20 p-6 rounded-2xl">
                    <AlertCircle className="text-red-400 h-6 w-6 shrink-0" />
                    <div>
                      <p className="text-red-400 font-bold">Transaction Failed</p>
                      <p className="text-red-500/70 text-xs break-all leading-relaxed">
                        {error.message.split('\n')[0]}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <div className="bg-blue-600/5 border border-blue-500/10 p-8 rounded-[2.5rem] relative overflow-hidden">
              <Info className="text-blue-400 mb-6 h-8 w-8" />
              <h4 className="text-xl font-bold text-slate-200 mb-4 tracking-tight">Security Protocol</h4>
              <p className="text-slate-400 text-sm leading-relaxed">
                Only the <span className="text-blue-400 font-bold">System Admin</span> (Account 0) can verify doctors.
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}