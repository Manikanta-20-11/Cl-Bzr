import { Link, useNavigate } from 'react-router-dom'
import { Search, ShoppingBag, User, LogOut, Bell, Plus, Filter, Navigation, History, Star, DollarSign, ChevronRight, Menu, X, MessageCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useSearch } from '../context/SearchContext'
import { useNotification } from '../context/NotificationContext'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import logoImg from '../assets/logo.png'
import ChatModal from './ChatModal'

const Navbar = ({ onSellClick }) => {
  const { user, signOut } = useAuth()
  const { searchTerm, setSearchTerm, minPrice, setMinPrice, maxPrice, setMaxPrice, sortBy, setSortBy } = useSearch()
  const { unreadCount, notifications, refreshUnread, markAsRead } = useNotification()
  const [isScrolled, setIsScrolled] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  
  const [selectedNotifChat, setSelectedNotifChat] = useState(null)
  const [isGlobalChatOpen, setIsGlobalChatOpen] = useState(false)
  
  const notifRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications)
    if (!showNotifications) refreshUnread()
  }

  const handleNotifClick = (msg) => {
    markAsRead(msg.chat_id)
    setSelectedNotifChat({
      id: msg.chat_id,
      item_id: msg.chats?.item?.id,
      iso_id: msg.chats?.iso?.id,
      item: msg.chats?.item || { title: `ISO: ${msg.chats?.iso?.keywords}` }
    })
    setIsGlobalChatOpen(true)
    setShowNotifications(false)
  }

  return (
    <>
    <nav className={`fixed top-0 inset-x-0 z-[100] transition-all duration-300 ${isScrolled ? 'bg-white/80 backdrop-blur-2xl border-b border-slate-200 shadow-xl' : 'bg-transparent'}`}>
      <div className="max-w-[1600px] mx-auto px-4 md:px-10 py-3.5 flex items-center justify-between gap-3 md:gap-6">
        
        {/* Left: Brand Identity Hub */}
        <Link to="/" className="flex items-center gap-2 md:gap-3.5 group shrink-0">
          <div className="w-9 h-9 md:w-10 md:h-10 bg-white rounded-full flex items-center justify-center shadow-lg border border-slate-100 group-hover:scale-105 transition-transform overflow-hidden p-0.5">
             <img src={logoImg} alt="logo" className="w-full h-full object-contain" />
          </div>
          <div className="hidden lg:block">
             <h1 className="text-lg font-black tracking-tighter leading-none mb-0.5 text-slate-950 font-playfair uppercase">CLG-<span className="text-blue-600">BZR</span></h1>
             <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none opacity-80">Market Hub</p>
          </div>
        </Link>

        <div className="flex-1 max-w-2xl flex items-center gap-2 md:gap-4 min-w-0">
           <div className="relative flex-1 group">
              <div className="absolute left-3 md:left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                 <Search className="w-4 h-4 md:w-5 md:h-5" />
              </div>
              <input 
                type="text" 
                placeholder="Find textbook..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-100 border border-slate-200 rounded-full pl-10 md:pl-14 pr-12 md:pr-32 py-2.5 md:py-3.5 text-[10px] md:text-xs font-bold text-slate-950 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-600/40 transition-all shadow-inner"
              />
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className={`absolute right-1.5 md:right-2.5 top-1/2 -translate-y-1/2 px-2 md:px-4 py-1.5 rounded-full transition-all flex items-center gap-2 border ${showFilters ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 shadow-sm'}`}
              >
                 <Filter className="w-3.5 h-3.5" />
                 <span className="text-[8px] font-black uppercase tracking-widest hidden lg:inline">Filters</span>
              </button>

              {/* Advanced Filters Overlay */}
              <AnimatePresence>
                {showFilters && (
                  <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 15 }} className="absolute top-full mt-4 left-0 right-0 p-6 bg-white border border-slate-200 rounded-[2.5rem] shadow-3xl z-[120]">
                     <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-3">
                           <label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">Budget Range</label>
                           <div className="flex items-center gap-3">
                              <input type="number" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-950 font-bold text-xs focus:outline-none" />
                              <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-950 font-bold text-xs focus:outline-none" />
                           </div>
                        </div>
                        <div className="space-y-3">
                           <label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 ml-2">Market Sort</label>
                           <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-950 font-bold text-xs focus:outline-none appearance-none">
                              <option value="newest">Recent Postings</option>
                              <option value="price_low">Bargains First</option>
                              <option value="price_high">Top-Tier Goods</option>
                           </select>
                        </div>
                     </div>
                  </motion.div>
                )}
              </AnimatePresence>
           </div>

           {/* Functional Notification Hub */}
           <div className="relative" ref={notifRef}>
              <button 
                onClick={toggleNotifications}
                className={`w-9 h-9 md:w-11 md:h-11 rounded-full flex items-center justify-center transition-all ${showNotifications ? 'bg-blue-600 text-white shadow-xl rotate-12' : 'bg-slate-100 text-slate-400 hover:text-blue-600 hover:bg-white border border-slate-200 shadow-inner'}`}
              >
                 <Bell className="w-4 h-4 md:w-5 md:h-5" />
                 {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 md:w-5 md:h-5 bg-blue-600 rounded-full border-2 border-white text-[7px] md:text-[8px] font-black text-white flex items-center justify-center shadow-lg">{unreadCount}</span>}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div initial={{ opacity: 0, scale: 0.9, y: 15 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 15 }} className="absolute top-full right-0 mt-4 w-72 md:w-80 bg-white border border-slate-200 rounded-[2.5rem] shadow-3xl overflow-hidden z-[130]">
                     <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-950">Signals Hub</span>
                        <div className="flex items-center gap-2 px-2.5 py-1 bg-blue-600 text-white rounded-full text-[8px] font-black uppercase shadow-lg shadow-blue-600/20">{unreadCount} New</div>
                     </div>
                     <div className="max-h-[70vh] md:max-h-80 overflow-y-auto p-4 space-y-3 no-scrollbar">
                        {notifications.length === 0 ? (
                           <div className="py-16 text-center opacity-30">
                              <Bell className="w-10 h-10 mx-auto mb-4 text-slate-300" />
                              <p className="text-[9px] font-black uppercase tracking-[0.3em]">Zero Active Signals</p>
                           </div>
                        ) : (
                           notifications.map(n => (
                             <div 
                               key={n.id} 
                               onClick={() => handleNotifClick(n)} 
                               className="p-3.5 bg-white border border-slate-100 rounded-[1.25rem] flex items-start gap-4 hover:border-blue-600/20 hover:bg-blue-50/20 transition-all cursor-pointer group shadow-sm hover:shadow-md"
                             >
                                <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform shrink-0">
                                   <MessageCircle className="w-4.5 h-4.5 text-blue-600" />
                                </div>
                                <div className="min-w-0 flex-1">
                                   <div className="flex items-center justify-between mb-0.5">
                                      <p className="text-[10px] font-black text-slate-950 uppercase tracking-tight truncate max-w-[100px]">{n.sender?.name || 'Student'}</p>
                                      <p className="text-[7px] font-bold text-slate-400 font-mono">{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                   </div>
                                   <p className="text-[8px] font-black text-blue-500 uppercase tracking-widest mb-1.5 opacity-80 truncate">{n.chats?.item?.title || n.chats?.iso?.keywords || 'Market Inquiry'}</p>
                                   <p className="text-[9px] font-medium text-slate-500 leading-snug line-clamp-2 italic italic italic italic">"{n.content}"</p>
                                </div>
                             </div>
                           ))
                        )}
                     </div>
                  </motion.div>
                )}
              </AnimatePresence>
           </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4 shrink-0">
           <div className="flex items-center gap-4">
              <Link to="/reverse-market" className="hidden md:flex items-center gap-2.5 px-6 py-3 rounded-full bg-blue-600 text-white shadow-lg transition-all font-black text-[9px] uppercase tracking-widest active:scale-95 border-t border-white/20">
                 <Navigation className="w-3.5 h-3.5" />
                 Market ISO
              </Link>
              
              {user ? (
                <>
                  <Link to="/profile" className="hidden md:flex items-center gap-3 p-0.5 pr-4 rounded-full bg-slate-50 hover:bg-white transition-all border border-slate-100 hover:border-blue-600/20 shadow-inner group/id">
                    <div className="w-9 h-9 rounded-full overflow-hidden border border-white shadow-xl group-hover:scale-105 transition-transform bg-slate-200 relative">
                        <img src={user.user_metadata?.avatar_url} alt="profile" className="w-full h-full object-cover" />
                        {!user.user_metadata?.avatar_url && <User className="absolute inset-0 m-auto text-slate-400 w-4 h-4" />}
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-950 uppercase group-hover/id:text-blue-600 transition-colors leading-none truncate max-w-[80px]">{user.user_metadata?.name?.split(' ')[0] || user.email?.split('@')[0]}</p>
                    </div>
                  </Link>
                  <button onClick={signOut} className="hidden md:flex w-10 h-10 rounded-full bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all shadow-inner border border-slate-100 items-center justify-center active:scale-95">
                     <LogOut className="w-4.5 h-4.5" />
                  </button>
                  <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden w-9 h-9 bg-slate-950 text-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                     <Menu className="w-4.5 h-4.5" />
                  </button>
                </>
              ) : (
                <Link to="/auth" className="bg-slate-950 text-white px-5 md:px-8 py-2 md:py-3.5 rounded-full font-black text-[8px] md:text-[9px] uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all">
                   Join
                </Link>
              )}
           </div>
        </div>
      </div>
    </nav>

    {/* Mobile Navigation Drawer */}
    <AnimatePresence>
      {isMobileMenuOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMobileMenuOpen(false)} className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-[200]" />
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed right-0 top-0 bottom-0 w-72 bg-white z-[210] shadow-2xl flex flex-col p-8">
             <div className="flex items-center justify-between mb-10">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Hub Menu</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400"><X className="w-5 h-5"/></button>
             </div>

             <div className="flex flex-col gap-4">
                <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 group">
                   <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg border border-slate-200">
                      <User className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors"/>
                   </div>
                   <div>
                      <p className="text-[12px] font-black uppercase text-slate-900">Manage Profile</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Asset Manager</p>
                   </div>
                </Link>

                <Link to="/reverse-market" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 p-4 rounded-2xl bg-blue-50 border border-blue-100 group">
                   <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg border border-blue-200 text-blue-600">
                      <Navigation className="w-5 h-5"/>
                   </div>
                   <div>
                      <p className="text-[12px] font-black uppercase text-blue-600">Market ISO</p>
                      <p className="text-[8px] font-bold text-blue-300 uppercase tracking-widest">Reverse Hub</p>
                   </div>
                </Link>

                <div className="mt-10 pt-10 border-t border-slate-100">
                   <button onClick={() => { signOut(); setIsMobileMenuOpen(false); }} className="w-full px-6 py-4 rounded-2xl bg-red-50 text-red-500 font-black text-[10px] uppercase tracking-widest flex items-center justify-between group">
                      Sign Out Hub <LogOut className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                   </button>
                </div>
             </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>

    <ChatModal 
       isOpen={isGlobalChatOpen}
       onClose={() => setIsGlobalChatOpen(false)}
       item_id={selectedNotifChat?.item_id}
       iso_id={selectedNotifChat?.iso_id}
       itemTitle={selectedNotifChat?.item?.title}
       chat_id={selectedNotifChat?.id}
    />
    </>
  )
}

export default Navbar
