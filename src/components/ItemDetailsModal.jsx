import { motion, AnimatePresence } from 'framer-motion'
import { X, MessageCircle, Star, ShoppingBag, Clock, ShieldCheck, CalendarRange, Share2, Info, ChevronRight, Package, User, CheckCircle2, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const ItemDetailsModal = ({ isOpen, onClose, item, onChatOpen }) => {
  const { user } = useAuth()
  if (!isOpen || !item) return null

  const categoryStyles = {
    'All': { bg: 'bg-slate-950', shadow: 'shadow-slate-500/40', text: 'text-white' },
    'Electronics': { bg: 'bg-blue-600', shadow: 'shadow-blue-500/50', text: 'text-white' },
    'Books': { bg: 'bg-emerald-600', shadow: 'shadow-emerald-500/50', text: 'text-white' },
    'Clothing': { bg: 'bg-orange-500', shadow: 'shadow-orange-500/40', text: 'text-white' },
    'Movie Tickets': { bg: 'bg-purple-600', shadow: 'shadow-purple-500/50', text: 'text-white' },
    'Midnight Snacks': { bg: 'bg-amber-500', shadow: 'shadow-amber-500/50', text: 'text-white' },
    'Dorm': { bg: 'bg-pink-500', shadow: 'shadow-pink-500/40', text: 'text-white' },
    'Rentals': { bg: 'bg-cyan-500', shadow: 'shadow-cyan-500/40', text: 'text-white' }
  }

  const getCategoryStyles = (cat) => categoryStyles[cat] || categoryStyles['All']

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-950/40 backdrop-blur-2xl" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 30 }} 
          animate={{ opacity: 1, scale: 1, y: 0 }} 
          exit={{ opacity: 0, scale: 0.95, y: 30 }} 
          className="relative w-full max-w-4xl bg-white border border-slate-100 rounded-[2.5rem] shadow-[0_50px_120px_-30px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col md:flex-row max-h-[92vh]"
        >
          {/* Top Brand Stripe */}
          <div className={`absolute top-0 inset-x-0 h-1 z-50 shadow-sm ${getCategoryStyles(item.category).bg}`} />

          {/* Left: Immersive Visual Hub */}
          <div className="md:w-1/2 relative bg-slate-100 min-h-[400px] overflow-hidden group/img">
             <img src={item.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800'} alt={item.title} className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-[3s] ease-out" />
             <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
             
             {/* Interaction Overlays */}
             <button onClick={onClose} className="absolute top-8 left-8 w-11 h-11 bg-white/95 backdrop-blur-md rounded-full flex items-center justify-center text-slate-900 hover:text-blue-600 transition-all shadow-2xl active:scale-90 border border-white/20 z-10">
                <ChevronRight className="w-6 h-6 rotate-180" />
             </button>

             <div className="absolute bottom-8 left-8 flex flex-col gap-3 z-10">
                <div className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border-t border-white/25 shadow-2xl ${getCategoryStyles(item.category).bg} ${getCategoryStyles(item.category).text} ${getCategoryStyles(item.category).shadow}`}>
                   <Package className="w-3.5 h-3.5" /> {item.category}
                </div>
                {item.is_rental && (
                  <div className="flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/95 text-slate-950 text-[9px] font-black uppercase tracking-widest border border-white shadow-2xl backdrop-blur-md">
                     <CalendarRange className="w-4 h-4 text-blue-600" /> Rental Protocol
                  </div>
                )}
             </div>
          </div>

          {/* Right: Intelligence & Data Hub */}
          <div className="md:w-1/2 p-12 md:p-14 flex flex-col overflow-y-auto no-scrollbar relative">
             <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-4">
                   <div className="w-9 h-9 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center text-blue-600 shadow-inner">
                      <ShoppingBag className="w-4 h-4" />
                   </div>
                   <div className="flex flex-col">
                      <span className="text-[10px] font-black text-slate-950 uppercase tracking-[0.25em] leading-none">Market ID</span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1 opacity-60">CLG-BZR-PRO-05</span>
                   </div>
                </div>
                <div className="flex items-center gap-4">
                   <button className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-all"><Share2 className="w-4 h-4" /></button>
                   <button onClick={onClose} className="w-10 h-10 rounded-full bg-slate-50 hover:bg-red-50 flex items-center justify-center text-slate-400 hover:text-red-500 transition-all"><X className="w-5 h-5" /></button>
                </div>
             </div>

             <div className="mb-10">
                <h2 className="text-4xl font-black text-slate-950 tracking-tighter uppercase mb-4 font-playfair leading-[1.1]">{item.title}</h2>
                <div className="flex items-baseline gap-4">
                   <span className="text-4xl font-black text-blue-600 tracking-tighter font-playfair">₹{item.price}</span>
                   {item.is_rental ? (
                      <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em] mb-1">Per {item.rental_period} Hub</span>
                   ) : (
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 italic opacity-60">One-Time acquisition</span>
                   )}
                </div>
             </div>

             {/* Dynamic Specification Hub */}
             <div className="space-y-4 mb-12">
                <div className="flex items-center gap-3 ml-1 mb-2">
                   <div className="w-1.5 h-3 bg-blue-600 rounded-full" />
                   <h4 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 leading-none">Asset Intelligence</h4>
                </div>
                <div className="p-8 bg-slate-50/50 border border-slate-200/60 rounded-[2.5rem] shadow-inner relative group/spec">
                   <p className="text-slate-600 text-sm font-medium italic leading-relaxed opacity-95 relative z-10 pl-2">
                      "{item.description || 'Verified Marketplace student-to-student posting. Minimal use, campus-verified quality.'}"
                   </p>
                   <div className="absolute -top-4 -left-4 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md rotate-12 scale-0 group-hover/spec:scale-100 transition-all opacity-0 group-hover/spec:opacity-100">
                      <Star className="w-5 h-5 text-blue-600 fill-blue-600" />
                   </div>
                </div>
             </div>

             {/* Elite Seller Bento Hub */}
             <div className="mt-auto space-y-6">
                <div className="p-4 bg-white border border-slate-100 rounded-[2rem] shadow-xl flex items-center justify-between group/id">
                   <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-slate-950 to-slate-800 rounded-[1.5rem] flex items-center justify-center text-white uppercase text-xl font-black border border-white/10 shadow-2xl relative overflow-hidden group-hover/id:rotate-3 transition-all">
                         <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover/id:opacity-100 transition-opacity" />
                         {item.seller?.name?.[0]}
                      </div>
                      <div className="space-y-1">
                         <p className="text-xs font-black text-slate-950 uppercase tracking-tight leading-none truncate max-w-[120px]">{item.seller?.name}</p>
                         <div className="flex items-center gap-2 text-[10px] text-blue-600 font-black tracking-widest leading-none">
                            <Star className="w-3.5 h-3.5 fill-blue-600" /> {item.seller?.campus_cred} HUB CRED
                         </div>
                      </div>
                   </div>
                   <div className="text-right px-6 border-l border-slate-100">
                      <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest leading-none mb-1.5">
                         <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-xl shadow-emerald-500/20" /> Active
                      </div>
                      <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em] leading-none italic">Verified Sector</p>
                   </div>
                </div>

                {item.seller_id !== user?.id ? (
                  <button 
                   onClick={() => onChatOpen(item)}
                   className="w-full bg-slate-950 hover:bg-black text-white font-black py-6 rounded-full shadow-3xl shadow-slate-950/20 transition-all uppercase tracking-[0.4em] text-[10px] flex items-center justify-center gap-4 active:scale-95 border-b-4 border-slate-900"
                  >
                    <MessageCircle className="w-5 h-5 text-blue-600" />
                    Commence Negotiation Hub
                  </button>
                ) : (
                  <div className="w-full flex flex-col gap-4">
                     <div className="w-full bg-slate-100/50 border border-slate-200/50 py-5 rounded-[2rem] flex items-center justify-center gap-4 opacity-80 cursor-default">
                        <CheckCircle2 className="w-4.5 h-4.5 text-blue-600" />
                        <span className="text-[9px] font-black text-slate-400 font-playfair uppercase tracking-[0.3em] italic">Ownership Protocol Active</span>
                     </div>
                     <button 
                      onClick={onClose}
                      className="w-full bg-white border-2 border-slate-950 text-slate-950 font-black py-5 rounded-full hover:bg-slate-50 transition-all uppercase tracking-[0.3em] text-[10px] flex items-center justify-center gap-4 active:scale-95"
                     >
                       <Zap className="w-4 h-4" />
                       Manage Hub Assets
                     </button>
                  </div>
                )}
             </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

export default ItemDetailsModal
