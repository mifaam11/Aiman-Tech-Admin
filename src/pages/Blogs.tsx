import React from 'react';
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  Edit2, 
  Trash2, 
  Eye, 
  CheckCircle,
  Clock,
  ChevronLeft,
  FileText,
  X as XIcon,
  Image as ImageIcon,
  Upload,
  Loader2
} from 'lucide-react';
import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { BlogPost } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Blogs: React.FC = () => {
  const { user, profile } = useAuth();
  const [posts, setPosts] = React.useState<BlogPost[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [editingPost, setEditingPost] = React.useState<Partial<BlogPost> | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const [thumbnailFile, setThumbnailFile] = React.useState<File | null>(null);
  const [uploading, setUploading] = React.useState(false);

  React.useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BlogPost));
      setPosts(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost?.title || !editingPost?.content) return;

    setUploading(true);
    let thumbnailUrl = editingPost.thumbnail;

    try {
      // If a new file is selected, upload it first
      if (thumbnailFile) {
        const fileRef = ref(storage, `thumbnails/${Date.now()}_${thumbnailFile.name}`);
        const snapshot = await uploadBytes(fileRef, thumbnailFile);
        thumbnailUrl = await getDownloadURL(snapshot.ref);
      }

      const postData = {
        ...editingPost,
        thumbnail: thumbnailUrl || '',
        updatedAt: serverTimestamp(),
        authorId: user?.uid,
        authorName: profile?.displayName || user?.email,
        status: editingPost.status || 'draft',
      };

      if (editingPost.id) {
        await updateDoc(doc(db, 'posts', editingPost.id), postData);
      } else {
        await addDoc(collection(db, 'posts'), {
          ...postData,
          createdAt: serverTimestamp(),
        });
      }
      setIsModalOpen(false);
      setEditingPost(null);
      setThumbnailFile(null);
    } catch (err) {
      console.error("Error saving post:", err);
      alert("Failed to save post. Check permissions or storage configuration.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure? This action is permanent.")) return;
    try {
      await deleteDoc(doc(db, 'posts', id));
    } catch (err) {
      console.error("Error deleting post:", err);
      alert("Only the author or an admin can delete posts.");
    }
  };

  const filteredPosts = posts.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.authorName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-5xl font-black tracking-tighter uppercase italic serif mb-2">
            Blog Posts
          </h2>
          <p className="opacity-60 max-w-lg font-medium">
            Manage your website content. Create, edit, and publish articles to keep your audience engaged.
          </p>
        </div>
        <button 
          onClick={() => {
            setEditingPost({ status: 'draft' });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-6 py-3 border-2 border-[#141414] bg-[#141414] text-[#E4E3E0] font-bold uppercase tracking-tight hover:shadow-[4px_4px_0px_0px_rgba(30,30,30,0.5)] transition-all"
        >
          <Plus size={20} />
          New Article
        </button>
      </header>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-white border-2 border-[#141414] p-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30 group-focus-within:opacity-100 transition-opacity" size={18} />
          <input 
            type="text" 
            placeholder="Search articles, authors, or tags..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#E4E3E0]/20 border border-[#141414]/10 py-3 pl-10 pr-4 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#141414]/20 transition-all font-medium"
          />
        </div>
        <div className="flex gap-2">
           <button className="px-4 py-2 text-xs font-bold uppercase border border-[#141414]/10 bg-white hover:bg-[#141414]/5 transition-colors">All Posts</button>
           <button className="px-4 py-2 text-xs font-bold uppercase border border-[#141414]/10 bg-white hover:bg-[#141414]/5 transition-colors">Drafts</button>
           <button className="px-4 py-2 text-xs font-bold uppercase border border-[#141414]/10 bg-white hover:bg-[#141414]/5 transition-colors">Published</button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-50 animate-pulse">
           {[1,2,3].map(i => <div key={i} className="h-64 bg-white border-2 border-[#141414]"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <motion.div 
              layout
              key={post.id}
              className="group bg-white border-2 border-[#141414] flex flex-col relative shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] transition-all duration-300"
            >
              <div className="h-40 bg-[#141414]/10 border-b border-[#141414] overflow-hidden relative">
                 {post.thumbnail ? (
                   <img src={post.thumbnail} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center text-[#141414]/20">
                      <FileText size={64} />
                   </div>
                 )}
                 <div className={cn(
                   "absolute top-4 right-4 px-3 py-1 text-[10px] uppercase font-bold tracking-widest border border-[#141414] bg-white",
                   post.status === 'published' ? "text-green-600" : "text-amber-600"
                 )}>
                   {post.status}
                 </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-[10px] uppercase font-mono opacity-50 mb-3 border-b border-[#141414]/10 pb-2">
                   <span>{post.authorName}</span>
                   <span>•</span>
                   <span>{post.createdAt?.toDate ? new Date(post.createdAt.toDate()).toLocaleDateString() : 'Pending'}</span>
                </div>
                <h3 className="text-xl font-black leading-tight uppercase mb-4 flex-1 line-clamp-2 italic serif group-hover:underline underline-offset-4 decoration-2">
                  {post.title}
                </h3>
                
                <div className="flex justify-between items-center pt-4 border-t border-[#141414]/10">
                   <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setEditingPost(post);
                          setIsModalOpen(true);
                        }}
                        className="p-2 hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors border border-transparent"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(post.id)}
                        className="p-2 hover:bg-red-500 hover:text-white transition-colors border border-transparent"
                      >
                        <Trash2 size={16} />
                      </button>
                   </div>
                   <button className="flex items-center gap-1 text-[10px] uppercase font-bold underline hover:no-underline opacity-60 hover:opacity-100">
                      View Live <ChevronLeft size={12} className="rotate-180" />
                   </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4 md:p-10 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#E4E3E0] border-2 border-[#141414] w-full max-w-4xl max-h-full overflow-y-auto"
            >
              <div className="p-4 border-b-2 border-[#141414] bg-[#141414] text-[#E4E3E0] sticky top-0 z-10 flex items-center justify-between">
                 <h3 className="font-bold uppercase tracking-widest text-xs">
                    Article Interface // {editingPost?.id ? 'ID: ' + editingPost.id.substring(0, 8) : 'New Buffer'}
                 </h3>
                 <button onClick={() => setIsModalOpen(false)} className="hover:opacity-50"><XIcon size={20} /></button>
              </div>

              <form onSubmit={handleSavePost} className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-[10px] uppercase font-bold opacity-50 mb-2 font-mono">Title String</label>
                      <input 
                        type="text" 
                        required
                        value={editingPost?.title || ''}
                        onChange={e => setEditingPost(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full bg-white border-2 border-[#141414] px-4 py-3 text-lg font-black uppercase italic serif focus:outline-none focus:bg-[#141414] focus:text-[#E4E3E0] transition-colors"
                        placeholder="Untitled Article"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold opacity-50 mb-2 font-mono">Summary Buffer</label>
                      <textarea 
                        value={editingPost?.summary || ''}
                        onChange={e => setEditingPost(prev => ({ ...prev, summary: e.target.value }))}
                        className="w-full bg-white border-2 border-[#141414] p-4 text-sm min-h-[100px] focus:outline-none"
                        placeholder="Short overview for grid view..."
                      />
                    </div>
                  </div>
                  <div className="space-y-6 border-l border-[#141414]/20 pl-8 hidden md:block">
                    <div>
                      <label className="block text-[10px] uppercase font-bold opacity-50 mb-2 font-mono">Status Flag</label>
                      <select 
                        value={editingPost?.status}
                        onChange={e => setEditingPost(prev => ({ ...prev, status: e.target.value as any }))}
                        className="w-full bg-white border-2 border-[#141414] p-3 text-xs font-bold uppercase"
                      >
                         <option value="draft">Draft Protocol</option>
                         <option value="published">Production Release</option>
                      </select>
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-[10px] uppercase font-bold opacity-50 mb-2 font-mono">
                        <ImageIcon size={12} />
                        Thumbnail Asset
                      </label>
                      <div className="space-y-4">
                        {/* Preview */}
                        {(thumbnailFile || editingPost?.thumbnail) && (
                          <div className="relative group aspect-video border-2 border-[#141414] bg-white overflow-hidden">
                             <img 
                               src={thumbnailFile ? URL.createObjectURL(thumbnailFile) : editingPost?.thumbnail} 
                               alt="Preview" 
                               className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                             />
                             <button 
                               type="button"
                               onClick={() => {
                                 setThumbnailFile(null);
                                 setEditingPost(prev => ({ ...prev, thumbnail: '' }));
                               }}
                               className="absolute top-2 right-2 bg-[#141414] text-[#E4E3E0] p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                             >
                                <XIcon size={14} />
                             </button>
                          </div>
                        )}
                        
                        {/* Upload Zone */}
                        <div className="relative">
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={e => e.target.files && setThumbnailFile(e.target.files[0])}
                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                          />
                          <div className="border-2 border-dashed border-[#141414]/30 p-6 flex flex-col items-center justify-center gap-2 hover:bg-[#141414]/5 transition-colors group">
                            <Upload size={24} className="opacity-30 group-hover:opacity-100 transition-opacity" />
                            <p className="text-[10px] uppercase font-bold">Drop file or Click to Upload</p>
                          </div>
                        </div>

                        {/* URL Fallback */}
                        <div className="relative">
                          <label className="block text-[8px] uppercase opacity-40 font-mono mb-1">Manual URL Path</label>
                          <input 
                            type="text" 
                            value={editingPost?.thumbnail || ''}
                            onChange={e => setEditingPost(prev => ({ ...prev, thumbnail: e.target.value }))}
                            className="w-full bg-white border border-[#141414]/20 p-2 text-[10px] font-mono focus:outline-none focus:border-[#141414]"
                            placeholder="https://..."
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                   <label className="block text-[10px] uppercase font-bold opacity-50 mb-2 font-mono">Content Body (Markdown Supported)</label>
                   <textarea 
                     required
                     value={editingPost?.content || ''}
                     onChange={e => setEditingPost(prev => ({ ...prev, content: e.target.value }))}
                     className="w-full bg-white border-2 border-[#141414] p-6 text-base font-medium min-h-[400px] focus:outline-none font-sans"
                     placeholder="# Start writing..."
                   />
                </div>

                <div className="flex justify-end gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setThumbnailFile(null);
                    }}
                    className="px-6 py-3 border-2 border-[#141414] font-bold uppercase tracking-tight text-xs hover:bg-[#141414]/5"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={uploading}
                    className="px-8 py-3 border-2 border-[#141414] bg-[#141414] text-[#E4E3E0] font-bold uppercase tracking-tight text-xs hover:shadow-[4px_4px_0px_0px_rgba(30,30,30,0.5)] transition-all disabled:opacity-50 flex items-center gap-2"
                  >
                    {uploading && <Loader2 size={16} className="animate-spin" />}
                    {uploading ? 'Processing...' : 'Commit Changes'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
