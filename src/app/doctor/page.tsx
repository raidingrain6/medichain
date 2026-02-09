'use client'

import { useState, useEffect } from 'react'
import { useAccount, useConnect, useWriteContract, useWaitForTransactionReceipt, useChainId, useReadContract } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/utils/constants'
import { uploadToIPFS } from '@/utils/ipfs'
import { Activity, FilePlus, Loader2, ShieldCheck, XCircle, ChevronLeft, Camera, X, Eye, EyeOff, Stethoscope, User, History, FileText, ExternalLink, Clipboard } from 'lucide-react'
import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'
import { Scanner } from '@yudiel/react-qr-scanner'

// --- 📸 DOCTOR PHOTO CONFIG ---
const DOCTOR_PHOTOS: { [key: string]: string } = {
 "0x70997970c51812dc3a010c7d01b50e0d17dc79c8": "/doctor-pic.png", // Account #1 (Default Hardhat)
  "0x8626f6940e2eb28930efb4cef49b2d1f2c9c1199": "/doc2.png", // Account #2
  "0xdd2fd4581271e230360230f9337d5c0430bf44c0": "/doc3.png", // Account #3
};

const getDocImage = (address: string | undefined) => {
  if (!address) return "/doctor-pic.png";
  return DOCTOR_PHOTOS[address.toLowerCase()] || "/doctor-pic.png";
};

export default function DoctorPortal() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const [mounted, setMounted] = useState(false)
  
  const [patientAddr, setPatientAddr] = useState('')
  const [fileName, setFileName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [showScanner, setShowScanner] = useState(false)
  const [showMyQR, setShowMyQR] = useState(false)

  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash })

  // 1. Get Doctor Status
  const { data: myStatus } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'doctors',
    args: [address],
    account: address, // <--- FIX: Read as ME, not Admin
  })

  // 2. Check Permission
  const { data: hasAccess, refetch: refetchPermissions } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'patientPermissions',
    args: [patientAddr && patientAddr.startsWith('0x') ? patientAddr : '0x0000000000000000000000000000000000000000', address],
    account: address, // <--- FIX: Read as ME, not Admin
    query: {
        enabled: !!patientAddr && patientAddr.length === 42 
    }
  })

  // 3. Fetch Patient Profile
  const { data: patientProfile, refetch: refetchProfile } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getPatientProfile',
    args: [patientAddr],
    account: address, // <--- FIX: Read as ME, not Admin
    query: {
        enabled: !!hasAccess
    }
  })

  // 4. Fetch Patient Records History
  const { data: patientRecords, refetch: refetchRecords } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getRecords',
    args: [patientAddr],
    account: address, // <--- FIX: Read as ME, not Admin
    query: {
        enabled: !!hasAccess
    }
  })

  useEffect(() => { 
    setMounted(true)
    if(isConnected && patientAddr.length === 42) {
        refetchPermissions()
    }
    if(hasAccess) {
        refetchProfile()
        refetchRecords()
    }
  }, [patientAddr, hasAccess, isConfirmed, refetchPermissions, refetchProfile, refetchRecords, isConnected])

  const handleFullUpload = async () => {
    if (!patientAddr || !fileName || !file) return alert("All fields and a file are required.")
    
    try {
      setIsUploading(true);
      const cid = await uploadToIPFS(file);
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

  const viewFile = (cid: string) => {
    window.open(`https://gateway.pinata.cloud/ipfs/${cid}`, '_blank');
  };

  if (!mounted) return null

  const isVerified = (myStatus as any)?.[2] === true 
  const canUpload = isVerified && hasAccess === true
  const doctorAvatarUrl = getDocImage(address);
  const patientProfileExists = (patientProfile as any)?.[5] === true;

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 font-sans pb-20">
      <nav className="flex justify-between items-center px-10 py-6 border-b border-slate-800/60 bg-[#020617]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-500 hover:text-white mr-2">
            <ChevronLeft size={20} />
          </Link>
          <div className="bg-emerald-600 p-2 rounded-lg shadow-lg shadow-emerald-500/20">
            <Activity className="text-white h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Medichain <span className="text-emerald-500 text-sm font-medium uppercase ml-1 tracking-widest">Doctor</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className={`px-3 py-1 rounded-full text-[10px] font-black border transition-all ${isConnected ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
            {isConnected ? `STAFF: ${address?.slice(0, 6)}...` : 'ACCOUNT: DISCONNECTED'}
          </div>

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
                <div className="flex justify-between items-end mb-3">
                  <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 ml-1">Patient Wallet Address</label>
                  <button 
                    onClick={() => setShowScanner(!showScanner)}
                    className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-500 hover:text-emerald-400 transition-colors"
                  >
                    {showScanner ? <X size={14} /> : <Camera size={14} />}
                    {showScanner ? "Close Scanner" : "Scan Patient QR"}
                  </button>
                </div>
                
                {showScanner && (
                  <div className="mb-6 rounded-3xl overflow-hidden border-2 border-emerald-500/20 aspect-square max-w-[300px] mx-auto">
                    <Scanner onScan={(result) => { if (result[0]?.rawValue) { setPatientAddr(result[0].rawValue); setShowScanner(false); } }} />
                  </div>
                )}

                <input 
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-emerald-600/40 outline-none text-slate-200 font-mono text-sm"
                  placeholder="0x..."
                  value={patientAddr}
                  onChange={(e) => setPatientAddr(e.target.value)}
                />
                
                {patientAddr.length === 42 && (
                    <div className={`mt-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest ${hasAccess ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {hasAccess ? (
                            <><ShieldCheck size={14}/> Patient has Granted Access</>
                        ) : (
                            <><XCircle size={14}/> No Active Authorization</>
                        )}
                    </div>
                )}
              </div>

              {hasAccess && patientProfileExists && (
                <div className="bg-emerald-900/10 border border-emerald-500/20 p-5 rounded-2xl animate-in fade-in slide-in-from-top-2">
                    <h4 className="text-emerald-400 font-bold text-sm mb-3 flex items-center gap-2">
                        <User size={16} /> Patient Profile
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm text-slate-300">
                        <div><span className="text-slate-500 text-[10px] uppercase block">Name</span> {(patientProfile as any)[1]}</div>
                        <div><span className="text-slate-500 text-[10px] uppercase block">Age/Gender</span> {Number((patientProfile as any)[2])} / {(patientProfile as any)[3]}</div>
                        <div className="col-span-2 bg-slate-950/50 p-3 rounded-xl border border-slate-800/50">
                            <span className="text-slate-500 text-[10px] uppercase block mb-1">Medical History</span> 
                            {(patientProfile as any)[4] || "No history recorded."}
                        </div>
                    </div>
                </div>
              )}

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
                      <FilePlus className="w-8 h-8 mb-3 text-slate-500" />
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

          {hasAccess && (
            <div className="mt-8 animate-in slide-in-from-bottom-6 duration-700">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-emerald-500/10 p-2 rounded-xl">
                  <History className="text-emerald-500 h-6 w-6" />
                </div>
                <h3 className="text-2xl font-bold text-white">Patient <span className="text-emerald-500">History</span></h3>
              </div>

              <div className="space-y-4">
                {patientRecords && (patientRecords as any[]).length > 0 ? (
                  (patientRecords as any[]).map((record, index) => (
                    <div key={index} className="bg-slate-900/40 border border-slate-800 p-6 rounded-[2rem] hover:border-emerald-500/30 transition-all flex justify-between items-center group">
                      <div className="flex items-center gap-4">
                        <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-emerald-500">
                          <FileText size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-200">{record.filename}</h4>
                          <p className="text-xs text-slate-500 font-mono mt-1">
                            {new Date(Number(record.timestamp) * 1000).toLocaleDateString()} • {record.cid.slice(0,8)}...
                          </p>
                        </div>
                      </div>
                      <button 
                        onClick={() => viewFile(record.cid)}
                        className="bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-emerald-500/50 p-3 rounded-xl transition-all"
                      >
                        <ExternalLink size={16} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-[2rem]">
                    <p className="text-slate-500 text-sm">No previous records found.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-[2.5rem] flex flex-col items-center text-center shadow-2xl transition-all">
            <div className="relative group mb-6">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              <div className="relative bg-slate-900 p-3 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden">
                {showMyQR ? (
                  <div className="bg-white p-2 rounded-lg animate-in zoom-in duration-300">
                    <QRCodeSVG value={address || "no-address"} size={160} />
                  </div>
                ) : (
                  <div className="w-[160px] h-[160px] flex items-center justify-center bg-slate-950 rounded-xl relative overflow-hidden">
                    <img 
                      src={doctorAvatarUrl} 
                      alt="Doctor Identity" 
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-all duration-500"
                    />
                    <div className="absolute top-2 left-2 bg-emerald-500/20 p-1.5 rounded-lg border border-emerald-500/30">
                      <Stethoscope className="text-emerald-400 h-4 w-4" />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button 
              onClick={() => setShowMyQR(!showMyQR)}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-500 hover:text-emerald-400 transition-colors mb-3"
            >
              {showMyQR ? <EyeOff size={14} /> : <Eye size={14} />}
              {showMyQR ? "Hide Staff ID" : "Reveal Staff ID"}
            </button>
            
            <h4 className="font-bold text-sm text-slate-200 uppercase tracking-tighter">My Staff Identity</h4>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed px-4">
              Authorized medical personnel only. Reveal your QR to verify access with patients.
            </p>
          </div>

          <div className="bg-emerald-600/5 border border-emerald-500/10 p-8 rounded-[2.5rem]">
            <Clipboard className="text-emerald-500 mb-6 h-8 w-8" />
            <h3 className="text-xl font-bold mb-4">Storage Protocol</h3>
            <p className="text-slate-400 text-sm leading-relaxed font-medium">
              Files are encrypted and stored on <span className="text-emerald-400 font-bold font-black">IPFS</span>. Only the cryptographic hash (CID) is stored on the Ethereum blockchain.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}