'use client'

import { useState, useEffect, useRef } from 'react'
import { useAccount, useConnect, useDisconnect, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi'
import { injected } from 'wagmi/connectors'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '@/utils/constants'
import { ShieldCheck, Activity, User, Save, FileText, CheckCircle2, ChevronLeft, LogOut, ExternalLink, ShieldX, Camera, UserMinus, Users, X } from 'lucide-react'
import Link from 'next/link'
import { QRCodeSVG } from 'qrcode.react'
import EthCrypto from 'eth-crypto'
// 1. Import Scanner
import { Scanner } from '@yudiel/react-qr-scanner'

export default function PatientPortal() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()
  const [mounted, setMounted] = useState(false)
  
  const [doctorAddr, setDoctorAddr] = useState('')
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('Male')
  const [medicalHistory, setMedicalHistory] = useState('')
  const [showMyQR, setShowMyQR] = useState(false)
  
  // 2. Add Scanner State
  const [showScanner, setShowScanner] = useState(false)
  
  const [avatarPreview, setAvatarPreview] = useState("/patient-pic.png")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({ hash })

  const { data: records, refetch: refetchRecords } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getRecords',
    args: [address],
    account: address,
  })

  const { data: myProfile, refetch: refetchProfile } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'profiles',
    args: [address],
    account: address,
  })

  const { data: myAuthorizedDoctors, refetch: refetchAuthList } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'getMyAuthorizedDoctors',
    account: address,
  })

  const { data: isGranted } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'patientPermissions',
    args: [address, doctorAddr && doctorAddr.startsWith('0x') ? doctorAddr : '0x0000000000000000000000000000000000000000'],
    account: address,
  })

  useEffect(() => { 
    setMounted(true)
    if(isConnected) {
        refetchRecords()
        refetchProfile()
        refetchAuthList()
    }
  }, [isConnected, isConfirmed, refetchRecords, refetchProfile, refetchAuthList])

  const handleCreateProfile = async () => {
    if (!name || !age || !gender) return alert("Please fill in your basic details.")
    const identity = EthCrypto.createIdentity();
    localStorage.setItem(`medichain_privkey_${address}`, identity.privateKey);
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'setProfile',
      args: [name, BigInt(age), gender, medicalHistory, identity.publicKey],
    })
  }

  const handleGrantAccess = () => {
    if (!doctorAddr) return alert("Enter Doctor Address")
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'grantAccess',
      args: [doctorAddr],
    })
  }

  const handleRevokeAccess = (addr?: string) => {
    const target = addr || doctorAddr;
    if (!target) return alert("Enter Doctor Address")
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'revokeAccess',
      args: [target],
    })
  }

  const viewFile = async (cid: string) => {
    try {
      const response = await fetch(`https://gateway.pinata.cloud/ipfs/${cid}`);
      const content = await response.text();

      if (!content.trim().startsWith('{')) {
        window.open(`https://gateway.pinata.cloud/ipfs/${cid}`, '_blank');
        return;
      }

      const privKey = localStorage.getItem(`medichain_privkey_${address}`);
      if (!privKey) {
        alert("Private key missing.");
        return;
      }

      const decryptedBase64 = await EthCrypto.decryptWithPrivateKey(
        privKey,
        EthCrypto.cipher.parse(content)
      );

      const newWindow = window.open();
      if (newWindow) {
        newWindow.document.write(`
          <title>Decrypted Medical Record</title>
          <body style="margin:0; background: #020617; display: flex; justify-content: center; align-items: center; height: 100vh;">
            <embed src="${decryptedBase64}" width="100%" height="100%" type="application/pdf" style="border: none;">
          </body>
        `);
      }
    } catch (e) {
      console.error("Decryption Error:", e);
      alert("Decryption Failed or Legacy File");
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setAvatarPreview(URL.createObjectURL(file));
  };

  if (!mounted) return null
  const hasProfile = (myProfile as any)?.[6] === true 

  return (
    <main className="min-h-screen bg-[#020617] text-slate-100 font-sans pb-20 relative overflow-x-hidden">
      <nav className="flex justify-between items-center px-10 py-6 border-b border-slate-800/60 bg-[#020617]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-500 hover:text-white mr-2"><ChevronLeft size={20} /></Link>
          <div className="bg-emerald-600 p-2 rounded-lg shadow-lg shadow-emerald-500/20"><Activity className="text-white h-6 w-6" /></div>
          <h1 className="text-xl font-bold tracking-tight">Medichain <span className="text-emerald-500 text-sm font-medium uppercase ml-1 tracking-widest">Patient</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          {isConnected && (
            <div className={`px-4 py-1.5 rounded-full text-[10px] font-black border tracking-widest transition-all ${hasProfile ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                {hasProfile ? '● AUTHORIZED PATIENT' : '● EXTERNAL WALLET'}
            </div>
          )}

          {isConnected ? (
            <div className="flex items-center gap-4">
                <div className="bg-slate-900/80 border border-slate-700/50 px-4 py-2 rounded-2xl text-xs font-mono text-slate-400">{address?.slice(0, 6)}...{address?.slice(-4)}</div>
                <button onClick={() => disconnect()} className="p-2 hover:bg-red-500/10 rounded-lg text-slate-500 hover:text-red-400 transition-colors"><LogOut size={18} /></button>
            </div>
          ) : (
            <button onClick={() => connect({ connector: injected() })} className="bg-emerald-600 hover:bg-emerald-500 px-5 py-2 rounded-xl text-sm font-bold transition-all">Connect Wallet</button>
          )}
        </div>
      </nav>

      <div className="max-w-6xl mx-auto pt-16 px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-8">
            <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-[2.5rem] flex flex-col items-center text-center shadow-2xl relative overflow-hidden transition-all">
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-emerald-500/10 to-transparent"></div>
                <div className="relative group mb-4">
                    <div className="relative h-32 w-32 rounded-full p-1 bg-gradient-to-b from-emerald-400 to-teal-600 shadow-xl shadow-emerald-900/20">
                        <div className="h-full w-full rounded-full bg-slate-950 overflow-hidden relative">
                            <img src={avatarPreview} onError={(e) => { e.currentTarget.src = `https://api.dicebear.com/7.x/identicon/svg?seed=${address}` }} alt="Patient" className="w-full h-full object-cover" />
                            <div onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"><Camera className="text-white h-8 w-8" /></div>
                        </div>
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
                    {showMyQR && <div className="absolute inset-0 bg-white rounded-full flex items-center justify-center animate-in zoom-in duration-300 pointer-events-none"><QRCodeSVG value={address || ""} size={90} /></div>}
                </div>
                <div className="flex gap-4">
                    <button onClick={() => fileInputRef.current?.click()} className="text-[10px] font-bold text-slate-500 hover:text-white transition-colors">CHANGE PHOTO</button>
                    <button onClick={() => setShowMyQR(!showMyQR)} className="text-[10px] font-bold text-emerald-500 hover:text-emerald-400 transition-colors">{showMyQR ? "HIDE QR" : "SHOW QR"}</button>
                </div>
                {hasProfile ? (
                    <div className="w-full animate-in slide-in-from-bottom-4 duration-700 mt-6">
                        <h2 className="text-3xl font-black text-white mb-1 tracking-tight">{(myProfile as any)[1]}</h2>
                        <p className="text-slate-500 text-sm mb-6 font-medium">Age: {Number((myProfile as any)[2])} • {(myProfile as any)[3]}</p>
                        <div className="w-full bg-slate-950/80 rounded-2xl p-5 text-left border border-slate-800">
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-2 flex items-center gap-2"><Activity size={12} /> Medical History</p>
                            <p className="text-slate-300 text-sm leading-relaxed">{(myProfile as any)[4] || "No history recorded."}</p>
                        </div>
                    </div>
                ) : (
                    <div className="text-slate-500 text-sm mt-6"><p>No Medical ID found.</p><p className="text-xs mt-1 text-emerald-500 font-bold">Create your profile below.</p></div>
                )}
            </div>

            <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-[2.5rem]">
                <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center gap-2"><User className="text-emerald-500 h-5 w-5" /> {hasProfile ? "Update Profile" : "Create Profile"}</h3>
                <div className="space-y-4">
                    <input className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-slate-200 text-sm focus:border-emerald-500/50" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" />
                    <div className="grid grid-cols-2 gap-4">
                        <input type="number" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-slate-200 text-sm focus:border-emerald-500/50" value={age} onChange={(e) => setAge(e.target.value)} placeholder="Age" />
                        <select className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-slate-200 text-sm focus:border-emerald-500/50" value={gender} onChange={(e) => setGender(e.target.value)}><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select>
                    </div>
                    <textarea className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 outline-none text-slate-200 text-sm focus:border-emerald-500/50 min-h-[80px]" value={medicalHistory} onChange={(e) => setMedicalHistory(e.target.value)} placeholder="Medical History" />
                    <button onClick={handleCreateProfile} disabled={isPending || isConfirming} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all flex justify-center items-center gap-2 active:scale-95">{isPending ? <Activity className="animate-spin h-5 w-5" /> : <Save className="h-5 w-5" />} {hasProfile ? "Update Profile" : "Create Profile"}</button>
                </div>
            </div>
        </div>

        <div className="lg:col-span-7 space-y-8">
            <div className="bg-slate-900/40 border border-slate-800 p-10 rounded-[2.5rem] backdrop-blur-md shadow-2xl">
                <div className="group">
                    {/* --- 3. Added Scanner Button Here --- */}
                    <div className="flex justify-between items-end mb-3">
                        <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 ml-1">Authorize Doctor Access</label>
                        <div className="flex items-center gap-2">
                            {isGranted && <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded"><CheckCircle2 size={12} /> ACTIVE</span>}
                            <button onClick={() => setShowScanner(!showScanner)} className="flex items-center gap-2 text-[10px] font-black uppercase text-emerald-500 border border-emerald-500/30 px-2 py-1 rounded-lg hover:bg-emerald-500/10 transition-all">
                                {showScanner ? <X size={14} /> : <Camera size={14} />} {showScanner ? "Close" : "Scan QR"}
                            </button>
                        </div>
                    </div>

                    {/* --- 4. Scanner View --- */}
                    {showScanner && (
                        <div className="mb-6 rounded-3xl overflow-hidden border-2 border-emerald-500/20 aspect-square max-w-[300px] mx-auto">
                            <Scanner onScan={(result) => { if (result[0]?.rawValue) { setDoctorAddr(result[0].rawValue); setShowScanner(false); } }} />
                        </div>
                    )}

                    <input className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-5 focus:ring-2 focus:ring-emerald-600/40 outline-none text-slate-200 font-mono text-sm mb-4" placeholder="Paste Doctor Wallet Address (0x...)" value={doctorAddr} onChange={(e) => setDoctorAddr(e.target.value)} />
                    <div className="flex gap-4">
                        <button onClick={handleGrantAccess} disabled={isPending || isConfirming || !doctorAddr} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"><ShieldCheck size={20} /> AUTHORIZE</button>
                        <button onClick={() => handleRevokeAccess()} disabled={isPending || isConfirming || !doctorAddr} className="flex-1 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-500 font-black py-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2"><ShieldX size={20} /> REVOKE ACCESS</button>
                    </div>
                </div>

                <div className="mt-8 pt-8 border-t border-slate-800/50">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2"><Users size={14}/> Authorized Medical Staff</h4>
                    <div className="space-y-3">
                        {myAuthorizedDoctors && (myAuthorizedDoctors as any[]).length > 0 ? (myAuthorizedDoctors as any[]).map((doc, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-slate-950/40 p-4 rounded-2xl border border-slate-800/50 group animate-in fade-in slide-in-from-top-2">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs">{doc.name[0]}</div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-200">{doc.name}</p>
                                        <p className="text-[9px] font-mono text-slate-600">{doc.id.slice(0,10)}...{doc.id.slice(-4)}</p>
                                    </div>
                                </div>
                                <button onClick={() => handleRevokeAccess(doc.id)} className="p-2 text-slate-600 hover:text-red-500 transition-colors"><UserMinus size={18}/></button>
                            </div>
                        )) : <p className="text-xs text-slate-600 italic">No staff members have active authorization.</p>}
                    </div>
                </div>
            </div>

            <div>
                <h3 className="text-2xl font-black text-white mb-6 flex items-center gap-3"><FileText className="text-emerald-500" /> My Medical Records</h3>
                <div className="space-y-4">
                    {records && (records as any[]).length > 0 ? (records as any[]).map((record, index) => (
                        <div key={index} className="bg-slate-900/60 border border-slate-800 p-6 rounded-[2rem] hover:border-emerald-500/30 transition-all group backdrop-blur-sm flex justify-between items-center">
                            <div className="flex items-center gap-5">
                                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 group-hover:border-emerald-500/30 transition-colors"><FileText className="text-emerald-500 h-6 w-6" /></div>
                                <div>
                                    <h4 className="text-lg font-bold text-slate-100">{record.filename}</h4>
                                    <div className="flex items-center gap-3 mt-1">
                                        <p className="text-xs text-slate-500 font-mono">{new Date(Number(record.timestamp) * 1000).toLocaleDateString()}</p>
                                        <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">Dr: {record.doctor.slice(0,6)}...</span>
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => viewFile(record.cid)} className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold py-3 px-6 rounded-xl transition-all border border-slate-700 flex items-center gap-2">View <ExternalLink size={12} /></button>
                        </div>
                    )) : (
                        <div className="text-center py-16 border-2 border-dashed border-slate-800/50 rounded-[3rem] bg-slate-900/10"><p className="text-slate-500 font-medium">No medical records found.</p></div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </main>
  );
}