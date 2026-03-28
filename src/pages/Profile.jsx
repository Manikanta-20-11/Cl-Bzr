import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Package, MessageCircle, Star, Settings, ExternalLink, Calendar, Trash2, CheckCircle2, ChevronRight, Zap, ShoppingBag, Eye, History, Clock, CheckCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import ChatModal from '../components/ChatModal'
import ItemDetailsModal from '../components/ItemDetailsModal'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.05 }
  }
}

const itemVariant = {
  hidden: { y: 20, opacity: 0, scale: 0.95 },
  show: { y: 0, opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 24 } }
}

const Profile = () => {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('products')
  const [itemSubTab, setItemSubTab] = useState('active')
  const [selectedItem, setSelectedItem] = useState(null)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [selectedForDetails, setSelectedForDetails] = useState(null)

  const fetchUserHub = async () => {
    setLoading(true)
    try {
      const { data: itemData } = await supabase.from('items').select('*').eq('seller_id', user.id).order('created_at', { ascending: false })
      if (itemData) setItems(itemData)
      const { data: chatData } = await supabase.from('chats').select('*, item:items(title, image_url)').or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`).order('updated_at', { ascending: false })
      if (chatData) setMessages(chatData)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (user) fetchUserHub() }, [user])

  const handleDeleteItem = async (id) => {
    if (!window.confirm("Broadcast Deletion Protocol: Are you sure you want to remove this asset?")) return
    const { error } = await supabase.from('items').delete().eq('id', id)
    if (!error) fetchUserHub()
  }

  const handleMarkAsSold = async (id) => {
    if (!window.confirm("Trade Finalization Protocol: Marking this asset as SOLD. Proceed?")) return
    const { error } = await supabase.from('items').update({ status: 'sold' }).eq('id', id)
    if (!error) fetchUserHub()
  }

  const filteredItems = items.filter(item => 
    itemSubTab === 'active' ? item.status !== 'sold' : item.status === 'sold'
  )

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-[1400px] mx-auto w-full px-6 md:px-10 pt-24 md:pt-28 pb-32 flex flex-col gap-10">
        
        {/* Animated Professional Profile Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.1)] border border-slate-100 flex flex-col md:flex-row items-center gap-8 md:gap-12 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none text-blue-600">
             <Star className="w-48 h-48 rotate-12" />
          </div>

          <div className="relative group">
            <motion.div 
              whileHover={{ rotate: 5, scale: 1.05 }}
              className="w-32 h-32 md:w-36 md:h-36 bg-gradient-to-tr from-slate-950 to-slate-800 rounded-full flex items-center justify-center text-4xl font-black text-white shadow-3xl shadow-slate-950/20 relative z-10 border-4 border-white"
            >
               {user?.name?.[0]}
               <div className="absolute -bottom-1 -right-1 w-8 h-8 md:w-10 md:h-10 bg-emerald-500 rounded-full border-4 border-white flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 text-white" />
               </div>
            </motion.div>
          </div>

          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-black text-slate-950 tracking-tighter uppercase font-playfair mb-4 flex items-center justify-center md:justify-start gap-4">
              {user?.name}
              <span className="text-[10px] font-black bg-blue-50 px-4 py-1.5 rounded-full text-blue-600 tracking-[0.2em] border border-blue-100 uppercase">Verified Identity</span>
            </h1>
            
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <motion.div whileHover={{ y: -2 }} className="flex items-center gap-3 bg-slate-50 border border-slate-100 px-5 py-2.5 rounded-2xl shadow-sm">
                 <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20"> <Star className="w-4 h-4" /> </div>
                 <div>
                    <p className="text-[10px] font-black text-slate-950 uppercase leading-none mb-1 tracking-widest">{user?.campus_cred || 0}</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest opacity-60">Hub Reputation</p>
                 </div>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} className="flex items-center gap-3 bg-slate-50 border border-slate-100 px-5 py-2.5 rounded-2xl shadow-sm">
                 <div className="w-8 h-8 rounded-xl bg-slate-950 flex items-center justify-center text-white shadow-lg shadow-slate-900/20"> <ShoppingBag className="w-4 h-4" /> </div>
                 <div>
                    <p className="text-[10px] font-black text-slate-950 uppercase leading-none mb-1 tracking-widest">{items.length}</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest opacity-60">Listings Hub</p>
                 </div>
              </motion.div>
            </div>
          </div>

          <motion.button 
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="px-10 py-4.5 bg-slate-950 hover:bg-black text-white rounded-full text-[10px] font-black uppercase tracking-widest transition-all shadow-3xl shadow-slate-950/20 active:scale-95 border-b-4 border-slate-900"
          >
             Account Security
          </motion.button>
        </motion.div>

        {/* Animated Tab Hub */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3 p-1.5 bg-white border border-slate-200 rounded-full w-fit shadow-sm">
            <motion.button 
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab('products')} 
              className={`px-8 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all ${activeTab === 'products' ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/30' : 'text-slate-400 hover:text-slate-950'}`}
            >
              Products
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab('communications')} 
              className={`px-8 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all ${activeTab === 'communications' ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/30' : 'text-slate-400 hover:text-slate-950'}`}
            >
              Communications
            </motion.button>
          </div>

          {activeTab === 'products' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit border border-slate-200 shadow-inner">
               <button 
                onClick={() => setItemSubTab('active')}
                className={`px-6 py-2.5 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${itemSubTab === 'active' ? 'bg-white text-blue-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 Active Assets ({items.filter(i => i.status !== 'sold').length})
               </button>
               <button 
                onClick={() => setItemSubTab('sold')}
                className={`px-6 py-2.5 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${itemSubTab === 'sold' ? 'bg-white text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 Trade History ({items.filter(i => i.status === 'sold').length})
               </button>
            </motion.div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'products' ? (
            <motion.div 
              key={`products-${itemSubTab}`}
              variants={container} initial="hidden" animate="show" exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
            >
              {filteredItems.map((item) => (
                <motion.div variants={itemVariant} layout key={item.id} className="group bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-xl transition-all hover:shadow-2xl hover:shadow-blue-600/5 relative">
                  <div className={`relative aspect-[16/10] overflow-hidden ${item.status === 'sold' ? 'grayscale opacity-70' : ''}`}>
                    <motion.img whileHover={{ scale: 1.05 }} transition={{ duration: 1.2 }} src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                    <div className="absolute top-4 right-4">
                       <span className={`px-4 py-1.5 rounded-full text-[8.5px] font-black uppercase tracking-widest shadow-2xl border-t border-white/20 ${item.status === 'sold' ? 'bg-slate-950 text-white' : 'bg-blue-600 text-white'}`}>
                          {item.status === 'sold' ? 'Fulfilled Asset' : 'Active Hub'}
                       </span>
                    </div>
                  </div>
                  <div className="p-7">
                    <div className="flex items-center justify-between mb-3">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.category}</p>
                       <p className={`text-xl font-black font-playfair tracking-tighter ${item.status === 'sold' ? 'text-slate-400 line-through' : 'text-slate-950'}`}>₹{item.price}</p>
                    </div>
                    <h3 className="text-sm font-bold text-slate-950 mb-6 truncate uppercase tracking-tight group-hover:text-blue-600 transition-colors uppercase">{item.title}</h3>
                    
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-3">
                        <motion.button whileTap={{ scale: 0.95 }} onClick={() => setSelectedForDetails(item)} className="flex-1 flex items-center justify-center gap-3 bg-slate-50 hover:bg-white py-4 rounded-xl text-[9px] font-black text-slate-600 uppercase tracking-widest transition-all border border-slate-200">
                          <Eye className="w-4 h-4 text-blue-600" /> Details
                        </motion.button>
                        <motion.button whileHover={{ backgroundColor: '#fef2f2', color: '#ef4444', borderColor: '#fee2e2' }} whileTap={{ scale: 0.9 }} onClick={() => handleDeleteItem(item.id)} className="w-12 h-12 flex items-center justify-center bg-white text-slate-300 rounded-xl transition-all border border-slate-200">
                          <Trash2 className="w-4.5 h-4.5" />
                        </motion.button>
                      </div>

                      {item.status !== 'sold' && (
                        <motion.button 
                          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                          onClick={() => handleMarkAsSold(item.id)}
                          className="w-full bg-slate-100 hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 py-3.5 rounded-xl text-[8.5px] font-black uppercase tracking-widest transition-all border border-slate-200 hover:border-emerald-100 flex items-center justify-center gap-3"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Finalize Trade
                        </motion.button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              {filteredItems.length === 0 && (
                <motion.div variants={itemVariant} className="col-span-full py-24 flex flex-col items-center justify-center text-center opacity-40">
                   <Package className="w-12 h-12 text-slate-300 mb-4" />
                   <h3 className="text-xl font-black text-slate-950 font-playfair uppercase tracking-tighter mb-2">Zero Sector Signal</h3>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No assets found in this identity sub-sector.</p>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="communications"
              variants={container} initial="hidden" animate="show" exit={{ opacity: 0, x: 20 }}
              className="col-span-full space-y-5"
            >
              {messages.map((chat) => (
                <motion.div 
                  variants={itemVariant} layout
                  key={chat.id} onClick={() => { setSelectedItem(chat.item); setIsChatOpen(true); }} 
                  className="p-6 bg-white border border-slate-100 rounded-[2.5rem] shadow-lg hover:shadow-2xl hover:shadow-blue-600/5 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 shadow-inner">
                      <img src={chat.item?.image_url} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-950 uppercase tracking-tight mb-1 group-hover:text-blue-600 transition-colors">{chat.item?.title}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-blue-600" /> 
                        Last Transmission: {new Date(chat.updated_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <motion.div whileHover={{ x: 5 }} className="bg-slate-50 p-4 rounded-full text-slate-300 group-hover:text-blue-600 transition-all border border-slate-100">
                    <ChevronRight className="w-6 h-6" />
                  </motion.div>
                </motion.div>
              ))}
              {messages.length === 0 && (
                <motion.div variants={itemVariant} className="col-span-full py-24 flex flex-col items-center justify-center text-center opacity-40">
                   <MessageCircle className="w-12 h-12 text-slate-300 mb-4" />
                   <h3 className="text-xl font-black text-slate-950 font-playfair uppercase tracking-tighter mb-2">Zero Transmission Data</h3>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No trade inquiries found in your session hub.</p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} item_id={selectedItem?.id} item_title={selectedItem?.title} />
      <ItemDetailsModal isOpen={!!selectedForDetails} onClose={() => setSelectedForDetails(null)} item={selectedForDetails} />
    </div>
  )
}

export default Profile
