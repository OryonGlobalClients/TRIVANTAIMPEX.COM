import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCompanyConfig } from '../../context/ConfigContext';
import { DEFAULT_GALLERY_ITEMS } from '../../components/PhotoGallery';
import { uploadAdminImageToCloudinary } from '../../utils/cloudinaryUpload';
import { API_BASE_URL } from '../../config/api';
import {
  Cloud,
  Check,
  AlertCircle,
  Upload,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  Image as ImageIcon,
  Unplug,
  ShieldCheck
} from 'lucide-react';

export const CloudinaryTab = () => {
  const { authHeaders } = useAuth();
  const { config, updateConfig } = useCompanyConfig();

  const [status, setStatus] = useState({
    configured: false,
    connected: false,
    cloudName: '',
    apiKey: '',
    hasApiSecret: false,
    folder: 'trivanta-impex',
    lastTestedAt: null
  });

  const [cloudName, setCloudName] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [apiSecret, setApiSecret] = useState('');
  const [folder, setFolder] = useState('trivanta-impex');
  const [showSecret, setShowSecret] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const [mediaItems, setMediaItems] = useState([]);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');

  const [galleryLabel, setGalleryLabel] = useState('');
  const [galleryCategory, setGalleryCategory] = useState('Security Personnel');
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const GALLERY_CATEGORIES = [
    'Security Personnel',
    'Fire & Safety',
    'Access Control',
    'Fleet Operations',
    'Training Academy',
  ];

  const currentGalleryItems =
    Array.isArray(config?.galleryItems) && config.galleryItems.length > 0
      ? config.galleryItems
      : DEFAULT_GALLERY_ITEMS;

  const fetchMedia = useCallback(async () => {
    setLoadingMedia(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cloudinary/media`, {
        headers: { ...authHeaders() }
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setMediaItems(data.items);
      }
    } catch (err) {
      console.warn('Could not load Cloudinary media:', err.message);
    } finally {
      setLoadingMedia(false);
    }
  }, [authHeaders]);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cloudinary/status`, {
        headers: { ...authHeaders() }
      });
      const data = await res.json();
      if (res.ok) {
        setStatus(data);
        setCloudName(data.cloudName || '');
        setApiKey(data.apiKey || '');
        setFolder(data.folder || 'trivanta-impex');
        if (data.connected) {
          fetchMedia();
        }
      }
    } catch (err) {
      setMessage({ text: 'Cannot reach backend server to load Cloudinary status.', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [authHeaders, fetchMedia]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const handleSaveConnect = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cloudinary/config`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders()
        },
        body: JSON.stringify({
          cloudName: cloudName.trim(),
          apiKey: apiKey.trim(),
          apiSecret: apiSecret.trim(),
          folder: folder.trim() || 'trivanta-impex'
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus(data);
        setApiSecret('');
        setMessage({ text: data.message || 'Cloudinary account connected!', type: 'success' });
        fetchMedia();
      } else {
        setStatus((prev) => ({ ...prev, ...data }));
        setMessage({ text: data.error || 'Failed to connect Cloudinary account.', type: 'error' });
      }
    } catch (err) {
      setMessage({ text: 'Network error: ' + err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setMessage({ text: '', type: '' });
    setTesting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/cloudinary/test`, {
        method: 'POST',
        headers: { ...authHeaders() }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus((prev) => ({ ...prev, connected: true, lastTestedAt: new Date().toISOString() }));
        setMessage({ text: data.message || 'Cloudinary connection healthy!', type: 'success' });
        fetchMedia();
      } else {
        setStatus((prev) => ({ ...prev, connected: false }));
        setMessage({ text: data.error || 'Cloudinary verification failed.', type: 'error' });
      }
    } catch (err) {
      setMessage({ text: 'Connection test error: ' + err.message, type: 'error' });
    } finally {
      setTesting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Disconnect this Cloudinary account from Trivanta Impex?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/cloudinary/config`, {
        method: 'DELETE',
        headers: { ...authHeaders() }
      });
      if (res.ok) {
        setStatus({
          configured: false,
          connected: false,
          cloudName: '',
          apiKey: '',
          hasApiSecret: false,
          folder: 'trivanta-impex',
          lastTestedAt: null
        });
        setCloudName('');
        setApiKey('');
        setApiSecret('');
        setMediaItems([]);
        setMessage({ text: 'Cloudinary account disconnected.', type: 'success' });
      }
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    }
  };

  const handleUploadFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setMessage({ text: 'File must be under 10MB.', type: 'error' });
      return;
    }

    setUploading(true);
    setMessage({ text: '', type: '' });

    try {
      await uploadAdminImageToCloudinary(file, authHeaders);
      setMessage({ text: `Uploaded "${file.name}" to Cloudinary! URL copied/ready below.`, type: 'success' });
      fetchMedia();
    } catch (err) {
      setMessage({ text: 'Upload failed: ' + err.message, type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAsset = async (publicId) => {
    if (!window.confirm('Delete this image permanently from Cloudinary?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/cloudinary/media`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders()
        },
        body: JSON.stringify({ publicId })
      });
      if (res.ok) {
        setMediaItems((prev) => prev.filter((item) => item.publicId !== publicId));
        setMessage({ text: 'Image removed from Cloudinary.', type: 'success' });
      }
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    }
  };

  const handleCopyUrl = (url) => {
    navigator.clipboard?.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(''), 2500);
  };

  const handleUploadToGallery = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setMessage({ text: 'Gallery image must be under 10MB.', type: 'error' });
      return;
    }

    setUploadingGallery(true);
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
      fetchMedia();
    } catch (err) {
      setMessage({ text: 'Gallery upload failed: ' + err.message, type: 'error' });
    } finally {
      setUploadingGallery(false);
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
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div>
          <div className="flex items-center gap-2.5">
            <Cloud className="w-5 h-5 text-brand-cyan" />
            <h2 className="text-xl font-bold text-white">Cloudinary Account &amp; Media Storage</h2>
          </div>
          <p className="text-xs text-brand-textMuted mt-1">
            Connect your Cloudinary account to upload and host Service photos, Sector images, and Candidate photos/signatures on fast CDN URLs.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold border ${
            status.connected
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${status.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          <span>{status.connected ? `Connected: ${status.cloudName}` : 'Not Connected'}</span>
        </div>
      </div>

      {message.text && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center gap-2.5 animate-fadeIn ${
            message.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
              : 'bg-red-950/70 border-red-500/50 text-red-200'
          }`}
        >
          {message.type === 'success' ? (
            <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Credentials Form + Quick Upload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Account Connection Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brand-cyan" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Cloudinary API Credentials (Saved in MongoDB)
              </h3>
            </div>
            {status.configured && (
              <button
                type="button"
                onClick={handleDisconnect}
                className="text-[11px] text-red-300 hover:text-red-200 flex items-center gap-1"
              >
                <Unplug className="w-3.5 h-3.5" />
                <span>Disconnect</span>
              </button>
            )}
          </div>

          {loading ? (
            <p className="text-xs text-brand-textMuted py-4">Loading saved Cloudinary configuration...</p>
          ) : (
            <form onSubmit={handleSaveConnect} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                    Cloud Name *
                  </label>
                  <input
                    type="text"
                    value={cloudName}
                    onChange={(e) => setCloudName(e.target.value)}
                    required
                    placeholder="e.g. dxy123abc"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                    Upload Folder
                  </label>
                  <input
                    type="text"
                    value={folder}
                    onChange={(e) => setFolder(e.target.value)}
                    placeholder="trivanta-impex"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                  API Key *
                </label>
                <input
                  type="text"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  required
                  placeholder="e.g. 928374651928374"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs font-mono focus:border-brand-cyan focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                  API Secret {status.hasApiSecret ? '(Saved — leave blank to keep existing)' : '*'}
                </label>
                <div className="relative">
                  <input
                    type={showSecret ? 'text' : 'password'}
                    value={apiSecret}
                    onChange={(e) => setApiSecret(e.target.value)}
                    required={!status.hasApiSecret}
                    placeholder={status.hasApiSecret ? '•••••••••••••••••••• (already saved)' : 'Enter Cloudinary API Secret'}
                    className="w-full px-3.5 pr-10 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs font-mono focus:border-brand-cyan focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/40 hover:text-white"
                  >
                    {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testing || !status.configured}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold flex items-center gap-2 disabled:opacity-40 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-brand-cyan ${testing ? 'animate-spin' : ''}`} />
                  <span>{testing ? 'Testing...' : 'Test Connection'}</span>
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow disabled:opacity-50 transition-all cursor-pointer"
                >
                  {saving ? 'Connecting...' : 'Save & Connect Cloudinary'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Upload Dropzone */}
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-white/10 mb-4">
              <Upload className="w-4 h-4 text-brand-cyan" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Quick Media Upload
              </h3>
            </div>
            <p className="text-xs text-brand-textMuted leading-relaxed mb-5">
              Upload any image to your connected Cloudinary folder. You can also upload directly inside the Services CMS and Specialized Sectors editor modals.
            </p>

            <label
              className={`relative border-2 border-dashed rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-2 transition-colors ${
                status.connected
                  ? 'border-brand-cyan/40 hover:border-brand-cyan bg-[#040E1B]/80 cursor-pointer'
                  : 'border-white/10 bg-[#040E1B]/40 opacity-60 cursor-not-allowed'
              }`}
            >
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadFile}
                disabled={!status.connected || uploading}
                className="hidden"
              />
              {uploading ? (
                <>
                  <div className="w-8 h-8 border-2 border-brand-cyan border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs font-bold text-brand-cyan">Uploading to Cloudinary...</p>
                </>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-brand-cyan" />
                  <p className="text-xs font-bold text-white">Click to Upload Photo to Cloudinary</p>
                  <p className="text-[11px] text-brand-textMuted">JPG, PNG, WEBP up to 10MB</p>
                </>
              )}
            </label>
          </div>

          {status.lastTestedAt && (
            <p className="text-[11px] text-brand-textMuted pt-3 border-t border-white/10">
              Last verified: {new Date(status.lastTestedAt).toLocaleString('en-IN')}
            </p>
          )}
        </div>
      </div>

      {/* Upload Image to Website Gallery */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-brand-cyan" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Upload Image to Website Gallery ({currentGalleryItems.length} Photos)
            </h3>
          </div>
          <span className="text-[11px] text-brand-textMuted">
            Uploaded images appear live on the public /gallery page
          </span>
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
                !status.connected || uploadingGallery
                  ? 'bg-white/10 text-white/40 cursor-not-allowed'
                  : 'bg-gradient-to-r from-brand-electric to-brand-cyan text-white shadow-glow-sm hover:shadow-glow cursor-pointer'
              }`}
            >
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadToGallery}
                disabled={!status.connected || uploadingGallery}
                className="hidden"
              />
              {uploadingGallery ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Uploading to Gallery...</span>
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

        {/* Current Gallery Preview Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-2">
          {currentGalleryItems.slice(0, 12).map((gItem) => (
            <div
              key={gItem.id}
              className="rounded-xl overflow-hidden bg-[#040E1B] border border-white/10 group relative"
            >
              <div className="h-20 w-full overflow-hidden">
                <img
                  src={gItem.src}
                  alt={gItem.alt || gItem.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="p-1.5 flex items-center justify-between gap-1">
                <p className="text-[10px] text-white/85 truncate" title={gItem.label}>
                  {gItem.label}
                </p>
                <button
                  type="button"
                  onClick={() => handleRemoveFromGallery(gItem.id)}
                  className="p-1 rounded text-white/50 hover:text-red-400 flex-shrink-0"
                  title="Remove from Gallery"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Uploaded Media Library */}
      {status.connected && (
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-brand-cyan" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Cloudinary Media Library ({mediaItems.length} Assets in "{status.folder}")
              </h3>
            </div>
            <button
              type="button"
              onClick={fetchMedia}
              disabled={loadingMedia}
              className="text-xs text-brand-cyan hover:underline flex items-center gap-1"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingMedia ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {mediaItems.length === 0 ? (
            <p className="text-xs text-brand-textMuted py-6 text-center">
              No uploaded assets found in folder "{status.folder}" yet. Upload an image above or inside Services/Sectors CMS.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {mediaItems.map((item) => (
                <div
                  key={item.publicId}
                  className="rounded-2xl overflow-hidden bg-[#040E1B] border border-white/10 hover:border-brand-cyan/50 transition-all group flex flex-col justify-between"
                >
                  <div className="relative h-32 w-full bg-black/40 overflow-hidden">
                    <img
                      src={item.url}
                      alt={item.publicId}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-2.5 space-y-2">
                    <p className="text-[10px] text-white/80 font-mono truncate" title={item.publicId}>
                      {item.publicId.split('/').pop()}
                    </p>
                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(item.url)}
                        className="flex-1 py-1 px-2 rounded-lg bg-brand-cyan/15 hover:bg-brand-cyan/25 text-brand-cyan text-[10px] font-bold flex items-center justify-center gap-1"
                      >
                        {copiedUrl === item.url ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy URL</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAsset(item.publicId)}
                        className="p-1 rounded-lg bg-white/5 hover:bg-red-600 text-white/60 hover:text-white transition-colors"
                        title="Delete from Cloudinary"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
