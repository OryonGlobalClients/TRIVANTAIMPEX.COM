import React, { useState } from 'react';
import { useCompanyConfig } from '../../context/ConfigContext';
import { MapPin, Target, Compass, Award, Plus, Trash2, Save, Check, X, CheckCircle2 } from 'lucide-react';

export const AboutPresenceTab = () => {
  const { config, updateConfig } = useCompanyConfig();

  const [formData, setFormData] = useState({
    aboutHeadline: config.aboutHeadline || '',
    aboutDescription: config.aboutDescription || '',
    aboutExtended: config.aboutExtended || '',
    managementExperience: config.managementExperience || '',
    vision: config.vision || '',
    mission: config.mission || '',
    missionPoints: config.missionPoints ? [...config.missionPoints] : [],
    keyLocations: config.presence?.keyLocations ? JSON.parse(JSON.stringify(config.presence.keyLocations)) : []
  });

  const [newMissionPoint, setNewMissionPoint] = useState('');
  const [newLocation, setNewLocation] = useState({ name: '', state: '', highlight: '', address: '' });
  const [showAddLocation, setShowAddLocation] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');

  const handleAddMissionPoint = () => {
    if (!newMissionPoint.trim()) return;
    setFormData(prev => ({
      ...prev,
      missionPoints: [...prev.missionPoints, newMissionPoint.trim()]
    }));
    setNewMissionPoint('');
  };

  const handleRemoveMissionPoint = (idx) => {
    setFormData(prev => ({
      ...prev,
      missionPoints: prev.missionPoints.filter((_, i) => i !== idx)
    }));
  };

  const handleAddLocation = () => {
    if (!newLocation.name.trim()) return;
    setFormData(prev => ({
      ...prev,
      keyLocations: [...prev.keyLocations, { ...newLocation }]
    }));
    setNewLocation({ name: '', state: '', highlight: '', address: '' });
    setShowAddLocation(false);
  };

  const handleRemoveLocation = (idx) => {
    setFormData(prev => ({
      ...prev,
      keyLocations: prev.keyLocations.filter((_, i) => i !== idx)
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      ...config,
      aboutHeadline: formData.aboutHeadline,
      aboutDescription: formData.aboutDescription,
      aboutExtended: formData.aboutExtended,
      managementExperience: formData.managementExperience,
      vision: formData.vision,
      mission: formData.mission,
      missionPoints: formData.missionPoints,
      presence: {
        ...config.presence,
        keyLocations: formData.keyLocations
      }
    };
    updateConfig(updated);
    setSavedMessage('About narrative, Vision/Mission, and Geographic Locations saved successfully!');
    setTimeout(() => setSavedMessage(''), 4000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-brand-cyan" />
            <span>Company Story, Vision &amp; Geographic Footprint</span>
          </h2>
          <p className="text-xs text-brand-textMuted mt-1">
            Edit the corporate narrative, 15+ years experience statement, vision, mission points, and key operating cities across India.
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all flex-shrink-0 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save Changes</span>
        </button>
      </div>

      {savedMessage && (
        <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs flex items-center gap-2 animate-fadeIn">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{savedMessage}</span>
        </div>
      )}

      {/* About Narrative Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider pb-3 border-b border-white/10 flex items-center gap-2">
          <Award className="w-4 h-4 text-brand-cyan" />
          <span>About Section Narrative</span>
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
              About Headline
            </label>
            <input
              type="text"
              value={formData.aboutHeadline}
              onChange={(e) => setFormData({ ...formData, aboutHeadline: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
              Primary About Description
            </label>
            <textarea
              rows={3}
              value={formData.aboutDescription}
              onChange={(e) => setFormData({ ...formData, aboutDescription: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
              Extended Company Story
            </label>
            <textarea
              rows={3}
              value={formData.aboutExtended}
              onChange={(e) => setFormData({ ...formData, aboutExtended: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
              15+ Years Management Experience Statement
            </label>
            <textarea
              rows={2}
              value={formData.managementExperience}
              onChange={(e) => setFormData({ ...formData, managementExperience: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* Vision & Mission Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider pb-3 border-b border-white/10 flex items-center gap-2">
          <Compass className="w-4 h-4 text-brand-cyan" />
          <span>Vision &amp; Mission Mandates (PDF Page 3)</span>
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
              Corporate Vision Statement
            </label>
            <textarea
              rows={2}
              value={formData.vision}
              onChange={(e) => setFormData({ ...formData, vision: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
              General Mission Statement
            </label>
            <textarea
              rows={2}
              value={formData.mission}
              onChange={(e) => setFormData({ ...formData, mission: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
            />
          </div>

          {/* Mission Bullet Points */}
          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Specific Mission Pillars (Bullet Points)
            </label>
            <div className="space-y-2 mb-3">
              {formData.missionPoints.map((pt, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-3 p-3 rounded-xl bg-[#040E1B] border border-white/5 text-xs text-white"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-cyan flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{pt}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveMissionPoint(idx)}
                    className="text-white/40 hover:text-red-400 p-1 flex-shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newMissionPoint}
                onChange={(e) => setNewMissionPoint(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddMissionPoint();
                  }
                }}
                placeholder="Add a new mission pillar..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddMissionPoint}
                className="px-4 py-2 rounded-xl bg-brand-cyan/20 border border-brand-cyan/40 text-brand-cyan text-xs font-bold hover:bg-brand-cyan/30"
              >
                Add Pillar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Geographic Footprint Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-cyan" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Operating Cities &amp; State Footprint ({formData.keyLocations.length} Locations)
            </h3>
          </div>

          <button
            type="button"
            onClick={() => setShowAddLocation(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/30 text-xs font-bold hover:bg-brand-cyan/25"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add City</span>
          </button>
        </div>

        {/* Add City Drawer Form */}
        {showAddLocation && (
          <div className="p-4 rounded-2xl bg-[#040E1B] border border-brand-cyan/40 space-y-3">
            <h4 className="text-xs font-bold text-brand-cyan uppercase">Add New Location</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={newLocation.name}
                onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
                placeholder="City Name (e.g. Sambalpur)"
                className="px-3 py-2 rounded-lg bg-[#0A1E2E] border border-white/10 text-xs text-white"
              />
              <input
                type="text"
                value={newLocation.state}
                onChange={(e) => setNewLocation({ ...newLocation, state: e.target.value })}
                placeholder="State (e.g. Odisha)"
                className="px-3 py-2 rounded-lg bg-[#0A1E2E] border border-white/10 text-xs text-white"
              />
              <input
                type="text"
                value={newLocation.highlight}
                onChange={(e) => setNewLocation({ ...newLocation, highlight: e.target.value })}
                placeholder="Badge (e.g. Regional Command Hub)"
                className="px-3 py-2 rounded-lg bg-[#0A1E2E] border border-white/10 text-xs text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddLocation(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-brand-textMuted border border-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddLocation}
                className="px-4 py-1.5 rounded-lg text-xs font-bold bg-brand-cyan text-[#040D1A]"
              >
                Save Location
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {formData.keyLocations.map((loc, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#040E1B] border border-brand-border/60 flex items-start justify-between gap-3 group"
            >
              <div>
                <p className="text-sm font-bold text-white">{loc.name}</p>
                <p className="text-xs text-brand-textMuted">{loc.state}</p>
                <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-semibold bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/20">
                  {loc.highlight}
                </span>
                {loc.address && (
                  <p className="text-[10px] text-brand-textMuted mt-1 leading-snug">{loc.address}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleRemoveLocation(idx)}
                className="p-1 rounded text-white/30 hover:text-red-400 transition-colors"
                title="Remove location"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Save Bar */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-sm font-bold shadow-glow-sm hover:shadow-glow transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save About, Mission &amp; Locations</span>
        </button>
      </div>
    </form>
  );
};
