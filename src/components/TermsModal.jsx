import { motion, AnimatePresence } from 'framer-motion'
import { ShieldCheck, AlertCircle, X, CheckCircle2, Navigation, Info } from 'lucide-react'

const TermsModal = ({ isOpen, onAccept, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xl"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-[4rem] shadow-3xl overflow-hidden border border-slate-100"
          >
            {/* Top High-HD Detail */}
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-blue-600 to-cyan-500 shadow-lg shadow-blue-600/20" />

            <div className="p-12 text-center">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-8 border border-blue-200 shadow-xl group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-12 h-12 text-blue-600" />
              </div>
              <h2 className="text-3xl font-black text-slate-950 uppercase tracking-tighter leading-none mb-3">Market Hub Terms</h2>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest opacity-80 mb-10 leading-none">Verified Hub Agreement v4.0.1</p>
              
              <p className="text-slate-500 text-sm font-medium leading-relaxed mb-12 opacity-90 px-4">
                 Before joining the trade hub, please accept our campus safety and liability protocols.
              </p>

              <div className="space-y-4 bg-slate-50 border border-slate-200 rounded-[2.5rem] p-8 text-left shadow-inner">
                <div className="flex gap-5">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg shrink-0">
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="text-[11px] font-black text-slate-950 uppercase tracking-wider mb-1">Renting Liability</h3>
                    <p className="text-slate-500 text-[11px] font-medium leading-relaxed">Hub access does not include insurance for damage or loss. You trade at your own risk.</p>
                  </div>
                </div>
                
                <div className="flex gap-5 pt-5 border-t border-slate-200/60">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg shrink-0">
                    <X className="w-5 h-5 text-rose-500" />
                  </div>
                  <div>
                    <h3 className="text-[11px] font-black text-slate-950 uppercase tracking-wider mb-1">Banned Goods</h3>
                    <p className="text-slate-500 text-[11px] font-medium leading-relaxed">Illegal items, weapons, and academic fraud materials lead to permanent hub exclusion.</p>
                  </div>
                </div>

                <div className="flex gap-5 pt-5 border-t border-slate-200/60">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="text-[11px] font-black text-slate-950 uppercase tracking-wider mb-1">Campus Safety</h3>
                    <p className="text-slate-500 text-[11px] font-medium leading-relaxed">Exchange items in public campus sectors. Use "Campus Cred" to verify trust.</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-12">
                <button
                  onClick={onClose}
                  className="px-8 py-5 rounded-full border border-slate-200 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-95"
                >
                  Decline
                </button>
                <button
                  onClick={onAccept}
                  className="flex-[2] bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-full shadow-xl shadow-blue-600/30 transition-all uppercase tracking-[0.2em] text-[10px] border-t border-white/20 active:scale-95 flex items-center justify-center gap-3"
                >
                  <Navigation className="w-4 h-4" />
                  Launch Hub
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default TermsModal
