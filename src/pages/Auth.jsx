import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Star, CheckCircle2, ShoppingBag, Globe, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import logo from '../assets/logo.png'

const Auth = () => {
  const { signInWithGoogle, loading } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      
      {/* Immersive Background Hub */}
      <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-blue-600/5 rounded-full blur-[200px] -mr-96 -mt-96 opacity-60 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-cyan-600/5 rounded-full blur-[180px] -ml-64 -mb-64 opacity-60 pointer-events-none" />
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="relative w-full max-w-lg px-4"
      >
        {/* The Entrance Hub Card */}
        <div className="studio-card rounded-[3rem] bg-white relative overflow-hidden shadow-3xl border border-slate-100 p-10 md:p-14 text-center">
           
           {/* Top High-HD Detail */}
           <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 shadow-lg shadow-blue-600/20" />

           {/* Brand Narrative Hub */}
           <div className="mb-10">
              <div className="relative inline-block mb-8 group">
                 <div className="absolute inset-0 bg-blue-600/20 rounded-full blur-xl group-hover:blur-2xl transition-all scale-125" />
                 <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl relative border border-slate-100 p-1.5 overflow-hidden group-hover:scale-110 transition-transform duration-500">
                    <img src={logo} alt="CLG-BZR" className="w-full h-full object-contain" />
                 </div>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-black text-slate-950 tracking-tighter uppercase mb-4 leading-none">
                 CLG-<span className="text-blue-600">BZR</span>
              </h1>
              <div className="flex items-center justify-center gap-4 mb-6">
                 <div className="h-px w-6 bg-slate-200" />
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] leading-none opacity-80">Marketplace Hub</p>
                 <div className="h-px w-6 bg-slate-200" />
              </div>
              
              <p className="text-slate-500 max-w-xs mx-auto text-sm font-medium leading-relaxed mb-4 opacity-90 px-4">
                 The premium trade hub exclusively for students. <br/>**Buy. Sell. Rent. Connect.**
              </p>
           </div>

           {/* The One-Click Action Hub */}
           <div className="space-y-8 relative z-10">
              <button 
                onClick={signInWithGoogle}
                disabled={loading}
                className="group relative w-full bg-slate-950 text-white rounded-full p-1 transition-all active:scale-95 shadow-3xl hover:bg-black disabled:opacity-50"
              >
                 <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                 
                 <div className="relative flex items-center bg-slate-900 group-hover:bg-transparent rounded-full px-8 py-4 transition-colors gap-6 justify-center">
                    <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" alt="Google" className="w-7 h-7 group-hover:scale-110 transition-transform bg-white rounded-full p-1.5 shadow-xl" />
                    <span className="text-[11px] font-black uppercase tracking-[0.3em]">{loading ? "INITIALIZING HUB..." : "Continue with University ID"}</span>
                    <ArrowRight className="w-4 h-4 opacity-40 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
                 </div>
              </button>

              <div className="grid grid-cols-2 gap-6 text-center pt-10 border-t border-slate-50">
                 <div className="flex flex-col items-center group/auth">
                    <ShieldCheck className="w-6 h-6 text-blue-600 mb-3 group-hover/auth:scale-110 transition-transform" />
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Authorized Access</p>
                    <p className="text-[10px] font-black text-blue-600 uppercase italic">@srmap.edu.in Hub</p>
                 </div>
                 <div className="flex flex-col items-center group/size">
                    <Globe className="w-6 h-6 text-cyan-500 mb-3 group-hover/size:scale-110 transition-transform" />
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Market Size</p>
                    <p className="text-[10px] font-black text-slate-950 uppercase">Tier-1 Network</p>
                 </div>
              </div>
           </div>

           {/* Safety Signal */}
           <div className="mt-10 pt-8 flex items-center justify-center gap-4">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_#10b981]" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] opacity-60">Verified Hub Status: Online</span>
           </div>
        </div>

        {/* Footer Detail */}
        <p className="mt-10 text-center text-[10px] font-black text-slate-300 uppercase tracking-[0.4em] opacity-40">
           Secured via University OAuth Protocols
        </p>
      </motion.div>
    </div>
  )
}

export default Auth
