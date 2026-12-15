import React, { useState } from 'react';
import { useCompanyConfig } from '../../context/ConfigContext';
import { MapPin, Plus, Trash2, Save, Check } from 'lucide-react';

export const AboutPresenceTab = () => {
  const { config, updateConfig } = useCompanyConfig();

  const [formData, setFormData] = useState({
    keyLocations: config.presence?.keyLocations ? JSON.parse(JSON.stringify(config.presence.keyLocations)) : []
  });

  const [newLocation, setNewLocation] = useState({ name: '', state: '', highlight: '', address: '' });
  const [showAddLocation, setShowAddLocation] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');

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
      presence: {
        ...config.presence,
        keyLocations: formData.keyLocations
      }
    };
    updateConfig(updated);
    setSavedMessage('Geographic Locations saved successfully!');
    setTimeout(() => setSavedMessage(''), 4000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-brand-cyan" />
            <span>Geographic Footprint &amp; Locations</span>
          </h2>
          <p className="text-xs text-brand-textMuted mt-1">
            Manage key operating cities and regional presence across India.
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
