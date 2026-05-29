import { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  X,
  Save,
  Image as ImageIcon,
  Star,
} from 'lucide-react';
import { getGallery, addGalleryImage, deleteGalleryImage, GalleryImage } from '../../data/store';
import { getSettings, saveSettings } from '../../data/settings';
import { cn } from '../../utils/cn';

const categories = ['interior', 'work', 'team'] as const;

export default function AdminGallery() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [filter, setFilter] = useState<'all' | GalleryImage['category']>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [centerId, setCenterId] = useState('');
  const [formData, setFormData] = useState({
    src: '',
    alt: '',
    category: 'interior' as GalleryImage['category'],
  });

  useEffect(() => {
    loadImages();
    setCenterId(getSettings().galleryCenterImageId || '');
  }, []);

  const loadImages = () => {
    setImages(getGallery());
  };

  const filteredImages = filter === 'all'
    ? images
    : images.filter(img => img.category === filter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addGalleryImage(formData);
    loadImages();
    setIsModalOpen(false);
    setFormData({ src: '', alt: '', category: 'interior' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this image?')) {
      deleteGalleryImage(id);
      // Clear center if deleted
      if (centerId === id) {
        const settings = getSettings();
        saveSettings({ ...settings, galleryCenterImageId: '' });
        setCenterId('');
        window.dispatchEvent(new CustomEvent('lumiere_settings_changed'));
      }
      loadImages();
    }
  };

  const handleSetCenter = (id: string) => {
    const settings = getSettings();
    const newId = centerId === id ? '' : id; // toggle off if already selected
    saveSettings({ ...settings, galleryCenterImageId: newId });
    setCenterId(newId);
    window.dispatchEvent(new CustomEvent('lumiere_settings_changed'));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-slate-warm">Gallery</h1>
          <p className="text-slate-muted mt-1">Manage your salon gallery images</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-white font-semibold rounded-xl hover:bg-accent-dark transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Image
        </button>
      </div>

      {/* Center photo info */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex items-start gap-3">
        <Star className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-800">Center Photo (Our Space section)</p>
          <p className="text-xs text-amber-700 mt-0.5">
            Click the <Star className="w-3 h-3 inline" /> star button on any image to feature it at the <strong>center</strong> of the gallery parallax on the homepage.
            {centerId ? ' Currently set — see the starred image below.' : ' No image selected yet — the first image will appear in the center.'}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-6">
        <div className="flex gap-2 overflow-x-auto">
          {(['all', ...categories] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all capitalize',
                filter === cat
                  ? 'bg-accent text-white'
                  : 'bg-gray-100 text-slate-warm hover:bg-gray-200'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Images Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredImages.map(image => {
          const isCenter = image.id === centerId;
          return (
            <div
              key={image.id}
              className={cn(
                'group relative aspect-square rounded-2xl overflow-hidden shadow-sm border-2 transition-all',
                isCenter ? 'border-amber-400 shadow-amber-200 shadow-md' : 'border-gray-100'
              )}
            >
              <img
                src={image.src}
                alt={image.alt}
                className="w-full h-full object-cover"
              />

              {/* Center badge */}
              {isCenter && (
                <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 bg-amber-400 text-white text-xs font-bold rounded-lg shadow">
                  <Star className="w-3 h-3 fill-white" /> Center
                </div>
              )}

              {/* Set as Center button */}
              <button
                onClick={() => handleSetCenter(image.id)}
                title={isCenter ? 'Remove from center' : 'Set as center photo'}
                className={cn(
                  'absolute top-2 right-10 p-1.5 rounded-lg shadow-md transition-all z-10',
                  isCenter
                    ? 'bg-amber-400 text-white hover:bg-amber-500'
                    : 'bg-white/90 text-amber-500 hover:bg-amber-50 hover:text-amber-600'
                )}
              >
                <Star className={cn('w-4 h-4', isCenter && 'fill-white')} />
              </button>

              {/* Delete button */}
              <button
                onClick={() => handleDelete(image.id)}
                className="absolute top-2 right-2 p-1.5 bg-red-500/90 hover:bg-red-600 text-white rounded-lg shadow-md transition-all z-10"
                title="Delete image"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <span className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 text-white text-xs rounded capitalize">
                {image.category}
              </span>
            </div>
          );
        })}
      </div>

      {filteredImages.length === 0 && (
        <div className="text-center py-12">
          <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-slate-muted">No images found</p>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-serif font-semibold text-slate-warm">Add Image</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-warm mb-2">Image URL *</label>
                <input
                  type="url"
                  required
                  value={formData.src}
                  onChange={(e) => setFormData({ ...formData, src: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                  placeholder="https://..."
                />
                {formData.src && (
                  <img src={formData.src} alt="Preview" className="mt-2 h-32 w-full object-cover rounded-lg" />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-warm mb-2">Description *</label>
                <input
                  type="text"
                  required
                  value={formData.alt}
                  onChange={(e) => setFormData({ ...formData, alt: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                  placeholder="Image description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-warm mb-2">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as GalleryImage['category'] })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all capitalize"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat} className="capitalize">{cat}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 border border-gray-200 text-slate-warm font-semibold rounded-xl hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-accent text-white font-semibold rounded-xl hover:bg-accent-dark transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  Add Image
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
