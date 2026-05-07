import React from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Package,
  ShoppingCart,
  Tag,
  DollarSign,
  Download,
  X as XIcon,
  Loader2,
  Image as ImageIcon,
  Upload,
  Archive,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { 
  collection, 
  addDoc, 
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
import { DigitalProduct } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Shop: React.FC = () => {
  const { isEditor } = useAuth();
  const [products, setProducts] = React.useState<DigitalProduct[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<Partial<DigitalProduct> | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [thumbnailFile, setThumbnailFile] = React.useState<File | null>(null);
  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DigitalProduct));
      setProducts(docs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.price) return;
    setSaving(true);

    try {
      let thumbnailUrl = editingProduct.thumbnail;
      if (thumbnailFile) {
        const fileRef = ref(storage, `products/${Date.now()}_${thumbnailFile.name}`);
        const snapshot = await uploadBytes(fileRef, thumbnailFile);
        thumbnailUrl = await getDownloadURL(snapshot.ref);
      }

      const productData = {
        ...editingProduct,
        thumbnail: thumbnailUrl || '',
        price: Number(editingProduct.price),
        currency: editingProduct.currency || 'USD',
        status: editingProduct.status || 'active',
        category: editingProduct.category || 'Software',
        updatedAt: serverTimestamp(),
      };

      if (editingProduct.id) {
        await updateDoc(doc(db, 'products', editingProduct.id), productData);
      } else {
        await addDoc(collection(db, 'products'), {
          ...productData,
          createdAt: serverTimestamp(),
        });
      }
      setIsModalOpen(false);
      setEditingProduct(null);
      setThumbnailFile(null);
    } catch (err) {
      console.error("Error saving product:", err);
      alert("Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this digital product permanently?")) return;
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-5xl font-black tracking-tighter uppercase italic serif mb-2">
            Digital Shop
          </h2>
          <p className="opacity-60 max-w-lg font-medium">
            Manage your digital assets, source code, and technical blueprints available for purchase.
          </p>
        </div>
        {isEditor && (
          <button 
            onClick={() => {
              setEditingProduct({ status: 'active', currency: 'USD', category: 'Software' });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-6 py-3 border-2 border-[#141414] bg-[#141414] text-[#E4E3E0] font-bold uppercase tracking-tight hover:shadow-[4px_4px_0px_0px_rgba(30,30,30,0.5)] transition-all"
          >
            <Plus size={20} />
            Add Product
          </button>
        )}
      </header>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-white border-2 border-[#141414] p-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30 group-focus-within:opacity-100 transition-opacity" size={18} />
          <input 
            type="text" 
            placeholder="Search catalog by name or category..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#E4E3E0]/20 border border-[#141414]/10 py-3 pl-10 pr-4 text-sm focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#141414]/20 transition-all font-medium"
          />
        </div>
        <div className="flex gap-2">
           <button className="px-4 py-2 text-xs font-bold uppercase border border-[#141414] bg-white hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors">Catalog View</button>
           <button className="px-4 py-2 text-xs font-bold uppercase border border-[#141414] bg-white hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors">Inventory</button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           {[1,2,3,4].map(i => <div key={i} className="h-80 bg-white border-2 border-[#141414] animate-pulse"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map((product) => (
            <motion.div 
              layout
              key={product.id}
              className="group bg-white border-2 border-[#141414] flex flex-col relative shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] transition-all duration-300"
            >
              <div className="h-48 bg-[#141414]/10 border-b border-[#141414] overflow-hidden relative">
                 {product.thumbnail ? (
                   <img src={product.thumbnail} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center text-[#141414]/10">
                      <Package size={80} />
                   </div>
                 )}
                 <div className="absolute top-4 left-4 bg-[#E4E3E0] border border-[#141414] px-2 py-1 flex items-center gap-1">
                    <DollarSign size={12} />
                    <span className="text-xs font-black tracking-tighter">{product.price}</span>
                 </div>
                 <div className={cn(
                   "absolute top-4 right-4 px-2 py-1 text-[8px] uppercase font-black border border-[#141414] bg-white",
                   product.status === 'active' ? "text-green-600" : "text-amber-600"
                 )}>
                   {product.status}
                 </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                 <div className="flex items-center gap-2 mb-2">
                    <Tag size={12} className="opacity-40" />
                    <span className="text-[10px] uppercase font-bold opacity-40 tracking-widest">{product.category}</span>
                 </div>
                 <h3 className="text-lg font-black uppercase tracking-tight italic serif mb-4 underline-offset-4 group-hover:underline">
                    {product.name}
                 </h3>
                 
                 <div className="mt-auto pt-4 border-t border-[#141414]/10 flex justify-between items-center">
                    <div className="flex gap-1">
                       <button 
                         onClick={() => {
                           setEditingProduct(product);
                           setIsModalOpen(true);
                         }}
                         className="p-2 border border-[#141414]/10 hover:bg-[#141414] hover:text-[#E4E3E0] transition-all"
                       >
                         <Edit2 size={14} />
                       </button>
                       <button 
                         onClick={() => handleDelete(product.id)}
                         className="p-2 border border-[#141414]/10 hover:bg-red-500 hover:text-white transition-all"
                       >
                         <Trash2 size={14} />
                       </button>
                    </div>
                    {product.downloadUrl && (
                      <a href={product.downloadUrl} target="_blank" rel="noreferrer" className="p-2 border border-[#141414]/10 hover:bg-blue-500 hover:text-white transition-all">
                        <Download size={14} />
                      </a>
                    )}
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
            className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#E4E3E0] border-4 border-[#141414] w-full max-w-3xl overflow-hidden"
            >
               <div className="p-4 bg-[#141414] text-[#E4E3E0] flex justify-between items-center">
                  <div className="flex items-center gap-2">
                     <ShoppingCart size={18} />
                     <h3 className="font-black uppercase tracking-widest text-xs italic">Marketplace Entry // Secure Transaction</h3>
                  </div>
                  <button onClick={() => setIsModalOpen(false)}><XIcon size={20} /></button>
               </div>

               <form onSubmit={handleSave} className="p-8 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                     <div className="space-y-6">
                        <div>
                           <label className="block text-[10px] uppercase font-bold opacity-40 mb-2 font-mono">Product Name</label>
                           <input 
                              type="text" 
                              required
                              value={editingProduct?.name || ''}
                              onChange={e => setEditingProduct(prev => ({ ...prev, name: e.target.value }))}
                              className="w-full border-2 border-[#141414] p-3 font-black uppercase text-xl focus:outline-none focus:bg-[#141414] focus:text-[#E4E3E0] transition-all"
                              placeholder="SOURCE_CODE_ZIP"
                           />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                           <div>
                              <label className="block text-[10px] uppercase font-bold opacity-40 mb-2 font-mono">Price (USD)</label>
                              <div className="relative">
                                 <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
                                 <input 
                                    type="number" 
                                    required
                                    step="0.01"
                                    value={editingProduct?.price || ''}
                                    onChange={e => setEditingProduct(prev => ({ ...prev, price: Number(e.target.value) }))}
                                    className="w-full border-2 border-[#141414] pl-8 pr-4 py-3 font-black text-lg focus:outline-none"
                                    placeholder="0.00"
                                 />
                              </div>
                           </div>
                           <div>
                              <label className="block text-[10px] uppercase font-bold opacity-40 mb-2 font-mono">Status Flag</label>
                              <select 
                                 value={editingProduct?.status}
                                 onChange={e => setEditingProduct(prev => ({ ...prev, status: e.target.value as any }))}
                                 className="w-full border-2 border-[#141414] p-3 text-xs font-bold uppercase transition-all"
                              >
                                 <option value="active">Live Production</option>
                                 <option value="archived">Cold Storage</option>
                              </select>
                           </div>
                        </div>

                        <div>
                           <label className="block text-[10px] uppercase font-bold opacity-40 mb-2 font-mono">Download Link / Asset ID</label>
                           <div className="relative">
                              <ExternalLink size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
                              <input 
                                 type="text" 
                                 value={editingProduct?.downloadUrl || ''}
                                 onChange={e => setEditingProduct(prev => ({ ...prev, downloadUrl: e.target.value }))}
                                 className="w-full border-2 border-[#141414] pl-10 pr-4 py-3 text-xs font-mono focus:outline-none"
                                 placeholder="https://storage.googleapis.com/..."
                              />
                           </div>
                        </div>
                     </div>

                     <div className="space-y-6">
                        <div>
                           <label className="flex items-center gap-2 text-[10px] uppercase font-bold opacity-40 mb-2 font-mono">
                              <ImageIcon size={14} /> Product Visualization
                           </label>
                           <div className="space-y-4">
                              {(thumbnailFile || editingProduct?.thumbnail) ? (
                                <div className="relative aspect-video border-2 border-[#141414] bg-white group overflow-hidden">
                                   <img 
                                      src={thumbnailFile ? URL.createObjectURL(thumbnailFile) : editingProduct?.thumbnail} 
                                      alt="Preview" 
                                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                                   />
                                   <button 
                                      type="button"
                                      onClick={() => { setThumbnailFile(null); setEditingProduct(prev => ({ ...prev, thumbnail: '' })); }}
                                      className="absolute top-2 right-2 bg-red-500 text-white p-1"
                                   >
                                      <XIcon size={14} />
                                   </button>
                                </div>
                              ) : (
                                <div className="relative border-2 border-dashed border-[#141414]/20 p-8 flex flex-col items-center justify-center gap-2 hover:bg-[#141414]/5 transition-all">
                                   <Upload size={32} className="opacity-20" />
                                   <p className="text-[10px] font-black uppercase text-center">Select Cover Image</p>
                                   <input 
                                      type="file" 
                                      accept="image/*"
                                      onChange={e => e.target.files && setThumbnailFile(e.target.files[0])}
                                      className="absolute inset-0 opacity-0 cursor-pointer"
                                   />
                                </div>
                              )}
                           </div>
                        </div>
                        <div>
                           <label className="block text-[10px] uppercase font-bold opacity-40 mb-2 font-mono">Category Taxonomy</label>
                           <input 
                              type="text" 
                              value={editingProduct?.category || ''}
                              onChange={e => setEditingProduct(prev => ({ ...prev, category: e.target.value }))}
                              className="w-full border-2 border-[#141414] p-3 text-xs font-bold uppercase outline-none"
                              placeholder="E.g. SOURCE_CODE, UI_KIT, PLUGIN"
                           />
                        </div>
                     </div>
                  </div>

                  <div>
                     <label className="block text-[10px] uppercase font-bold opacity-40 mb-2 font-mono">Technical Specifications / Description</label>
                     <textarea 
                        required
                        value={editingProduct?.description || ''}
                        onChange={e => setEditingProduct(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full border-2 border-[#141414] p-4 text-sm font-medium min-h-[150px] focus:outline-none"
                        placeholder="Detail the product contents and technical requirements..."
                     />
                  </div>

                  <div className="flex justify-end gap-4">
                     <button 
                        type="button" 
                        onClick={() => setIsModalOpen(false)}
                        className="px-6 py-3 border-2 border-[#141414] font-bold uppercase text-xs hover:bg-[#141414]/5"
                     >
                        Cancel
                     </button>
                     <button 
                        type="submit" 
                        disabled={saving}
                        className="px-10 py-3 bg-[#141414] text-[#E4E3E0] font-black uppercase text-xs flex items-center gap-2 hover:shadow-[10px_10px_0px_0px_rgba(20,20,20,0.5)] transition-all disabled:opacity-50"
                     >
                        {saving && <RefreshCw size={16} className="animate-spin" />}
                        {editingProduct?.id ? 'Synchronize Record' : 'Commit to Catalog'}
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
