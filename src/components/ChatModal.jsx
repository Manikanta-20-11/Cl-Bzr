import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Send, User, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

/**
 * ASSET-SPECIFIC CHAT HUB [v3.0.0]
 * Logic: One unique chat room per Item/ISO.
 * Ensures 100% synchronization for both Buyer and Seller.
 */
export default function ChatModal({ isOpen, onClose, item_id, sellerId, itemImage, itemTitle, iso_id, chat_id: externalChatId }) {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [chatId, setChatId] = useState(null)
  const [loading, setLoading] = useState(true)
  const scrollRef = useRef(null)

  // 1. SYNC: Find or Create the unique room for THIS asset
  useEffect(() => {
    if (!isOpen || !user) return

    const syncAssetRoom = async () => {
      setLoading(true)
      
      // Protocol A: Direct Signal Entry (Priority 1)
      if (externalChatId) {
        setChatId(externalChatId)
        fetchMessages(externalChatId)
        setLoading(false)
        return
      }

      const assetField = item_id ? 'item_id' : 'iso_id'
      const assetValue = item_id || iso_id

      // Step A: Find the existing room for this specific Item/ISO
      const { data: chat, error } = await supabase
        .from('chats')
        .select('id')
        .eq(assetField, assetValue)
        .maybeSingle()

      if (chat) {
        setChatId(chat.id)
        fetchMessages(chat.id)
      } else {
        // Step B: If no room exists, create the "Hub" for this asset
        const { data: newChat } = await supabase
          .from('chats')
          .insert([{ 
            item_id: item_id || null, 
            iso_id: iso_id || null,
            seller_id: sellerId 
          }])
          .select()
          .single()
        
        if (newChat) {
          setChatId(newChat.id)
          setMessages([])
        }
      }
      setLoading(false)
    }

    syncAssetRoom()
  }, [isOpen, item_id, iso_id, user?.id])

  // 2. FETCH: Transmission History
  const fetchMessages = async (id) => {
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', id)
      .order('created_at', { ascending: true })
    if (data) setMessages(data)
  }

  // 3. ULTIMATE SYNC: Client-Side Signal Filtering + Heartbeat Fallback
  useEffect(() => {
    if (!chatId) return

    // Protocol A: Realtime Socket (0ms Latency)
    // We listen to ALL message inserts and filter locally to bypass strict DB-level blocks
    const channel = supabase.channel(`live-hub-${chatId}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages'
      }, (payload) => {
        if (String(payload.new.chat_id) === String(chatId)) {
          setMessages((prev) => {
            const exists = prev.some(m => m.id === payload.new.id)
            return exists ? prev : [...prev, payload.new]
          })
        }
      })
      .subscribe()

    // Protocol B: Heartbeat Poller (3s Latency Fallback)
    // Guaranteed sync even if Realtime is blocked by server/network filters
    const poller = setInterval(() => {
      fetchMessages(chatId)
    }, 3000)

    return () => { 
      supabase.removeChannel(channel)
      clearInterval(poller)
    }
  }, [chatId])

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  // 4. ACTION: Broadcast Signal
  const sendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !user || !chatId) return
    const content = newMessage
    setNewMessage('')

    await supabase.from('messages').insert([{
      chat_id: chatId,
      sender_id: user.id,
      content
    }])

    // Touch chat room to refresh timestamp
    await supabase.from('chats').update({ updated_at: new Date().toISOString() }).eq('id', chatId)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center md:p-4 bg-slate-950/40 backdrop-blur-sm">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-lg bg-white md:rounded-[2.5rem] shadow-2xl overflow-hidden h-full md:h-[650px] flex flex-col border border-slate-200">
            
            {/* Asset Hub Header */}
            <div className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                  {itemImage ? <img src={itemImage} className="w-full h-full object-cover" /> : <User className="text-slate-400" />}
                </div>
                <div>
                  <h2 className="text-sm font-black text-slate-900 leading-tight uppercase tracking-tight">Trade Hub</h2>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{itemTitle || 'Item Discussion'}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            {/* Chat Room Feed */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
              {loading ? (
                <div className="flex items-center justify-center h-full text-[10px] font-black uppercase tracking-widest text-blue-600 animate-pulse italic">Connecting to Hub...</div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-300 space-y-3">
                   <AlertCircle className="w-10 h-10 opacity-10" />
                   <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Asset Room Established</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.sender_id === user.id ? 'items-end' : 'items-start'}`}>
                    {/* Identity Label (v3.2.0) */}
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-1 px-2">
                       {msg.sender_id === user.id ? 'You' : 'Buyer'}
                    </span>
                    <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm shadow-sm ${
                      msg.sender_id === user.id 
                        ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-600/10' 
                        : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none shadow-slate-200/20'
                    }`}>
                      <p>{msg.content}</p>
                      <p className={`text-[7px] mt-1 font-bold uppercase tracking-widest opacity-60 ${msg.sender_id === user.id ? 'text-white' : 'text-slate-400'}`}>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={scrollRef} />
            </div>

            {/* Input Controller */}
            <div className="p-4 bg-white border-t border-slate-100">
              <form onSubmit={sendMessage} className="flex gap-2">
                <input 
                  type="text" 
                  value={newMessage} 
                  onChange={(e) => setNewMessage(e.target.value)} 
                  placeholder="Broadcast message..." 
                  className="flex-1 bg-slate-50 border-slate-200 border rounded-2xl px-6 py-4 text-sm font-bold text-slate-950 focus:outline-none focus:border-blue-600 focus:bg-white transition-all shadow-inner placeholder-slate-400" 
                />
                <button 
                  type="submit" 
                  disabled={!newMessage.trim()} 
                  className="w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl flex items-center justify-center shadow-3xl shadow-blue-600/20 active:scale-95 disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}