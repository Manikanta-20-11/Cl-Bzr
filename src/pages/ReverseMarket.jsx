import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Filter, ShoppingBag, Clock, ArrowRight, User, Package, MessageCircle, Star, Zap, ChevronRight, X, Loader2, History, CheckCircle2, Trash2, Laptop, Book, Shirt, Home, Key, MessageSquareText, Ticket, Cookie } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import ChatModal from '../components/ChatModal'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.05 }
  }
}

const cardItem = {
  hidden: { y: 20, opacity: 0, scale: 0.95 },
  show: { y: 0, opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
}

const ReverseMarket = () => {
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [isIsoModalOpen, setIsIsoModalOpen] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [selectedIso, setSelectedIso] = useState(null)
  const [isoFormData, setIsoFormData] = useState({ category: 'Electronics', keywords: '', description: '', budget: '' })

  const categories = ['All', 'Electronics', 'Books', 'Clothing', 'Movie Tickets', 'Midnight Snacks', 'Dorm', 'Study Supplies', 'Furniture']
  
  const categoryIcons = {
    'Electronics': <Laptop className="w-10 h-10" />,
    'Books': <Book className="w-10 h-10" />,
    'Clothing': <Shirt className="w-10 h-10" />,
    'Movie Tickets': <Ticket className="w-10 h-10" />,
    'Midnight Snacks': <Cookie className="w-10 h-10" />,
    'Dorm': <Home className="w-10 h-10" />,
    'Study Supplies': <Book className="w-10 h-10" />,
    'Furniture': <Home className="w-10 h-10" />,
    'All': <Package className="w-10 h-10" />
  }

  const categoryGradients = {
    'Electronics': 'from-blue-600 to-indigo-600',
    'Books': 'from-emerald-600 to-teal-600',
    'Clothing': 'from-orange-500 to-red-600',
    'Movie Tickets': 'from-purple-600 to-indigo-900',
    'Midnight Snacks': 'from-amber-400 to-orange-600',
    'Dorm': 'from-pink-500 to-rose-700',
    'Study Supplies': 'from-cyan-500 to-blue-700',
    'Furniture': 'from-slate-700 to-slate-950',
    'All': 'from-slate-800 to-slate-950'
  }

  const categoryShadows = {
    'Electronics': 'shadow-blue-500/40',
    'Books': 'shadow-emerald-500/40',
    'Clothing': 'shadow-orange-500/40',
    'Movie Tickets': 'shadow-purple-500/40',
    'Midnight Snacks': 'shadow-amber-500/40',
    'Dorm': 'shadow-pink-500/40',
    'All': 'shadow-slate-500/40'
  }

  const fetchRequests = async () => {
    setLoading(true)
    try {
      let query = supabase.from('iso_requests').select('*, requester:users(name, campus_cred, id)').neq('status', 'fulfilled')
      if (activeCategory !== 'All') query = query.eq('category', activeCategory)
      if (searchQuery.trim()) {
        const srch = `%${searchQuery.trim()}%`
        query = query.or(`keywords.ilike.${srch},description.ilike.${srch}`)
      }
      const { data, error } = await query.order('created_at', { ascending: false })
      
      if (!error) {
        const uniqueSignals = []
        const signalMap = new Map()
        data?.forEach(iso => {
          const signalKey = `${iso.requester_id}-${iso.category}-${(iso.keywords || '').toLowerCase().trim()}`
          if (!signalMap.has(signalKey)) {
            signalMap.set(signalKey, true)
            uniqueSignals.push(iso)
          }
        })
        setRequests(uniqueSignals)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchRequests() }, [activeCategory, searchQuery])

  const handleCreateIso = async (e) => {
    e.preventDefault()
    if (!user) return alert("Broadcast Hub Error: You must be logged in to sync market demand.")
    setSubmitting(true)
    try {
      const { error } = await supabase.from('iso_requests').insert([{ 
        ...isoFormData, 
        budget: parseFloat(isoFormData.budget) || 0, 
        requester_id: user.id,
        status: 'active' 
      }])
      if (!error) {
        setIsIsoModalOpen(false)
        fetchRequests()
        setIsoFormData({ category: 'Electronics', keywords: '', description: '', budget: '' }) 
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteIso = async (id) => {
    if (!window.confirm("Prune Signal Protocol: Are you sure you want to remove this market demand?")) return
    const { error } = await supabase.from('iso_requests').delete().eq('id', id)
    if (!error) fetchRequests()
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-[1600px] mx-auto w-full px-6 md:px-10 pt-24 md:pt-32 pb-32 flex flex-col md:flex-row gap-10">
        
        <motion.aside initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="md:w-72 shrink-0 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col gap-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 leading-none">Market Sector</h3>
            <div className="flex flex-col gap-2">
              {categories.map((cat) => (
                <button 
                  key={cat} onClick={() => setActiveCategory(cat)} 
                  className={`flex items-center justify-between px-6 py-3.5 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all ${activeCategory === cat ? `bg-gradient-to-r ${categoryGradients[cat] || categoryGradients['All']} text-white shadow-2xl ${categoryShadows[cat] || categoryShadows['All']} scale-105 border-t border-white/20` : 'text-slate-500 hover:bg-slate-50 hover:text-slate-950'}`}>
                  {cat}
                  {activeCategory === cat && <motion.div layoutId="marker" className="w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_10px_white]" />}
                </button>
              ))}
            </div>
          </div>

          <motion.div whileHover={{ scale: 1.02 }} className="bg-slate-950 p-8 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-1000" />
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] mb-4 opacity-60">Session Power</h4>
            <p className="text-xs leading-relaxed font-bold italic mb-6">"Fulfill student requests to gain Hub Reputation instantly."</p>
            <div className="flex items-center gap-3 text-[10px] font-black text-blue-400">
               <Zap className="w-4 h-4" /> AUTO-TRANSMISSION ON
            </div>
          </motion.div>
        </motion.aside>

        <div className="flex-1 space-y-10 min-w-0">
          <motion.header initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div>
              <h1 className="text-4xl md:text-5xl font-black text-slate-950 tracking-tighter uppercase font-playfair mb-3">Reverse Market</h1>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] opacity-80 italic">Sector: Verified In-Search-Of Hub</p>
            </div>
            <motion.button 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setIsIsoModalOpen(true)} className="px-10 py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-full text-[10px] font-black uppercase tracking-[0.25em] shadow-3xl shadow-blue-600/30 flex items-center gap-3 border-t border-white/20">
              <Plus className="w-5 h-5" /> Submit Market ISO
            </motion.button>
          </motion.header>

          <div className="relative group">
            <Search className="absolute left-7 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-blue-600 transition-colors" />
            <input 
              type="text" placeholder="Scan keywords (e.g. Lab Coat, Graphics Card)..." 
              value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} 
              className="w-full bg-white border border-slate-100 rounded-[2rem] pl-16 pr-8 py-5 text-sm font-bold text-slate-950 focus:outline-none focus:border-blue-600 focus:shadow-2xl transition-all shadow-xl shadow-slate-200/40" 
            />
          </div>

          <AnimatePresence mode='wait'>
            {loading ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {[...Array(8)].map((_, i) => <div key={i} className="aspect-[3/4] bg-white border border-slate-200 rounded-[2.5rem] animate-pulse" />)}
              </motion.div>
            ) : (
              <motion.div 
                key={activeCategory + searchQuery + (requests.length === 0)}
                variants={container} initial="hidden" animate="show" 
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 pb-32"
              >
                {requests.length === 0 ? (
                  <motion.div variants={cardItem} className="col-span-full py-24 text-center border-2 border-dashed border-slate-200 rounded-[3rem] bg-white/50">
                    <History className="w-12 h-12 text-slate-300 mx-auto mb-6" />
                    <h3 className="text-xl font-black text-slate-950 font-playfair uppercase tracking-tighter mb-2">Zero Sector Signal</h3>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.4em] opacity-80 leading-relaxed">No pending requests found. <br/>Broaden scan parameters.</p>
                  </motion.div>
                ) : (
                  requests.map((iso) => (
                    <motion.div layout variants={cardItem} key={iso.id} className="group bg-white border border-slate-100 rounded-[2.5rem] overflow-hidden hover:shadow-2xl transition-all shadow-xl flex flex-col relative translate-z-0">
                       <div className={`h-40 bg-gradient-to-br ${categoryGradients[iso.category] || categoryGradients['All']} flex items-center justify-center relative overflow-hidden`}>
                          <div className="absolute inset-0 opacity-10 blur-xl scale-150 rotate-45">
                             {categoryIcons[iso.category] || categoryIcons['All']}
                          </div>
                          <div className="relative text-white/50 scale-150 opacity-40 group-hover:scale-[1.8] group-hover:rotate-12 transition-transform duration-1000">
                             {categoryIcons[iso.category] || categoryIcons['All']}
                          </div>
                          <div className="absolute bottom-4 left-6">
                            <span className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[8px] font-black uppercase tracking-widest border border-white/20">
                               {iso.category}
                            </span>
                          </div>
                          <div className="absolute top-4 right-6">
                             <div className="flex items-center gap-2 text-[8px] font-black text-white/80 uppercase tracking-widest leading-none">
                                <Clock className="w-3 h-3" /> Active Protocol
                             </div>
                          </div>
                       </div>

                       <div className="p-8 flex-1 flex flex-col">
                          <div className="flex items-center justify-between mb-4">
                             <div className="text-xl font-black text-blue-600 tracking-tighter font-playfair">₹{iso.budget || 'TBD'}</div>
                             <div className="text-[8px] font-bold text-slate-300 uppercase tracking-widest">Estimated Value</div>
                          </div>

                          <h3 className="text-sm font-bold text-slate-950 uppercase tracking-tight mb-2 group-hover:text-blue-600 transition-colors truncate">ISO: {iso.keywords}</h3>
                          <p className="text-slate-500 text-[10px] font-medium leading-relaxed italic opacity-80 line-clamp-2 mb-6">"{iso.description || 'Verified student inquiry in this sector.'}"</p>
                          
                          <div className="mt-auto pt-6 border-t border-slate-50 flex flex-col gap-4">
                             <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                   <div className="w-9 h-9 bg-slate-950 rounded-xl flex items-center justify-center text-[10px] font-black text-white shadow-lg overflow-hidden border border-white/10">
                                      {iso.requester?.name?.[0]}
                                   </div>
                                   <div>
                                      <p className="text-[9px] font-black text-slate-950 uppercase leading-none mb-1 tracking-tight truncate max-w-[100px]">{iso.requester?.name || 'Student'}</p>
                                      <p className="text-[8px] font-bold text-blue-600 uppercase tracking-widest leading-none">★ {iso.requester?.campus_cred || 0} REP</p>
                                   </div>
                                </div>
                                {iso.requester_id === user?.id && (
                                   <motion.button 
                                     whileHover={{ scale: 1.1, color: '#ef4444' }} whileTap={{ scale: 0.9 }}
                                     onClick={() => handleDeleteIso(iso.id)}
                                     className="w-9 h-9 flex items-center justify-center text-slate-300 hover:bg-red-50 rounded-full transition-all border border-transparent hover:border-red-100"
                                   >
                                      <Trash2 className="w-4 h-4" />
                                   </motion.button>
                                )}
                             </div>

                             {iso.requester_id !== user?.id && (
                                <motion.button 
                                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                  onClick={() => { setSelectedIso(iso); setIsChatOpen(true); }}
                                  className="w-full py-4 bg-slate-950 hover:bg-black text-white rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] shadow-xl shadow-slate-950/10 flex items-center justify-center gap-3 transition-all border-b-2 border-slate-900"
                                >
                                   <MessageSquareText className="w-4 h-4 text-blue-600" /> Fulfill Inquiry
                                </motion.button>
                             )}
                          </div>
                       </div>
                    </motion.div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <AnimatePresence>
        {isIsoModalOpen && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsIsoModalOpen(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-3xl" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-xl bg-white rounded-[3rem] shadow-3xl overflow-hidden p-10 flex flex-col gap-10 border border-slate-100">
               <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-black text-slate-950 tracking-tighter uppercase font-playfair mb-1">Market Submission</h2>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] italic leading-none">Sector: Verified Demand Protocol</p>
                  </div>
                  <button onClick={() => setIsIsoModalOpen(false)} className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition-all border border-slate-100"><X className="w-5 h-5" /></button>
               </div>

               <form onSubmit={handleCreateIso} className="space-y-6 text-left">
                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-6">Sector Category</label>
                      <select 
                        value={isoFormData.category} onChange={(e) => setIsoFormData({...isoFormData, category: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-[2rem] px-10 py-6 text-sm font-bold text-slate-950 focus:outline-none focus:border-blue-600 focus:bg-white transition-all shadow-inner"
                      >
                        {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="space-y-4">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-6">Target Budget (₹)</label>
                      <input 
                        type="number" required placeholder="Estimated price..." value={isoFormData.budget} onChange={(e) => setIsoFormData({...isoFormData, budget: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-[2rem] px-10 py-6 text-sm font-bold text-slate-950 focus:outline-none focus:border-blue-600 focus:bg-white transition-all shadow-inner" 
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-6">In-Search-Of Keywords</label>
                    <input 
                      type="text" required placeholder="e.g. Scientific Calculator, Graphing Board..." value={isoFormData.keywords} onChange={(e) => setIsoFormData({...isoFormData, keywords: e.target.value})}
                      className="w-full bg-white border border-slate-100 rounded-[2rem] px-10 py-6 text-sm font-bold text-slate-950 focus:outline-none focus:border-blue-600 focus:shadow-2xl transition-all shadow-xl shadow-slate-200/40" 
                    />
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-6">Mission Description</label>
                    <textarea 
                      rows={4} required placeholder="Detail the specific requirements for this trade..." value={isoFormData.description} onChange={(e) => setIsoFormData({...isoFormData, description: e.target.value})}
                      className="w-full bg-white border border-slate-100 rounded-[2.5rem] p-10 text-sm font-bold text-slate-950 focus:outline-none focus:border-blue-600 focus:shadow-2xl transition-all shadow-xl shadow-slate-200/40 no-scrollbar"
                    />
                  </div>

                  <motion.button 
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
                    disabled={submitting}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-6 rounded-full shadow-3xl shadow-blue-600/30 transition-all uppercase tracking-[0.4em] text-[10px] border-t border-white/20 mt-6 flex items-center justify-center gap-3"
                   >
                     {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Broadcasting...</> : "Broadcast Market Demand"}
                  </motion.button>
               </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ChatModal 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        iso_id={selectedIso?.id} 
        sellerId={selectedIso?.requester_id}
        itemTitle={`ISO: ${selectedIso?.keywords}`} 
      />
    </div>
  )
}

export default ReverseMarket
