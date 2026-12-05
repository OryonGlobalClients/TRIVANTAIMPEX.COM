import React, { useState } from 'react';
import { useCompanyConfig } from '../../context/ConfigContext';
import { useAuth } from '../../context/AuthContext';
import { uploadAdminImageToCloudinary } from '../../utils/cloudinaryUpload';
import { Building, Plus, Edit3, Trash2, Check, X, Shield, CheckCircle2, CloudUpload } from 'lucide-react';

export const IndustriesTab = () => {
  const { config, updateConfig } = useCompanyConfig();
  const { authHeaders } = useAuth();
  const [industries, setIndustries] = useState(config.industries ? JSON.parse(JSON.stringify(config.industries)) : []);

  const [savedMessage, setSavedMessage] = useState('');
  const [editingIndustry, setEditingIndustry] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [newFeature, setNewFeature] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleOpenEdit = (ind) => {
    setEditingIndustry(JSON.parse(JSON.stringify(ind)));
    setIsNew(false);
  };

  const handleOpenNew = () => {
    setEditingIndustry({
      id: 'industry-' + Date.now(),
      name: '',
      image: '/images/security-checkpoint-screening.jpg',
      description: '',
      features: ['24x7 Checkpoint Access', 'Dedicated Rapid Response']
    });
    setIsNew(true);
  };

  const handleCloseModal = () => {
    setEditingIndustry(null);
    setIsNew(false);
    setNewFeature('');
  };

  const handleAddFeature = () => {
    if (!newFeature.trim()) return;
    setEditingIndustry(prev => ({
      ...prev,
      features: [...(prev.features || []), newFeature.trim()]
    }));
    setNewFeature('');
  };

  const handleRemoveFeature = (idx) => {
    setEditingIndustry(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== idx)
    }));
  };

  const handleSaveModal = (e) => {
    e.preventDefault();
    if (!editingIndustry.name.trim()) {
      alert('Industry sector name is required');
      return;
    }

    let updatedList;
    if (isNew) {
      updatedList = [...industries, editingIndustry];
    } else {
      updatedList = industries.map(ind => (ind.id === editingIndustry.id ? editingIndustry : ind));
    }

    setIndustries(updatedList);
    updateConfig({ ...config, industries: updatedList });
    handleCloseModal();
    setSavedMessage(`Industry sector "${editingIndustry.name}" saved successfully!`);
    setTimeout(() => setSavedMessage(''), 4000);
  };

  const handleDelete = (id, name) => {
    if (!window.confirm(`Delete "${name}" from specialized sectors?`)) return;
    const updated = industries.filter(i => i.id !== id);
    setIndustries(updated);
    updateConfig({ ...config, industries: updated });
    setSavedMessage(`Industry sector "${name}" deleted.`);
    setTimeout(() => setSavedMessage(''), 4000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div>
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-brand-cyan" />
            <h2 className="text-xl font-bold text-white">Specialized Sectors CMS ({industries.length} Sectors)</h2>
          </div>
          <p className="text-xs text-brand-textMuted mt-1">
            Edit sectors we serve, descriptions, feature badges, and photography shown on the Industries page.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenNew}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all flex-shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Sector</span>
        </button>
      </div>

      {savedMessage && (
        <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2 animate-fadeIn">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{savedMessage}</span>
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {industries.map((ind) => (
          <div
            key={ind.id}
            className="rounded-2xl overflow-hidden bg-[#0A1E2E]/80 border border-brand-border/60 hover:border-brand-cyan/60 transition-all flex flex-col justify-between group shadow-card"
          >
            <div className="relative h-44 w-full overflow-hidden bg-[#040E1B]">
              <img
                src={ind.image}
                alt={ind.name}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  e.target.src = '/images/security-checkpoint-screening.jpg';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1E2E] via-transparent to-black/30" />

              <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(ind)}
                  className="p-1.5 rounded-lg bg-[#040E1B]/90 hover:bg-brand-electric text-white border border-white/20 transition-colors shadow-sm"
                  title="Edit Sector"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(ind.id, ind.name)}
                  className="p-1.5 rounded-lg bg-[#040E1B]/90 hover:bg-red-600 text-white border border-white/20 transition-colors shadow-sm"
                  title="Delete Sector"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h3 className="text-base font-bold text-white group-hover:text-brand-cyan transition-colors">
                  {ind.name}
                </h3>
                <p className="text-xs text-brand-textMuted mt-1.5 leading-relaxed line-clamp-3">
                  {ind.description}
                </p>
              </div>

              <div>
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                  {(ind.features || []).map((feat, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-semibold text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/20 px-2 py-0.5 rounded"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {editingIndustry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div
            className="relative w-full max-w-2xl bg-[#0A1E2E] border border-brand-cyan/40 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh] space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="text-lg font-bold text-white">
                {isNew ? 'Create New Sector' : `Edit Sector: ${editingIndustry.name}`}
              </h3>
              <button
                type="button"
                onClick={handleCloseModal}
                className="p-1.5 rounded-lg text-brand-textMuted hover:text-white border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                  Sector Name *
                </label>
                <input
                  type="text"
                  value={editingIndustry.name}
                  onChange={(e) => setEditingIndustry({ ...editingIndustry, name: e.target.value })}
                  required
                  placeholder="e.g. Critical Logistics & Warehousing"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                  Image URL / Upload to Cloudinary
                </label>
                <div className="flex flex-wrap sm:flex-nowrap gap-2 items-center">
                  <input
                    type="text"
                    value={editingIndustry.image}
                    onChange={(e) => setEditingIndustry({ ...editingIndustry, image: e.target.value })}
                    placeholder="/images/security-checkpoint-screening.jpg"
                    className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
                  />
                  <label className="px-3 py-2.5 rounded-xl bg-brand-cyan/15 hover:bg-brand-cyan/25 border border-brand-cyan/40 text-brand-cyan text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                    <CloudUpload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Cloudinary'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImage}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        setUploadError('');
                        setUploadingImage(true);
                        try {
                          const url = await uploadAdminImageToCloudinary(file, authHeaders, 'industries');
                          setEditingIndustry((prev) => ({ ...prev, image: url }));
                        } catch (err) {
                          setUploadError(err.message);
                        } finally {
                          setUploadingImage(false);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
                {uploadError && (
                  <p className="text-[11px] text-red-400 mt-1">{uploadError}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                  Sector Description
                </label>
                <textarea
                  rows={3}
                  value={editingIndustry.description}
                  onChange={(e) => setEditingIndustry({ ...editingIndustry, description: e.target.value })}
                  placeholder="Operational challenges and customized coverage..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
                  Key Feature Tags
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(editingIndustry.features || []).map((feat, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 text-xs text-brand-cyan bg-brand-cyan/15 border border-brand-cyan/30 px-2.5 py-1 rounded-lg"
                    >
                      <span>{feat}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="hover:text-red-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    placeholder="Type feature tag and press enter..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="px-4 py-2 rounded-xl bg-brand-cyan/20 border border-brand-cyan/40 text-brand-cyan text-xs font-bold hover:bg-brand-cyan/30 transition-colors"
                  >
                    Add Tag
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-brand-textMuted hover:text-white border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all"
                >
                  {isNew ? 'Create Sector' : 'Save Sector'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
