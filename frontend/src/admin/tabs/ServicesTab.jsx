import React, { useState } from 'react';
import { useCompanyConfig } from '../../context/ConfigContext';
import { useAuth } from '../../context/AuthContext';
import { uploadAdminImageToCloudinary } from '../../utils/cloudinaryUpload';
import {
  Shield,
  Building,
  Users,
  Search,
  Plus,
  Edit3,
  Trash2,
  Check,
  Save,
  X,
  Sparkles,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  CloudUpload
} from 'lucide-react';

export const ServicesTab = () => {
  const { config, updateConfig } = useCompanyConfig();
  const { authHeaders } = useAuth();
  const [services, setServices] = useState(config.services ? JSON.parse(JSON.stringify(config.services)) : []);

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [savedMessage, setSavedMessage] = useState('');

  // Modal / Editing State
  const [editingService, setEditingService] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [newScopeItem, setNewScopeItem] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const filteredServices = services.filter((s) => {
    const matchesCategory = activeCategory === 'all' || s.category === activeCategory;
    const matchesSearch =
      (s.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.shortDesc || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.badge || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenEdit = (svc) => {
    setEditingService(JSON.parse(JSON.stringify(svc)));
    setIsNew(false);
  };

  const handleOpenNew = () => {
    const newNum = String(services.length + 1).padStart(2, '0');
    setEditingService({
      id: 'service-' + Date.now(),
      number: newNum,
      category: activeCategory !== 'all' ? activeCategory : 'security',
      categoryLabel:
        activeCategory === 'facility'
          ? 'Integrated Facility Management'
          : activeCategory === 'payroll'
          ? 'Payroll & Workforce Management'
          : 'Security Guard Services',
      title: '',
      badge: 'Certified Deployment',
      shortDesc: '',
      fullDesc: '',
      image: '/images/trivanta-security-team-lineup.jpg',
      scope: ['Daily operational supervision and duty rosters', 'Emergency quick-response escalation protocols']
    });
    setIsNew(true);
  };

  const handleCloseModal = () => {
    setEditingService(null);
    setIsNew(false);
    setNewScopeItem('');
  };

  const handleAddScopeItem = () => {
    if (!newScopeItem.trim()) return;
    setEditingService(prev => ({
      ...prev,
      scope: [...(prev.scope || []), newScopeItem.trim()]
    }));
    setNewScopeItem('');
  };

  const handleRemoveScopeItem = (idx) => {
    setEditingService(prev => ({
      ...prev,
      scope: prev.scope.filter((_, i) => i !== idx)
    }));
  };

  const handleSaveServiceModal = (e) => {
    e.preventDefault();
    if (!editingService.title.trim()) {
      alert('Service title is required');
      return;
    }

    let updatedList;
    if (isNew) {
      updatedList = [...services, editingService];
    } else {
      updatedList = services.map(s => (s.id === editingService.id ? editingService : s));
    }

    setServices(updatedList);
    updateConfig({ ...config, services: updatedList });
    handleCloseModal();
    setSavedMessage(`Service "${editingService.title}" successfully saved and live on site!`);
    setTimeout(() => setSavedMessage(''), 4000);
  };

  const handleDeleteService = (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    const updated = services.filter(s => s.id !== id);
    setServices(updated);
    updateConfig({ ...config, services: updated });
    setSavedMessage(`Service "${title}" removed.`);
    setTimeout(() => setSavedMessage(''), 4000);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-brand-cyan" />
            <h2 className="text-xl font-bold text-white">Services Matrix CMS ({services.length} Total)</h2>
          </div>
          <p className="text-xs text-brand-textMuted mt-1">
            Manage, edit titles, descriptions, scope bullets, and pictures for all security, facility, and payroll services.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenNew}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all flex-shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {savedMessage && (
        <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2 animate-fadeIn">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{savedMessage}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-[#0A1E2E]/60 border border-brand-border/60">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Services', count: services.length },
            { id: 'security', label: 'Security (6)', count: services.filter(s => s.category === 'security').length },
            { id: 'facility', label: 'Facility (6)', count: services.filter(s => s.category === 'facility').length },
            { id: 'payroll', label: 'Payroll (6)', count: services.filter(s => s.category === 'payroll').length }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeCategory === tab.id
                  ? 'bg-brand-cyan text-[#040D1A] shadow-glow-sm'
                  : 'bg-[#040E1B] text-brand-textMuted hover:text-white border border-brand-border/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-textMuted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search service name, badge..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#040E1B] border border-brand-border/60 text-xs text-white placeholder-brand-textMuted/60 focus:outline-none focus:border-brand-cyan"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((svc) => (
          <div
            key={svc.id}
            className="rounded-2xl overflow-hidden bg-[#0A1E2E]/80 border border-brand-border/60 hover:border-brand-cyan/60 transition-all flex flex-col justify-between group shadow-card"
          >
            {/* Image banner */}
            <div className="relative h-48 w-full overflow-hidden bg-[#040E1B]">
              <img
                src={svc.image}
                alt={svc.title}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  e.target.src = '/images/trivanta-security-team-lineup.jpg';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A1E2E] via-transparent to-black/30" />

              <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
                <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-[#040E1B]/90 text-brand-cyan border border-brand-cyan/40">
                  {svc.number}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/20 text-white backdrop-blur-sm">
                  {svc.badge}
                </span>
              </div>

              <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(svc)}
                  className="p-1.5 rounded-lg bg-[#040E1B]/90 hover:bg-brand-electric text-white border border-white/20 transition-colors shadow-sm"
                  title="Edit Service"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteService(svc.id, svc.title)}
                  className="p-1.5 rounded-lg bg-[#040E1B]/90 hover:bg-red-600 text-white border border-white/20 transition-colors shadow-sm"
                  title="Delete Service"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-cyan bg-brand-cyan/10 border border-brand-cyan/20 px-2 py-0.5 rounded inline-block mb-2">
                  {svc.categoryLabel || svc.category}
                </span>
                <h3 className="text-base font-bold text-white leading-snug group-hover:text-brand-cyan transition-colors">
                  {svc.title}
                </h3>
                <p className="text-xs text-brand-textMuted line-clamp-2 mt-2 leading-relaxed">
                  {svc.shortDesc}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-brand-textMuted">
                  {svc.scope?.length || 0} Scope Deliverables
                </span>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(svc)}
                  className="text-xs text-brand-cyan font-bold hover:underline inline-flex items-center gap-1"
                >
                  <span>Edit Details</span>
                  <span>→</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredServices.length === 0 && (
        <div className="p-12 text-center rounded-3xl bg-[#0A1E2E]/40 border border-dashed border-white/10">
          <Shield className="w-10 h-10 text-brand-textMuted mx-auto mb-3 opacity-40" />
          <p className="text-sm font-bold text-white">No services found matching your filters</p>
          <p className="text-xs text-brand-textMuted mt-1">Try clearing your search term or add a new service.</p>
        </div>
      )}

      {/* Edit / Add Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div
            className="relative w-full max-w-3xl bg-[#0A1E2E] border border-brand-cyan/40 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh] space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/30">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {isNew ? 'Create New Service' : `Edit Service: ${editingService.title}`}
                  </h3>
                  <p className="text-xs text-brand-textMuted">
                    Updates will sync immediately to the Services route and consultation modals
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                className="p-1.5 rounded-lg text-brand-textMuted hover:text-white border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveServiceModal} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                    Service Title *
                  </label>
                  <input
                    type="text"
                    value={editingService.title}
                    onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                    required
                    placeholder="e.g. Armed Escort & VIP Protection Unit"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                    Service Number
                  </label>
                  <input
                    type="text"
                    value={editingService.number}
                    onChange={(e) => setEditingService({ ...editingService, number: e.target.value })}
                    placeholder="e.g. 01, 19"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                    Category Division
                  </label>
                  <select
                    value={editingService.category}
                    onChange={(e) => {
                      const cat = e.target.value;
                      const label =
                        cat === 'facility'
                          ? 'Integrated Facility Management'
                          : cat === 'payroll'
                          ? 'Payroll & Workforce Management'
                          : 'Security Guard Services';
                      setEditingService({ ...editingService, category: cat, categoryLabel: label });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none cursor-pointer"
                  >
                    <option value="security">Security Services</option>
                    <option value="facility">Facility Management</option>
                    <option value="payroll">Payroll &amp; Workforce</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                    Badge Text
                  </label>
                  <input
                    type="text"
                    value={editingService.badge}
                    onChange={(e) => setEditingService({ ...editingService, badge: e.target.value })}
                    placeholder="e.g. PSARA Compliant, Mechanized Fleet"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                  Image URL / Upload to Cloudinary
                </label>
                <div className="flex flex-wrap sm:flex-nowrap gap-2 items-center">
                  <input
                    type="text"
                    value={editingService.image}
                    onChange={(e) => setEditingService({ ...editingService, image: e.target.value })}
                    placeholder="/images/trivanta-security-team-lineup.jpg"
                    className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
                  />
                  <label className="px-3 py-2 rounded-xl bg-brand-cyan/15 hover:bg-brand-cyan/25 border border-brand-cyan/40 text-brand-cyan text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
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
                          const url = await uploadAdminImageToCloudinary(file, authHeaders, 'services');
                          setEditingService((prev) => ({ ...prev, image: url }));
                        } catch (err) {
                          setUploadError(err.message);
                        } finally {
                          setUploadingImage(false);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  {editingService.image && (
                    <img
                      src={editingService.image}
                      alt="Preview"
                      className="w-10 h-10 object-cover rounded-lg border border-white/20 flex-shrink-0"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  )}
                </div>
                {uploadError && (
                  <p className="text-[11px] text-red-400 mt-1">{uploadError}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                  Short Summary (Shown on Card)
                </label>
                <textarea
                  rows={2}
                  value={editingService.shortDesc}
                  onChange={(e) => setEditingService({ ...editingService, shortDesc: e.target.value })}
                  placeholder="Concise overview of what this service covers..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                  Full Description (Shown in Detail Modal)
                </label>
                <textarea
                  rows={3}
                  value={editingService.fullDesc}
                  onChange={(e) => setEditingService({ ...editingService, fullDesc: e.target.value })}
                  placeholder="Comprehensive scope and operational mandate..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
                />
              </div>

              {/* Scope deliverables builder */}
              <div>
                <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
                  Key Scope Deliverables (Bullet Points)
                </label>
                <div className="space-y-2 mb-3">
                  {(editingService.scope || []).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#040E1B] border border-white/5 text-xs text-white"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-cyan flex-shrink-0" />
                        <span>{item}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveScopeItem(idx)}
                        className="text-white/40 hover:text-red-400 p-1"
                        title="Remove deliverable"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newScopeItem}
                    onChange={(e) => setNewScopeItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddScopeItem();
                      }
                    }}
                    placeholder="Add a new deliverable item and press enter..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddScopeItem}
                    className="px-4 py-2 rounded-xl bg-brand-cyan/20 border border-brand-cyan/40 text-brand-cyan text-xs font-bold hover:bg-brand-cyan/30 transition-colors"
                  >
                    Add Bullet
                  </button>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-brand-textMuted hover:text-white border border-white/10"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all"
                >
                  {isNew ? 'Create & Publish Service' : 'Save Service Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
