import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Image as ImageIcon, Video, Plus, Eye, Filter, Trash, Sparkles } from 'lucide-react';
import { GalleryItem, User } from '../types';

interface GalleryViewProps {
  galleryItems: GalleryItem[];
  currentUser: User | null;
  onAddItem: (item: GalleryItem) => void;
  onDeleteItem?: (id: string) => void;
}

export default function GalleryView({ galleryItems, currentUser, onAddItem, onDeleteItem }: GalleryViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [zoomImage, setZoomImage] = useState<GalleryItem | null>(null);

  // New item form state
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState<'Screenshots' | 'Highlights' | 'Celebrations' | 'Player Photos'>('Screenshots');
  const [newType, setNewType] = useState<'image' | 'video'>('image');

  const categories = ['All', 'Screenshots', 'Highlights', 'Celebrations', 'Player Photos'];

  const filteredItems = selectedCategory === 'All' 
    ? galleryItems 
    : galleryItems.filter(item => item.category === selectedCategory);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newUrl) return;

    const newItem: GalleryItem = {
      id: `gal-${Date.now()}`,
      title: newTitle,
      url: newUrl,
      type: newType,
      category: newCategory
    };

    onAddItem(newItem);
    setNewTitle('');
    setNewUrl('');
    setShowUploadModal(false);
  };

  // Quick preset screenshots for testing upload
  const presets = [
    { title: "Epic Overhead Volley", url: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&w=600&q=80" },
    { title: "Nail-Biting Penalty Shootout", url: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80" },
    { title: "Champion Squad", url: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80" },
  ];

  return (
    <div className="space-y-8">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <ImageIcon className="text-blue-400" /> GALLERY & HIGHLIGHTS
          </h2>
          <p className="text-slate-400 text-sm">
            Screenshots, highlights, and memories from the GOE Championship.
          </p>
        </div>

        {currentUser && (
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-blue-500/15"
          >
            <Plus className="w-4 h-4" /> Upload Media
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2 pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all cursor-pointer border ${
              selectedCategory === cat 
                ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/15' 
                : 'bg-blue-950/40 border-blue-500/5 text-slate-300 hover:bg-blue-900/20'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="glass-card rounded-2xl overflow-hidden border border-blue-500/10 group relative flex flex-col justify-between"
            >
              {/* Media Container */}
              <div className="relative overflow-hidden aspect-video bg-blue-950/50 flex items-center justify-center">
                <img 
                  src={item.url} 
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                
                {/* Media Icon Badge */}
                <div className="absolute top-3 left-3 px-2.5 py-1 bg-slate-950/80 text-[10px] font-bold text-blue-300 rounded-lg border border-blue-500/20 uppercase tracking-widest flex items-center gap-1">
                  {item.type === 'video' ? <Video className="w-3 h-3 text-red-400" /> : <ImageIcon className="w-3 h-3 text-blue-400" />}
                  {item.category}
                </div>

                {/* Hover Quick Zoom View */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-slate-950/40">
                  <button
                    onClick={() => setZoomImage(item)}
                    className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-500 transition-all transform hover:scale-110 cursor-pointer shadow-lg shadow-blue-500/30"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Detail block */}
              <div className="p-4 flex justify-between items-center bg-blue-950/20">
                <div>
                  <h4 className="text-white font-bold text-sm line-clamp-1">{item.title}</h4>
                  <span className="text-[10px] text-slate-400">Category: {item.category}</span>
                </div>

                {currentUser?.role === 'admin' && onDeleteItem && (
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-all cursor-pointer"
                    title="Delete post"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredItems.length === 0 && (
        <div className="glass-card p-12 text-center rounded-2xl border border-blue-500/10">
          <ImageIcon className="w-12 h-12 text-slate-500 mx-auto mb-2" />
          <p className="text-slate-400">No media uploaded in this category yet.</p>
        </div>
      )}

      {/* Image zoom popup */}
      <AnimatePresence>
        {zoomImage && (
          <div className="fixed inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-4xl w-full bg-slate-900 border border-blue-500/20 rounded-2xl overflow-hidden shadow-2xl"
            >
              <img 
                src={zoomImage.url} 
                alt={zoomImage.title}
                referrerPolicy="no-referrer"
                className="w-full aspect-video object-contain bg-black"
              />
              <div className="p-4 bg-slate-950 border-t border-blue-500/10 flex justify-between items-center">
                <div>
                  <span className="text-xs text-blue-400 font-bold uppercase tracking-widest">{zoomImage.category}</span>
                  <h3 className="text-lg font-bold text-white mt-0.5">{zoomImage.title}</h3>
                </div>
                <button
                  onClick={() => setZoomImage(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-sm cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upload Dialog Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="bg-slate-900 border border-blue-500/20 rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl"
            >
              <div className="flex justify-between items-center border-b border-blue-500/10 pb-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="text-blue-400 w-5 h-5" /> Upload Tournament Media
                </h3>
                <button 
                  onClick={() => setShowUploadModal(false)}
                  className="text-slate-400 hover:text-white font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. My 4-0 Friendly Match Victory!"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1">Image URL</label>
                  <input
                    type="url"
                    required
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    <span className="text-[10px] text-slate-400 mr-2">Or select a preset for testing:</span>
                    {presets.map((preset, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => {
                          setNewTitle(preset.title);
                          setNewUrl(preset.url);
                        }}
                        className="text-[10px] bg-blue-900/30 text-blue-300 px-2 py-0.5 rounded border border-blue-500/10 hover:bg-blue-500/20 cursor-pointer"
                      >
                        Preset {pIdx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value as any)}
                      className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="Screenshots">Screenshots</option>
                      <option value="Highlights">Highlights</option>
                      <option value="Celebrations">Celebrations</option>
                      <option value="Player Photos">Player Photos</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1">Media Type</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as any)}
                      className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="image">Image / Graphic</option>
                      <option value="video">Video Clip</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
                    className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-sm transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition-all cursor-pointer shadow-lg shadow-blue-500/20"
                  >
                    Submit Media
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
