import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, Plus, DollarSign, Tag, FileText, Package, CheckCircle2, Loader2, Info, ChevronRight, Image as ImageIcon, Camera, Clock, ShieldCheck, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const CreateListingModal = ({ isOpen, onClose, onRefresh }) => {
  const { user } = useAuth()
  const fileInputRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    price: '',
    description: '',
    category: 'Electronics',
    is_rental: false,
    rental_period: 'day',
    is_moving_out: false,
    image_url: ''
  })

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const localPreview = URL.createObjectURL(file)
      setPreviewUrl(localPreview)
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `${user.id}/${fileName}`
      const { error } = await supabase.storage.from('item-images').upload(filePath, file)
      if (error) throw error
      const { data: { publicUrl } } = supabase.storage.from('item-images').getPublicUrl(filePath)
      setFormData(prev => ({ ...prev, image_url: publicUrl }))
    } catch (err) {
      alert("Error: Ensure your 'item-images' bucket is set to Public.")
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.image_url) return alert("Please upload a photo first!")
    setLoading(true)
    try {
      const { error } = await supabase.from('items').insert([{
        ...formData,
        price: parseFloat(formData.price),
        seller_id: user.id
      }])
      if (!error) {
        onRefresh(); onClose()
        setFormData({ title: '', price: '', description: '', category: 'Electronics', is_rental: false, rental_period: 'day', is_moving_out: false, image_url: '' })
        setPreviewUrl('')
      }
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/40 backdrop-blur-2xl" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} 
          className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.2)] overflow-hidden border border-slate-100 flex flex-col"
        >
          {/* Header Identity Hub */}
          <div className="flex items-center justify-between px-8 py-5 border-b border-slate-100 bg-white">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xl shadow-blue-600/20">
                   <Zap className="w-5 h-5" />
                </div>
                <div>
                   <h2 className="text-sm font-black text-slate-950 uppercase tracking-[0.2em] font-playfair leading-none">Launch Hub Listing</h2>
                   <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1 opacity-60 italic">Session: Verified Campus Hub</p>
                </div>
             </div>
             <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-slate-50 text-slate-400 hover:text-red-500 transition-all flex items-center justify-center border border-transparent hover:border-slate-200">
                <X className="w-5 h-5" />
             </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-100">
             
             {/* Left: Product Showcase Hub */}
             <div className="md:w-72 p-10 bg-slate-50/50 flex flex-col">
                <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-6 block leading-none ml-1">Asset View</label>
                <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
                <div 
                  onClick={() => fileInputRef.current.click()}
                  className="relative aspect-square rounded-[2rem] bg-white border-2 border-dashed border-slate-200 hover:border-blue-600/40 hover:bg-blue-50/20 transition-all cursor-pointer overflow-hidden group shadow-xl flex flex-col items-center justify-center p-6 text-center mb-8"
                >
                   {previewUrl ? (
                     <div className="absolute inset-0">
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                           <div className="px-4 py-2 bg-white rounded-full text-[9px] font-black uppercase tracking-widest shadow-2xl">Swap Asset</div>
                        </div>
                     </div>
                   ) : (
                     <div className="space-y-4">
                        <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto group-hover:scale-110 transition-transform shadow-inner">
                           {uploading ? <Loader2 className="w-6 h-6 text-blue-600 animate-spin" /> : <Camera className="w-6 h-6" />}
                        </div>
                        <div>
                           <p className="text-[10px] font-black text-slate-950 uppercase leading-none tracking-tight">Capture Image</p>
                           <p className="text-[8px] text-slate-400 mt-2 uppercase font-bold tracking-[0.2em] opacity-80">PNG / JPG Hub</p>
                        </div>
                     </div>
                   )}
                </div>

                <div className="mt-auto p-5 bg-white/80 border border-slate-200/50 rounded-3xl shadow-sm flex items-start gap-4">
                   <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                   </div>
                   <div>
                      <h4 className="text-[9px] font-black text-slate-950 uppercase tracking-widest leading-none mb-1.5 pt-1">Safety Lock</h4>
                      <p className="text-[8px] font-bold text-slate-400 leading-relaxed uppercase tracking-widest opacity-80">Verified Asset Hosting Protocol Enabled.</p>
                   </div>
                </div>
             </div>

             {/* Right: Data Intelligence Hub */}
             <div className="flex-1 p-10 flex flex-col">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-8">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2 leading-none">Hub Listing Name</label>
                      <input required type="text" placeholder="e.g. Mechanical Keyboard" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-xs font-bold text-slate-950 focus:outline-none focus:bg-white focus:border-blue-600 focus:shadow-2xl transition-all shadow-inner" />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2 leading-none">Trade Value (₹)</label>
                      <div className="relative group">
                         <input required type="number" placeholder="0.00" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-6 py-4 text-xs font-black text-slate-950 focus:outline-none focus:bg-white focus:border-blue-600 focus:shadow-2xl transition-all shadow-inner" />
                         <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-slate-400 group-focus-within:text-blue-600 transition-colors leading-none">₹</span>
                      </div>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2 leading-none">Hub Sector</label>
                      <div className="relative">
                         <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-xs font-bold text-slate-950 focus:outline-none appearance-none focus:bg-white focus:border-blue-600 focus:shadow-2xl transition-all shadow-inner">
                            <option>Electronics</option><option>Books</option><option>Clothing</option><option>Movie Tickets</option><option>Midnight Snacks</option><option>Dorm</option><option>Rentals</option>
                         </select>
                         <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 rotate-90" />
                      </div>
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2 leading-none">Specifications</label>
                      <textarea required rows="1" placeholder="Brief details..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-xs font-medium text-slate-950 focus:outline-none focus:bg-white focus:border-blue-600 focus:shadow-2xl transition-all shadow-inner resize-none" />
                   </div>
                </div>

                {/* Refined Dock: Status Command Center */}
                <div className="mt-auto space-y-6">
                   <div className="flex flex-wrap items-center gap-6 p-2">
                      <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 px-5 py-3 rounded-2xl transition-all hover:border-blue-200">
                         <span className="text-[9px] font-black text-slate-950 uppercase tracking-[0.2em] leading-none">Rent Hub?</span>
                         <button type="button" onClick={() => setFormData({...formData, is_rental: !formData.is_rental})} className={`w-10 h-6 rounded-full transition-all relative ${formData.is_rental ? 'bg-blue-600 shadow-lg shadow-blue-600/30' : 'bg-slate-300 shadow-inner'}`}>
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${formData.is_rental ? 'left-5' : 'left-1'}`} />
                         </button>
                         {formData.is_rental && (
                            <div className="flex items-center gap-3 ml-2 border-l border-slate-200 pl-4">
                               <span className="text-[8px] font-black text-blue-600 uppercase tracking-widest">Per:</span>
                               <select value={formData.rental_period} onChange={(e) => setFormData({...formData, rental_period: e.target.value})} className="bg-transparent text-[8px] font-black text-slate-950 focus:outline-none uppercase tracking-widest cursor-pointer">
                                  <option value="day">Day</option><option value="week">Week</option><option value="month">Month</option>
                               </select>
                            </div>
                         )}
                      </div>

                      <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 px-5 py-3 rounded-2xl transition-all hover:border-blue-200">
                         <span className="text-[9px] font-black text-slate-950 uppercase tracking-[0.2em] leading-none">Moving Out?</span>
                         <button type="button" onClick={() => setFormData({...formData, is_moving_out: !formData.is_moving_out})} className={`w-10 h-6 rounded-full transition-all relative ${formData.is_moving_out ? 'bg-blue-600 shadow-lg shadow-blue-600/30' : 'bg-slate-300 shadow-inner'}`}>
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-md ${formData.is_moving_out ? 'left-5' : 'left-1'}`} />
                         </button>
                      </div>
                   </div>

                   <button 
                    disabled={loading || uploading}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-2xl shadow-3xl shadow-blue-600/20 transition-all uppercase tracking-[0.3em] text-[10px] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-4 border-t border-white/20"
                   >
                     {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                     Launch Hub Broadcast Listing
                   </button>
                </div>
             </div>
          </form>

          <div className="px-10 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
             <div className="flex items-center gap-2 text-[8px] font-black text-slate-400 uppercase tracking-widest opacity-60">
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse shadow-lg shadow-blue-600/40" /> Verified Market Transmission Protocol
             </div>
             <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Protocol v5.2.1-SRM</p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

export default CreateListingModal
