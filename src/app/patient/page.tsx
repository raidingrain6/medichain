'use client'

import { useState, useEffect, useRef } from 'react'
import { useAccount, useConnect, useDisconnect, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/utils/constants'
import { ShieldCheck, Lock, Activity, Wallet, User, Save, FileText, CheckCircle2, ChevronLeft, LogOut, ExternalLink, ShieldX, Eye, EyeOff, Camera } from 'lucide-react'
import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'

export default function PatientPortal() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()
  const [mounted, setMounted] = useState(false)
  
  // Grant/Revoke Access State
  const [doctorAddr, setDoctorAddr] = useState('')
  
  // Profile State
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('Male')
  const [medicalHistory, setMedicalHistory] = useState('')
  const [showMyQR, setShowMyQR] = useState(false)

  // Image Upload State
  const [avatarPreview, setAvatarPreview] = useState("/patient-pic.png")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash })

  // 1. Fetch Records
  const { data: records, refetch: refetchRecords, error: readError } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getRecords',
    args: [address],
    account: address, // <--- FIX: Read as ME, not Admin
  })

  // 2. Fetch My Profile
  const { data: myProfile, refetch: refetchProfile } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'profiles',
    args: [address],
    account: address, // <--- FIX: Read as ME, not Admin
  })

  // 3. Check Permissions
  const { data: isGranted, refetch: refetchPermissions } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'patientPermissions',
    args: [address, doctorAddr && doctorAddr.startsWith('0x') ? doctorAddr : '0x0000000000000000000000000000000000000000'],
    account: address, // <--- FIX: Read as ME, not Admin
  })

  // Debugging (Included as requested, but you can see the error vanish now)
  console.log("---------------- DEBUGGING ----------------");
  console.log("My Wallet Address:", address);
  console.log("Records Found:", records);
  console.log("Any Errors?:", readError);
  console.log("-------------------------------------------");

  useEffect(() => { 
    setMounted(true)
    if(isConnected) {
        refetchRecords()
        refetchProfile()
    }
  }, [isConnected, isConfirmed, refetchRecords, refetchProfile])

  // Profile Create/Update
  const handleCreateProfile = async () => {
    if (!name || !age || !gender) return alert("Please fill in your basic details.")
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'setProfile',
      args: [name, BigInt(age), gender, medicalHistory],
    })
  }

  // Grant Access Function
  const handleGrantAccess = () => {
    if (!doctorAddr) return alert("Enter Doctor Address")
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'grantAccess',
      args: [doctorAddr],
    })
  }

  // Revoke Access Function
  const handleRevokeAccess = () => {
    if (!doctorAddr) return alert("Enter Doctor Address")
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'revokeAccess',
      args: [doctorAddr],
    })
  }

  // Handle Image Upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setAvatarPreview(imageUrl);
    }
  };

  const viewFile = (cid: string) => {
    window.open(`https://gateway.pinata.cloud/ipfs/${cid}`, '_blank');
  };

  if (!mounted) return null

  const hasProfile = (myProfile as any)?.[5] === true 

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
          <h1 className="text-xl font-bold tracking-tight">Medichain <span className="text-emerald-500 text-sm font-medium uppercase ml-1 tracking-widest">Patient</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          {isConnected ? (
            <div className="flex items-center gap-4">
                <div className="bg-slate-900/80 border border-slate-700/50 px-4 py-2 rounded-2xl text-xs font-mono text-slate-400">
                  {address?.slice(0, 6)}...{address?.slice(-4)}
                </div>
                <button onClick={() => disconnect()} className="p-2 hover:bg-red-500/10 rounded-lg text-slate-500 hover:text-red-400 transition-colors">
                    <LogOut size={18} />
                </button>
            </div>
          ) : (
            <button onClick={() => connect({ connector: injected() })} className="bg-emerald-600 hover:bg-emerald-500 px-5 py-2 rounded-xl text-sm font-bold transition-all">
              Connect Wallet
            </button>
          )}
        </div>
      </nav>

      <div className="max-w-6xl mx-auto pt-16 px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* LEFT COLUMN: Identity & Profile */}
        <div className="lg:col-span-5 space-y-8">
            <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-[2.5rem] flex flex-col items-center text-center shadow-2xl relative overflow-hidden transition-all">
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-emerald-500/10 to-transparent"></div>
                
                <div className="relative group mb-4">
                    <div className="relative h-32 w-32 rounded-full p-1 bg-gradient-to-b from-emerald-400 to-teal-600 shadow-xl shadow-emerald-900/20">
                        <div className="h-full w-full rounded-full bg-slate-950 overflow-hidden relative">
                            {/* PATIENT IMAGE (User Uploaded or Default) */}
                            <img 
                                src={avatarPreview}
                                onError={(e) => { e.currentTarget.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${address}` }}
                                alt="Patient" 
                                className="w-full h-full object-cover" 
                            />
                            
                            {/* Upload Overlay */}
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                                <Camera className="text-white h-8 w-8" />
                            </div>
                        </div>
                    </div>
                    {/* Hidden File Input */}
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageChange} 
                        className="hidden" 
                        accept="image/*"
                    />

                    {showMyQR && (
                        <div className="absolute inset-0 bg-white rounded-full flex items-center justify-center animate-in zoom-in duration-300 pointer-events-none">
                             <QRCodeSVG value={address || ""} size={90} />
                        </div>
                    )}
                </div>

                <div className="flex gap-4">
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[10px] font-bold text-slate-500 hover:text-white transition-colors"
                    >
                        CHANGE PHOTO
                    </button>
                    <button 
                        onClick={() => setShowMyQR(!showMyQR)}
                        className="text-[10px] font-bold text-emerald-500 hover:text-emerald-400 transition-colors"
                    >
                        {showMyQR ? "HIDE QR" : "SHOW QR"}
                    </button>
                </div>
                
                {hasProfile ? (
                    <div className="w-full animate-in slide-in-from-bottom-4 duration-700 mt-6">
                        <h2 className="text-3xl font-black text-white mb-1 tracking-tight">{(myProfile as any)[1]}</h2>
                        <p className="text-slate-500 text-sm mb-6 font-medium">Age: {Number((myProfile as any)[2])} • {(myProfile as any)[3]}</p>
                        
                        <div className="w-full bg-slate-950/80 rounded-2xl p-5 text-left border border-slate-800">
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-2 flex items-center gap-2">
                                <Activity size={12} /> Medical History
                            </p>
                            <p className="text-slate-300 text-sm leading-relaxed">{(myProfile as any)[4] || "No history recorded."}</p>
                        </div>
                    </div>
                ) : (
                    <div className="text-slate-500 text-sm mt-6">
                        <p>No Medical ID found.</p>
                        <p className="text-xs mt-1 text-emerald-500 font-bold">Create your profile below.</p>
                    </div>
                )}
            </div>

            {/* Profile Creation Form */}
            <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem]">
                <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center gap-2">
                    <User className="text-emerald-500 h-5 w-5" /> {hasProfile ? "Update Profile" : "Create Profile"}
                </h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-2 ml-1">Full Name</label>
                        <input className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-slate-200 text-sm focus:border-emerald-500/50 transition-colors"
                            value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. John Doe"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-2 ml-1">Age</label>
                            <input type="number" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-slate-200 text-sm focus:border-emerald-500/50 transition-colors"
                                value={age} onChange={(e) => setAge(e.target.value)} placeholder="25"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] uppercase font-bold text-slate-500 mb-2 ml-1">Gender</label>
                            <select className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-slate-200 text-sm focus:border-emerald-500/50 transition-colors"
                                value={gender} onChange={(e) => setGender(e.target.value)}>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-[10px] uppercase font-bold text-slate-500 mb-2 ml-1">Medical History</label>
                        <textarea className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-slate-200 text-sm focus:border-emerald-500/50 transition-colors min-h-[80px]"
                            value={medicalHistory} onChange={(e) => setMedicalHistory(e.target.value)} placeholder="Allergies, chronic conditions..."
                        />
                    </div>
                    <button onClick={handleCreateProfile} disabled={isPending || isConfirming} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all flex justify-center items-center gap-2 shadow-lg shadow-emerald-900/20 active:scale-95">
                        {isPending ? <Activity className="animate-spin h-5 w-5" /> : <Save className="h-5 w-5" />}
                        {hasProfile ? "Update Profile" : "Create Profile"}
                    </button>
                </div>
            </div>
        </div>

        {/* RIGHT COLUMN: Permissions & Records */}
        <div className="lg:col-span-7 space-y-8">
            
            {/* Access Control Panel - RESTORED TWO BUTTONS */}
            <div className="bg-slate-900/40 border border-slate-800 p-10 rounded-[2.5rem] backdrop-blur-md shadow-2xl">
                <div className="group">
                    <div className="flex justify-between items-end mb-3">
                        <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 ml-1">Authorize Doctor Access</label>
                        {isGranted && (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded">
                                <CheckCircle2 size={12} /> ACTIVE
                            </span>
                        )}
                    </div>
                    <input 
                        className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-emerald-600/40 outline-none text-slate-200 font-mono text-sm mb-4"
                        placeholder="Paste Doctor Wallet Address (0x...)"
                        value={doctorAddr}
                        onChange={(e) => setDoctorAddr(e.target.value)}
                    />
                    
                    <div className="flex gap-4">
                        <button 
                            onClick={handleGrantAccess}
                            disabled={isPending || isConfirming || !doctorAddr}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                        >
                            <ShieldCheck size={20} /> AUTHORIZE
                        </button>

                        <button 
                            onClick={handleRevokeAccess}
                            disabled={isPending || isConfirming || !doctorAddr}
                            className="flex-1 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-500 font-black py-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            <ShieldX size={20} /> REVOKE ACCESS
                        </button>
                    </div>
                </div>
            </div>

            {/* Records List */}
            <div>
                <h3 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
                    <FileText className="text-emerald-500" /> My Medical Records
                </h3>
                <div className="space-y-4">
                    {records && (records as any[]).length > 0 ? (
                        (records as any[]).map((record, index) => (
                            <div key={index} className="bg-slate-900/60 border border-slate-800 p-6 rounded-[2rem] hover:border-emerald-500/30 transition-all group backdrop-blur-sm flex justify-between items-center">
                                <div className="flex items-center gap-5">
                                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 group-hover:border-emerald-500/30 transition-colors">
                                        <FileText className="text-emerald-500 h-6 w-6" />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-bold text-slate-100">{record.filename}</h4>
                                        <div className="flex items-center gap-3 mt-1">
                                            <p className="text-xs text-slate-500 font-mono">
                                                {new Date(Number(record.timestamp) * 1000).toLocaleDateString()}
                                            </p>
                                            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
                                                Dr: {record.doctor.slice(0,6)}...
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => viewFile(record.cid)}
                                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold py-3 px-6 rounded-xl transition-all border border-slate-700 flex items-center gap-2"
                                >
                                    View <ExternalLink size={12} />
                                </button>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-16 border-2 border-dashed border-slate-800/50 rounded-[3rem] bg-slate-900/10">
                            <p className="text-slate-500 font-medium">No medical records found.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </main>
  )
}