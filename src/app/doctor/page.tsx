'use client'

import { useState, useEffect } from 'react'
import { useAccount, useConnect, useWriteContract, useWaitForTransactionReceipt, useChainId, useReadContract } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/utils/constants'
import { uploadToIPFS } from '@/utils/ipfs'
import { Activity, Wallet, FilePlus, CheckCircle2, AlertTriangle, Clipboard, Upload, Loader2, ShieldCheck, XCircle } from 'lucide-react'

export default function DoctorPortal() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const chainId = useChainId()
  const [mounted, setMounted] = useState(false)
  
  const [patientAddr, setPatientAddr] = useState('')
  const [fileName, setFileName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash })

  // Status Checks (Keeping your logic)
  const { data: myStatus } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'doctors',
    args: [address],
  })

  const { data: hasAccess } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'patientPermissions',
    args: [patientAddr && patientAddr.startsWith('0x') ? patientAddr : '0x0000000000000000000000000000000000000000', address],
  })

  useEffect(() => { setMounted(true) }, [])

  const handleFullUpload = async () => {
    if (!patientAddr || !fileName || !file) return alert("All fields and a file are required.")
    
    try {
      setIsUploading(true);
      // 1. Upload file to IPFS via Pinata
      const cid = await uploadToIPFS(file);
      
      // 2. Send the CID to the Blockchain
      writeContract({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: CONTRACT_ABI,
        functionName: 'addRecord',
        args: [patientAddr, cid, fileName],
      });
    } catch (e) {
      alert("IPFS Upload Failed");
    } finally {
      setIsUploading(false);
    }
  }

  if (!mounted) return null

  const isVerified = (myStatus as any)?.[1] === true
  const canUpload = isVerified && hasAccess === true

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 font-sans pb-20">
      <nav className="flex justify-between items-center px-10 py-6 border-b border-slate-800/60 bg-[#020617]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 p-2 rounded-lg shadow-lg shadow-emerald-500/20">
            <Activity className="text-white h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Medichain <span className="text-emerald-500 text-sm font-medium uppercase ml-1 tracking-widest">Doctor</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className={`px-3 py-1 rounded-full text-[10px] font-black border ${isVerified ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
            {isVerified ? 'STATUS: VERIFIED' : 'STATUS: UNVERIFIED'}
          </div>
          {isConnected ? (
            <div className="bg-slate-900/80 border border-slate-700/50 px-4 py-2 rounded-2xl text-xs font-mono text-slate-400">
              {address?.slice(0, 6)}...{address?.slice(-4)}
            </div>
          ) : (
            <button onClick={() => connect({ connector: injected() })} className="bg-emerald-600 hover:bg-emerald-500 px-5 py-2 rounded-xl text-sm font-bold transition-all">
              Connect Wallet
            </button>
          )}
        </div>
      </nav>

      <div className="max-w-6xl mx-auto pt-16 px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
          <div className="mb-10">
            <h2 className="text-5xl font-black mb-3 tracking-tight text-white">Issue <span className="text-emerald-500 text-4xl">Record</span></h2>
            <p className="text-slate-500 text-lg leading-relaxed">Securely anchor patient diagnostics to the decentralized ledger.</p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 p-10 rounded-[2.5rem] backdrop-blur-md shadow-2xl">
            <div className="space-y-8">
              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-3 ml-1">Patient Wallet Address</label>
                <input 
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-emerald-600/40 outline-none text-slate-200 font-mono text-sm"
                  placeholder="0x..."
                  value={patientAddr}
                  onChange={(e) => setPatientAddr(e.target.value)}
                />
                {patientAddr.length > 20 && (
                  <div className={`mt-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest ${hasAccess ? 'text-emerald-400' : 'text-red-400'}`}>
                    {hasAccess ? <ShieldCheck size={14}/> : <XCircle size={14}/>}
                    {hasAccess ? "Patient has Granted Access" : "Permission Denied by Patient"}
                  </div>
                )}
              </div>

              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-3 ml-1">Record Title</label>
                <input 
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-emerald-600/40 outline-none text-slate-200 text-sm"
                  placeholder="e.g. Annual Blood Work"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                />
              </div>

              <div className="group">
                <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-3 ml-1">Upload Medical Document</label>
                <div className="mt-2 flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-800 border-dashed rounded-2xl cursor-pointer bg-slate-950/30 hover:bg-slate-950/50 transition-all">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-3 text-slate-500" />
                      <p className="text-sm text-slate-500"><span className="font-bold text-emerald-500">Click to upload</span> or drag and drop</p>
                      <p className="text-xs text-slate-600 mt-1">{file ? file.name : "PDF, PNG, JPG (Max 10MB)"}</p>
                    </div>
                    <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                  </label>
                </div>
              </div>

              <button 
                onClick={handleFullUpload}
                disabled={isPending || isConfirming || isUploading || !canUpload}
                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-black py-6 rounded-2xl transition-all shadow-lg active:scale-95 flex justify-center items-center gap-3"
              >
                {isUploading ? <Loader2 className="animate-spin" /> : <FilePlus className="h-5 w-5" />}
                {isUploading ? "Uploading to IPFS..." : isPending || isConfirming ? "Securing on Blockchain..." : "Commit Full Record"}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-emerald-600/5 border border-emerald-500/10 p-8 rounded-[2.5rem] sticky top-28">
            <Clipboard className="text-emerald-500 mb-6 h-8 w-8" />
            <h3 className="text-xl font-bold mb-4">Storage Protocol</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Files are encrypted and stored on <span className="text-emerald-400 font-bold">IPFS</span>. Only the cryptographic hash (CID) is stored on the Ethereum blockchain to minimize gas costs and ensure data integrity.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}