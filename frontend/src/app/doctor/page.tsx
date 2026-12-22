'use client'

import { useState, useEffect } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/utils/constants'
import { uploadToIPFS } from '@/utils/ipfs'
// Added ShieldAlert to imports for the lock screen icon
import { Activity, FilePlus, Loader2, ShieldCheck, XCircle, ChevronLeft, Camera, X, User, History, FileText, ExternalLink, Clipboard, Zap, Bug, QrCode, Database, ShieldAlert } from 'lucide-react'
import Link from 'next/link'
import { Scanner } from '@yudiel/react-qr-scanner'
import { QRCodeSVG } from 'qrcode.react'

// --- 📸 DOCTOR PHOTO CONFIG ---
const DOCTOR_PHOTOS: { [key: string]: string } = {
  "0x70997970c51812dc3a010c7d01b50e0d17dc79c8": "/doctor-pic.png",
  "0x8626f6940e2eb28930efb4cef49b2d1f2c9c1199": "/doc2.png",
  "0xdd2fd4581271e230360230f9337d5c0430bf44c0": "/doc3.png",
};

const getDocImage = (address: string | undefined) => {
  if (!address) return "/doctor-pic.png";
  return DOCTOR_PHOTOS[address.toLowerCase()] || "/doctor-pic.png";
};

export default function DoctorPortal() {
  const { address, isConnected } = useAccount()
  const [mounted, setMounted] = useState(false)
  const [patientAddr, setPatientAddr] = useState('')
  const [fileName, setFileName] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  
  // Toggles
  const [showScanner, setShowScanner] = useState(false)
  const [showMyQr, setShowMyQr] = useState(false)

  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash })

  // Validate address format
  const isAddressValid = patientAddr.length === 42 && patientAddr.startsWith('0x');

  // 1. Get Doctor Status
  const { data: myStatus } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'doctors',
    args: [address],
  })

  // 2. Permission Check
  const { data: hasAccess, refetch: refetchPerms } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'patientPermissions',
    args: [patientAddr, address],
    query: { enabled: isAddressValid }
  })

  // 3. Fetch Patient Profile
  const { data: patientProfile, refetch: refetchProfile, error: profileError } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getPatientProfile',
    args: [patientAddr],
    query: { enabled: isAddressValid }
  })

  // 4. Fetch Records
  const { data: patientRecords, refetch: refetchRecords } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getRecords',
    args: [patientAddr],
    query: { enabled: isAddressValid }
  })

  useEffect(() => {
    setMounted(true)
    if (isAddressValid && isConnected) {
      refetchPerms()
      refetchProfile()
      refetchRecords()
    }
  }, [patientAddr, isConnected, isConfirming, refetchPerms, refetchProfile, refetchRecords])

  const handleFullUpload = async () => {
    if (!patientAddr || !fileName || !file) return alert("All fields are required.")
    try {
      setIsUploading(true)
      const cid = await uploadToIPFS(file)
      writeContract({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: CONTRACT_ABI,
        functionName: 'addRecord',
        args: [patientAddr, cid, fileName],
      })
    } catch (e) {
      alert("Upload Failed")
    } finally {
      setIsUploading(false)
    }
  }

  const viewFile = (cid: string) => {
    window.open(`https://gateway.pinata.cloud/ipfs/${cid}`, '_blank');
  };

  if (!mounted) return null

  const isVerified = (myStatus as any)?.[2] === true

  // --- 🔒 ACCESS LOCK (THE NEW PART) ---
  if (isConnected && !isVerified) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center text-center p-6">
        <div className="bg-red-500/10 p-6 rounded-full mb-6 border border-red-500/20">
            <ShieldAlert className="h-16 w-16 text-red-500" />
        </div>
        <h1 className="text-3xl font-black text-white mb-3">ACCESS DENIED</h1>
        <p className="text-slate-400 max-w-md mb-8 leading-relaxed">
          Your wallet address <span className="font-mono text-xs bg-slate-800 px-2 py-1 rounded text-slate-300 mx-1">{address?.slice(0,6)}...{address?.slice(-4)}</span> is not registered as a verified medical practitioner.
        </p>
        <Link href="/" className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl font-bold transition-all border border-slate-700">Return Home</Link>
      </div>
    )
  }
  // -------------------------------------
  
  // --- 🛠️ DATA MAPPING ---
  const pData = patientProfile as any;
  const debugData = JSON.stringify(pData, (key, value) => typeof value === 'bigint' ? value.toString() : value, 2);
  const pName = pData?.name || pData?.[1] || "Unknown";
  const pAge = pData?.age ? pData.age.toString() : (pData?.[2] ? pData[2].toString() : "0");
  const pGender = pData?.gender || pData?.[3] || "N/A";
  const pHistory = pData?.medicalHistory || pData?.[4] || "None recorded.";
  const rawExists = pData && (pData[6] === true || (pData[1] && pData[1] !== ""));

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 pb-20 relative overflow-x-hidden">
      {isUploading && (
        <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-emerald-500/30 p-8 rounded-[2rem] flex flex-col items-center shadow-2xl mx-4 text-center">
            <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
            <h3 className="text-lg font-bold tracking-widest text-emerald-400">UPLOADING...</h3>
          </div>
        </div>
      )}

      {/* --- RESPONSIVE NAV --- */}
      <nav className="flex flex-col md:flex-row justify-between items-center px-6 py-4 border-b border-slate-800/60 bg-[#020617]/80 sticky top-0 z-50 gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 hover:bg-slate-800 rounded-xl"><ChevronLeft size={20} /></Link>
            <Activity className="text-emerald-500 h-6 w-6" />
            <h1 className="text-lg font-bold">Medichain <span className="text-emerald-500 text-xs uppercase ml-1">Doctor</span></h1>
          </div>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto justify-center">
          <div className={`px-3 py-1 rounded-full text-[10px] font-black border truncate ${isConnected ? 'text-emerald-400 border-emerald-500/20' : 'text-red-400 border-red-500/20'}`}>
            {isConnected ? `STAFF: ${address?.slice(0, 6)}...` : 'DISCONNECTED'}
          </div>
          <div className={`px-3 py-1 rounded-full text-[10px] font-black border ${isVerified ? 'text-emerald-400 border-emerald-500/20' : 'text-red-400 border-red-500/20'}`}>
            {isVerified ? 'VERIFIED' : 'UNVERIFIED'}
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto pt-8 px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7">
          <div className="mb-6 md:mb-10 text-center md:text-left">
            <h2 className="text-3xl md:text-5xl font-black mb-2 text-white">Issue <span className="text-emerald-500">Record</span></h2>
            <p className="text-slate-500 text-sm md:text-lg">Securely anchor patient diagnostics to the ledger.</p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 p-6 md:p-10 rounded-[2rem] shadow-2xl space-y-6 md:space-y-8">
            {/* INPUT SECTION */}
            <div>
              <div className="flex justify-between items-end mb-3">
                <label className="text-[10px] font-black uppercase text-slate-500">Patient Wallet Address</label>
                <button onClick={() => setShowScanner(!showScanner)} className="flex items-center gap-2 text-[10px] font-black uppercase text-emerald-500 border border-emerald-500/30 px-2 py-1 rounded-lg">
                  {showScanner ? <X size={14} /> : <Camera size={14} />} {showScanner ? "Close" : "Scan QR"}
                </button>
              </div>
              {showScanner && (
                <div className="mb-6 rounded-3xl overflow-hidden border-2 border-emerald-500/20 aspect-square max-w-full mx-auto">
                  <Scanner onScan={(result) => { if (result[0]?.rawValue) { setPatientAddr(result[0].rawValue); setShowScanner(false); } }} />
                </div>
              )}
              <input className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-4 py-4 md:px-6 md:py-5 outline-none text-slate-200 font-mono text-xs md:text-sm break-all" placeholder="0x..." value={patientAddr} onChange={(e) => setPatientAddr(e.target.value)} />
            </div>

            {/* --- 🔒 ON-CHAIN VERIFICATION LOG --- */}
            {patientAddr.length === 42 && (
              <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl">
                <h4 className="text-blue-400 font-bold text-xs mb-2 flex items-center gap-2"><Database size={14}/> CHAIN DATA LOG</h4>
                {profileError ? (
                   <p className="text-red-400 text-xs font-mono break-words">Error: {profileError.message.slice(0, 100)}...</p>
                ) : (
                   <pre className="text-[10px] text-slate-300 font-mono overflow-auto max-h-32 bg-slate-950 p-2 rounded-lg scrollbar-thin scrollbar-thumb-blue-500/20">
                     {pData ? debugData : "Syncing..."}
                   </pre>
                )}
              </div>
            )}

            {/* --- 🏥 PATIENT PROFILE CARD --- */}
            {rawExists && hasAccess && (
              <div className="bg-emerald-900/10 border border-emerald-500/20 p-5 rounded-3xl animate-in slide-in-from-top-4">
                <h4 className="text-emerald-400 font-bold text-sm mb-4 flex items-center gap-2"><User size={16} /> Profile Found</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300">
                  <div><span className="text-slate-500 text-[10px] uppercase block mb-1">Name</span> {pName}</div>
                  <div><span className="text-slate-500 text-[10px] uppercase block mb-1">Age / Gender</span> {pAge} / {pGender}</div>
                  <div className="md:col-span-2 bg-slate-950/50 p-4 rounded-xl border border-slate-800/50 mt-2">
                    <span className="text-slate-500 text-[10px] uppercase block mb-1">Medical History</span> {pHistory}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <input className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-4 py-4 text-slate-200 text-sm" placeholder="Record Title" value={fileName} onChange={(e) => setFileName(e.target.value)} />
              <div className="flex items-center justify-center w-full h-24 md:h-32 border-2 border-slate-800 border-dashed rounded-2xl cursor-pointer bg-slate-950/30 hover:bg-slate-950/50 relative">
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                <div className="text-center">
                  <FilePlus className="w-6 h-6 md:w-8 md:h-8 mx-auto text-slate-500 mb-2" />
                  <p className="text-xs text-slate-500">{file ? file.name : "Select File (PDF, PNG)"}</p>
                </div>
              </div>
            </div>

            <button onClick={handleFullUpload} disabled={isPending || isUploading || !hasAccess} className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-black py-5 md:py-6 rounded-2xl shadow-lg active:scale-95 flex justify-center items-center gap-3 transition-all">
              {isUploading || isPending ? <Loader2 className="animate-spin" /> : <Zap className="h-5 w-5" />}
              {isUploading ? "Uploading..." : isPending ? "Confirming..." : "Commit Record"}
            </button>
          </div>

          {/* --- 🏥 HISTORY LIST --- */}
          {hasAccess && (
            <div className="mt-8 md:mt-12 animate-in slide-in-from-bottom-6 pb-20">
              <h3 className="text-xl md:text-2xl font-bold text-white mb-6 flex items-center gap-3"><History className="text-emerald-500 h-6 w-6" /> Patient History</h3>
              <div className="space-y-4">
                {Array.isArray(patientRecords) && patientRecords.length > 0 ? (
                  patientRecords.map((record: any, index: number) => {
                    const ts = record.timestamp ? Number(record.timestamp) : 0;
                    return (
                      <div key={index} className="bg-slate-900/40 border border-slate-800 p-4 md:p-6 rounded-[2rem] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group">
                        <div className="flex items-center gap-4 text-slate-200 w-full overflow-hidden">
                          <div className="min-w-[24px]"><FileText className="text-emerald-500" /></div>
                          <div className="truncate">
                            <h4 className="font-bold truncate">{record.filename}</h4>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">
                              {new Date(ts * 1000).toLocaleDateString()} • {record.cid ? record.cid.slice(0, 8) : "No CID"}...
                            </p>
                          </div>
                        </div>
                        <button onClick={() => viewFile(record.cid)} className="w-full md:w-auto bg-slate-950 border border-slate-800 text-slate-400 hover:text-white p-3 rounded-xl transition-all flex justify-center">
                          <ExternalLink size={16} /> <span className="md:hidden ml-2 text-xs font-bold">OPEN FILE</span>
                        </button>
                      </div>
                    )
                  })
                ) : (
                  <div className="text-center py-10 border border-dashed border-slate-800 rounded-3xl text-slate-600">No records found.</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN - STAFF IDENTITY & QR */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 p-8 md:p-10 rounded-[2.5rem] flex flex-col items-center text-center shadow-2xl">
            {/* TOGGLE: PHOTO OR QR */}
            <div className="w-32 h-32 md:w-40 md:h-40 bg-white rounded-3xl border-2 border-emerald-500/20 mb-6 overflow-hidden flex items-center justify-center p-2 relative">
                {showMyQr ? (
                    <QRCodeSVG value={address || ""} size={140} className="animate-in fade-in" />
                ) : (
                    <img src={getDocImage(address)} alt="Doctor" className="w-full h-full object-cover rounded-2xl" />
                )}
            </div>
            
            <h4 className="font-black text-lg uppercase tracking-widest text-white">Staff Member</h4>
            <p className="text-[10px] text-slate-500 mt-2 font-mono break-all px-4 mb-4">{address}</p>
            
            {/* BUTTON TO TOGGLE QR */}
            <button 
                onClick={() => setShowMyQr(!showMyQr)}
                className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all active:scale-95"
            >
                {showMyQr ? <X size={16}/> : <QrCode size={16}/>}
                {showMyQr ? "Show Photo" : "Show Access QR"}
            </button>
            <p className="text-[10px] text-slate-600 mt-3 px-6">Patient can scan this code to Authorize you.</p>
          </div>

          <div className="bg-emerald-600/5 border border-emerald-500/10 p-8 rounded-[2.5rem]">
            <Clipboard className="text-emerald-500 mb-6 h-8 w-8" />
            <h3 className="text-xl font-bold mb-4 text-white">Storage Protocol</h3>
            <p className="text-slate-400 text-sm leading-relaxed font-medium">Diagnostic data is stored on <span className="text-emerald-400 font-bold font-black">IPFS</span>. Only the hash is recorded on the blockchain.</p>
          </div>
        </div>
      </div>
    </main>
  );
}