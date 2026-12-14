import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCompanyConfig } from '../../context/ConfigContext';
import { DEFAULT_GALLERY_ITEMS } from '../../components/PhotoGallery';
import { uploadAdminImageToCloudinary } from '../../utils/cloudinaryUpload';
import { Image as ImageIcon, Upload, Trash2, Check, AlertCircle } from 'lucide-react';

const GALLERY_CATEGORIES = [
  'Security Personnel',
  'Fire & Safety',
  'Access Control',
  'Fleet Operations',
  'Training Academy',
];

export const GalleryTab = () => {
  const { authHeaders } = useAuth();
  const { config, updateConfig } = useCompanyConfig();

  const [galleryLabel, setGalleryLabel] = useState('');
  const [galleryCategory, setGalleryCategory] = useState('Security Personnel');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const currentGalleryItems =
    Array.isArray(config?.galleryItems) && config.galleryItems.length > 0
      ? config.galleryItems
      : DEFAULT_GALLERY_ITEMS;

  const handleUploadToGallery = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setMessage({ text: 'Image must be under 10MB.', type: 'error' });
      return;
    }

    setUploading(true);
    setMessage({ text: '', type: '' });

    try {
      const url = await uploadAdminImageToCloudinary(file, authHeaders);
      const caption = galleryLabel.trim() || file.name.replace(/\.[^/.]+$/, '');
      const newItem = {
        id: 'gal_' + Date.now().toString(36),
        src: url,
        alt: caption,
        label: caption,
        category: galleryCategory,
      };
      const updated = [newItem, ...currentGalleryItems];
      await updateConfig({ ...config, galleryItems: updated });
      setGalleryLabel('');
      setMessage({ text: `"${caption}" uploaded and added to the Website Gallery!`, type: 'success' });
    } catch (err) {
      setMessage({ text: 'Upload failed: ' + err.message, type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFromGallery = async (id) => {
    if (!window.confirm('Remove this photo from the Website Gallery?')) return;
    const updated = currentGalleryItems.filter((item) => item.id !== id);
    await updateConfig({ ...config, galleryItems: updated });
    setMessage({ text: 'Photo removed from Website Gallery.', type: 'success' });
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div>
          <div className="flex items-center gap-2.5">
            <ImageIcon className="w-5 h-5 text-brand-cyan" />
            <h2 className="text-xl font-bold text-white">Website Gallery Manager</h2>
          </div>
          <p className="text-xs text-brand-textMuted mt-1">
            Upload new photos directly to the public /gallery page or remove existing photos.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-cyan/15 border border-brand-cyan/30 text-brand-cyan text-xs font-bold">
          <span>{currentGalleryItems.length} Active Photos</span>
        </div>
      </div>

      {message.text && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 ${
            message.type === 'error'
              ? 'bg-red-950/60 border-red-500/50 text-red-200'
              : 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
          }`}
        >
          {message.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          ) : (
            <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Upload Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60 space-y-6">
        <div className="pb-3 border-b border-white/10">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Upload Image to Website Gallery
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-[11px] font-bold text-white/90 uppercase tracking-wider mb-1.5">
              Photo Title / Caption
            </label>
            <input
              type="text"
              value={galleryLabel}
              onChange={(e) => setGalleryLabel(e.target.value)}
              placeholder="e.g. Industrial Site Security Lineup"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-white/90 uppercase tracking-wider mb-1.5">
              Gallery Category
            </label>
            <select
              value={galleryCategory}
              onChange={(e) => setGalleryCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none cursor-pointer"
            >
              {GALLERY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[#040E1B] text-white">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                uploading
                  ? 'bg-white/10 text-white/40 cursor-not-allowed'
                  : 'bg-gradient-to-r from-brand-electric to-brand-cyan text-white shadow-glow-sm hover:shadow-glow cursor-pointer'
              }`}
            >
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadToGallery}
                disabled={uploading}
                className="hidden"
              />
              {uploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Upload &amp; Add to Gallery</span>
                </>
              )}
            </label>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 pt-2">
          {currentGalleryItems.map((gItem) => (
            <div
              key={gItem.id}
              className="rounded-xl overflow-hidden bg-[#040E1B] border border-white/10 group relative"
            >
              <div className="h-24 w-full overflow-hidden">
                <img
                  src={gItem.src}
                  alt={gItem.alt || gItem.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="p-2 flex items-center justify-between gap-1">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-white/90 truncate" title={gItem.label}>
                    {gItem.label}
                  </p>
                  <p className="text-[9px] text-brand-cyan truncate">{gItem.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveFromGallery(gItem.id)}
                  className="p-1 rounded text-white/50 hover:text-red-400 flex-shrink-0"
                  title="Remove from Gallery"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
