import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

const NotificationContext = createContext({})

/**
 * GLOBAL SIGNAL HUB (v1.1.0)
 * Optimized for High-Volume Marketplace Communication.
 */
export const NotificationProvider = ({ children }) => {
  const { user } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifications, setNotifications] = useState([])

  // 1. EFFICIENT SIGNAL BUFFER: Use Relational Join for 100% Identity Stability
  const fetchNotifications = async () => {
    if (!user) return
    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          id, 
          content, 
          created_at, 
          chat_id,
          sender:users!messages_sender_id_fkey(name),
          chats!inner(
            id,
            item:items(title),
            iso:iso_requests(keywords)
          )
        `)
        .eq('is_read', false)
        .neq('sender_id', user.id)
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`, { foreignTable: 'chats' })
        .order('created_at', { ascending: false })
        .limit(10)

      if (!error) {
        setNotifications(data || [])
        setUnreadCount(data?.length || 0)
      }
    } catch (err) { console.error("Signal Sync Error:", err) }
  }

  const markAsRead = async (chatId) => {
    if (!user) return
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('chat_id', chatId)
      .neq('sender_id', user.id)
    
    if (!error) fetchNotifications()
  }

  useEffect(() => {
    if (!user) return
    fetchNotifications()

    // 2. REAL-TIME TELEPATHY: Listen for any new transmission in the ecosystem
    const channel = supabase
      .channel('global-notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
          if (payload.new.sender_id !== user.id) fetchNotifications()
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages' }, () => {
          fetchNotifications()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [user])

  return (
    <NotificationContext.Provider value={{ unreadCount, notifications, refreshUnread: fetchNotifications, markAsRead }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotification = () => useContext(NotificationContext)
