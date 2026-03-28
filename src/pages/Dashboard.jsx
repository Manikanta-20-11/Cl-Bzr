import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Package, Laptop, Book, Shirt, Home, Key, Clock, MessageCircle, Info, Star, ChevronRight, Eye, Plus, ShoppingBag, CalendarRange, Zap, MessageSquareText, Ticket, Cookie } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useSearch } from '../context/SearchContext'
import Navbar from '../components/Navbar'
import CreateListingModal from '../components/CreateListingModal'
import TermsModal from '../components/TermsModal'
import ChatModal from '../components/ChatModal'
import ItemDetailsModal from '../components/ItemDetailsModal'
import { Link } from 'react-router-dom'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.05 }
  }
}

const itemCard = {
  hidden: { y: 20, opacity: 0, scale: 0.95 },
  show: { y: 0, opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
}

const Countdown = ({ createdAt }) => {
  const [timeLeft, setTimeLeft] = useState('')
  useEffect(() => {
    const calculateTime = () => {
      const created = new Date(createdAt).getTime()
      const expiry = created + (48 * 60 * 60 * 1000)
      const now = new Date().getTime()
      const diff = expiry - now
      if (diff <= 0) return 'Expired'
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      return `${hours}h ${minutes}m`
    }
    setTimeLeft(calculateTime())
    const timer = setInterval(() => setTimeLeft(calculateTime()), 60000)
    return () => clearInterval(timer)
  }, [createdAt])

  return (
    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-600/10 text-blue-600 text-[8px] font-black uppercase tracking-widest border border-blue-600/20 backdrop-blur-md shadow-lg shadow-blue-600/5">
      <Clock className="w-3 h-3" />
      {timeLeft}
    </motion.div>
  )
}

const Dashboard = () => {
  const { user } = useAuth()
  const { debouncedSearch, minPrice, maxPrice, sortBy, clearFilters } = useSearch()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('All')
  const [isListingModalOpen, setIsListingModalOpen] = useState(false)
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false)
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [selectedForDetails, setSelectedForDetails] = useState(null)
  const [isChatModalOpen, setIsChatModalOpen] = useState(false)

  const categories = [
    { name: 'All', icon: <Package className="w-3.5 h-3.5" /> },
    { name: 'Electronics', icon: <Laptop className="w-3.5 h-3.5" /> },
    { name: 'Books', icon: <Book className="w-3.5 h-3.5" /> },
    { name: 'Clothing', icon: <Shirt className="w-3.5 h-3.5" /> },
    { name: 'Movie Tickets', icon: <Ticket className="w-3.5 h-3.5" /> },
    { name: 'Midnight Snacks', icon: <Cookie className="w-3.5 h-3.5" /> },
    { name: 'Dorm', icon: <Home className="w-3.5 h-3.5" /> },
    { name: 'Rentals', icon: <Key className="w-3.5 h-3.5" /> }
  ]

  const categoryStyles = {
    'All': { bg: 'bg-slate-950', shadow: 'shadow-slate-500/40', text: 'text-white', badge: 'bg-slate-100 text-slate-600' },
    'Electronics': { bg: 'bg-blue-600', shadow: 'shadow-blue-500/50', text: 'text-white', badge: 'bg-blue-50 text-blue-600' },
    'Books': { bg: 'bg-emerald-600', shadow: 'shadow-emerald-500/50', text: 'text-white', badge: 'bg-emerald-50 text-emerald-600' },
    'Clothing': { bg: 'bg-orange-500', shadow: 'shadow-orange-500/40', text: 'text-white', badge: 'bg-orange-50 text-orange-600' },
    'Movie Tickets': { bg: 'bg-purple-600', shadow: 'shadow-purple-500/50', text: 'text-white', badge: 'bg-purple-50 text-purple-600' },
    'Midnight Snacks': { bg: 'bg-amber-500', shadow: 'shadow-amber-500/50', text: 'text-white', badge: 'bg-amber-50 text-amber-600' },
    'Dorm': { bg: 'bg-pink-500', shadow: 'shadow-pink-500/40', text: 'text-white', badge: 'bg-pink-50 text-pink-600' },
    'Rentals': { bg: 'bg-cyan-500', shadow: 'shadow-cyan-500/40', text: 'text-white', badge: 'bg-cyan-50 text-cyan-600' }
  }

  const getCategoryTheme = (cat) => categoryStyles[cat] || categoryStyles['All']

  const fetchItems = async () => {
    setLoading(true)
    try {
      let query = supabase.from('items').select('*, seller:users(name, campus_cred, id)').or('status.eq.active,status.is.null')
      if (activeCategory !== 'All') query = query.eq('category', activeCategory)
      if (debouncedSearch) query = query.or(`title.ilike.%${debouncedSearch}%,description.ilike.%${debouncedSearch}%`)
      if (minPrice) query = query.gte('price', parseFloat(minPrice))
      if (maxPrice) query = query.lte('price', parseFloat(maxPrice))
      if (sortBy === 'newest') query = query.order('created_at', { ascending: false })
      else if (sortBy === 'price_low') query = query.order('price', { ascending: true })
      else if (sortBy === 'price_high') query = query.order('price', { ascending: false })
      const { data, error } = await query
      if (!error) setItems(data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchItems() }, [activeCategory, debouncedSearch, minPrice, maxPrice, sortBy])

  const handleCreateListingClick = () => {
    if (hasAcceptedTerms) setIsListingModalOpen(true)
    else setIsTermsModalOpen(true)
  }

  const openChat = (item) => {
    setSelectedItem(item)
    setIsChatModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 flex flex-col font-sans">
      <Navbar onSellClick={handleCreateListingClick} />

      <main className="max-w-[1600px] mx-auto w-full px-4 md:px-10 pt-24 md:pt-32 pb-24 flex flex-col gap-6 md:gap-10">
        
        {/* Animated Category Hub */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="flex items-center gap-2.5 overflow-x-auto pb-6 no-scrollbar border-b border-slate-200 flex-nowrap cursor-grab active:cursor-grabbing"
        >
          {categories.map((cat) => (
            <motion.button
              key={cat.name}
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(cat.name)}
              className={`flex items-center gap-2.5 px-6 py-3.5 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all shrink-0 border border-transparent ${activeCategory === cat.name ? `${getCategoryTheme(cat.name).bg} ${getCategoryTheme(cat.name).text} shadow-2xl ${getCategoryTheme(cat.name).shadow} scale-105 border-white/20` : 'bg-white text-slate-500 hover:text-slate-950 hover:bg-slate-50 border-slate-100 shadow-sm'}`}
            >
              <span className={`transition-transform duration-500 ${activeCategory === cat.name ? 'scale-120 rotate-[360deg]' : 'opacity-60'}`}>{cat.icon}</span>
              {cat.name}
            </motion.button>
          ))}
        </motion.div>

        {/* Discovery Grid with Staggered Motion */}
        <AnimatePresence mode='wait'>
          {loading ? (
             <motion.div 
               key="skeleton-hub"
               initial={{ opacity: 0, y: 10 }} 
               animate={{ opacity: 1, y: 0 }} 
               exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2 } }} 
               className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8"
             >
               {[...Array(10)].map((_, i) => <div key={i} className="bg-white border border-slate-200 rounded-[2.5rem] animate-pulse aspect-[3/4]" />)}
             </motion.div>
          ) : (
            <motion.div 
              key={activeCategory + debouncedSearch}
              variants={container} 
              initial="hidden" 
              animate="show" 
              exit={{ opacity: 0, y: 10, transition: { duration: 0.2 } }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8 pb-40"
            >
              {items.length === 0 ? (
                <motion.div variants={itemCard} className="col-span-full py-32 flex flex-col items-center justify-center text-center">
                   <h3 className="text-4xl font-black text-slate-200 mb-4 tracking-tighter uppercase italic font-playfair">Zero Postings</h3>
                   <p className="text-slate-400 font-medium text-[10px] uppercase tracking-widest opacity-80">Sector Cleared. Broaden Hub Reach.</p>
                </motion.div>
              ) : (
                items.map((item) => (
                  <motion.div layout variants={itemCard} key={item.id} className="group studio-card rounded-[2.5rem] overflow-hidden flex flex-col relative transition-all border border-slate-100 bg-white shadow-xl hover:shadow-2xl hover:shadow-blue-600/5">
                    <div className="relative aspect-[16/11] overflow-hidden cursor-pointer" onClick={() => setSelectedForDetails(item)}>
                      <motion.img whileHover={{ scale: 1.08 }} transition={{ duration: 1.5 }} src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                      <div className="absolute top-4 right-4 z-20 flex flex-col items-end gap-2">
                         {item.is_moving_out && <Countdown createdAt={item.created_at} />}
                         {item.is_rental && (
                           <motion.div initial={{ x: 20 }} animate={{ x: 0 }} className="px-4 py-2 rounded-full bg-blue-600 text-white text-[7.5px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2 border-t border-white/20">
                             <CalendarRange className="w-3 h-3" /> Rental Hub
                           </motion.div>
                         )}
                      </div>
                    </div>

                    <div className="p-6 pt-5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between mb-4">
                        <span className="px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-600 text-[8px] font-black uppercase tracking-widest border border-blue-100">
                          {item.category}
                        </span>
                        <div className="text-xl font-black text-slate-950 tracking-tighter font-playfair">
                           ₹{item.price}{item.is_rental && <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 leading-none">/ {item.rental_period}</span>}
                        </div>
                      </div>

                      <h3 className="font-bold text-slate-950 text-sm leading-tight tracking-tight mb-2 uppercase group-hover:text-blue-600 transition-colors truncate">{item.title}</h3>
                      <p className="text-slate-500 text-[10px] line-clamp-2 mb-8 font-medium leading-relaxed opacity-95 h-7">
                        {item.description || "Verified Marketplace student-to-student posting."}
                      </p>

                      <div className="pt-6 border-t border-slate-100 mt-auto flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                           <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.9 }} onClick={() => setSelectedForDetails(item)} className="w-11 h-11 bg-slate-50 hover:bg-white rounded-full flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all border border-slate-200">
                              <Eye className="w-4.5 h-4.5" />
                           </motion.button>
                           <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.9 }} onClick={() => openChat(item)} className={`w-11 h-11 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 border-t border-white/20 ${item.seller_id === user?.id ? 'bg-slate-900 text-white shadow-slate-900/20' : 'bg-blue-600 text-white shadow-blue-600/20'}`}>
                              <MessageSquareText className="w-4.5 h-4.5" />
                           </motion.button>
                        </div>
                        <div className="flex items-center gap-3 min-w-0 flex-1 justify-end">
                           <p className="text-[9.5px] font-black text-slate-500 tracking-tight uppercase truncate italic">
                              {item.seller_id === user?.id ? "Owner" : item.seller?.name?.split(' ')[0]}
                           </p>
                           <div className="w-9 h-9 bg-gradient-to-tr from-slate-950 to-slate-800 rounded-full flex items-center justify-center text-[11px] font-black text-white border-2 border-white shadow-xl">
                              {item.seller?.name?.[0]}
                           </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Pulsing Persistent FAB */}
      <motion.button 
        animate={{ scale: [1, 1.05, 1], transition: { duration: 2, repeat: Infinity } }}
        whileHover={{ scale: 1.15, rotate: 10, transition: { duration: 0.2 } }}
        whileTap={{ scale: 0.9 }}
        onClick={handleCreateListingClick}
        className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-[100] w-14 h-14 md:w-16 md:h-16 bg-blue-600 hover:bg-blue-500 text-white rounded-full flex items-center justify-center shadow-3xl shadow-blue-900/40 group border-t border-white/20 transition-all"
      >
        <Plus className="w-7 h-7 md:w-8 md:h-8 group-hover:rotate-90 transition-transform duration-500" />
      </motion.button>

      <TermsModal isOpen={isTermsModalOpen} onAccept={() => { setHasAcceptedTerms(true); setIsTermsModalOpen(false); setIsListingModalOpen(true); }} onClose={() => setIsTermsModalOpen(false)} />
      <CreateListingModal isOpen={isListingModalOpen} onClose={() => setIsListingModalOpen(false)} onRefresh={fetchItems} />
      <ChatModal 
        isOpen={isChatModalOpen} 
        onClose={() => setIsChatModalOpen(false)} 
        item_id={selectedItem?.id} 
        sellerId={selectedItem?.seller_id}
        itemImage={selectedItem?.image_url}
        itemTitle={selectedItem?.title}
      />
      <ItemDetailsModal isOpen={!!selectedForDetails} onClose={() => setSelectedForDetails(null)} item={selectedForDetails} onChatOpen={openChat} />
    </div>
  )
}

export default Dashboard
