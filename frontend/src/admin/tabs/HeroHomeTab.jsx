import React, { useState } from 'react';
import { useCompanyConfig } from '../../context/ConfigContext';
import { Sparkles, Save, Check, Award, Zap, ShieldCheck } from 'lucide-react';

export const HeroHomeTab = () => {
  const { config, updateConfig } = useCompanyConfig();

  const [formData, setFormData] = useState({
    eyebrow: config.eyebrow || '',
    headlineFirst: config.headlineFirst || '',
    headlineSecond: config.headlineSecond || '',
    trinity: config.trinity || '',
    corporateCommitment: config.corporateCommitment || '',
    promises: config.promises ? JSON.parse(JSON.stringify(config.promises)) : [],
    presenceHeader: {
      headline: config.presence?.headline || '',
      tagline: config.presence?.tagline || '',
      description: config.presence?.description || ''
    }
  });

  const [savedMessage, setSavedMessage] = useState('');

  const handlePromiseChange = (index, field, value) => {
    const updated = [...formData.promises];
    updated[index] = { ...updated[index], [field]: value };
    setFormData(prev => ({ ...prev, promises: updated }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      ...config,
      eyebrow: formData.eyebrow,
      headlineFirst: formData.headlineFirst,
      headlineSecond: formData.headlineSecond,
      trinity: formData.trinity,
      corporateCommitment: formData.corporateCommitment,
      promises: formData.promises,
      presence: {
        ...config.presence,
        headline: formData.presenceHeader.headline,
        tagline: formData.presenceHeader.tagline,
        description: formData.presenceHeader.description
      }
    };

    updateConfig(updated);
    setSavedMessage('Hero section & Promises commitments saved successfully! Live on site.');
    setTimeout(() => setSavedMessage(''), 4000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-cyan" />
            <span>Hero Headline &amp; Homepage Guarantees</span>
          </h2>
          <p className="text-xs text-brand-textMuted mt-1">
            Customize the cinematic hero headline, value propositions, and PDF official guarantees shown on the Home route.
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

      {/* Hero Content Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider pb-3 border-b border-white/10 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-cyan" />
          <span>Main Hero Headlines &amp; Statements</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Eyebrow Badge Text (Top pill)
            </label>
            <input
              type="text"
              value={formData.eyebrow}
              onChange={(e) => setFormData({ ...formData, eyebrow: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Headline Line 1 (Accent Line)
            </label>
            <input
              type="text"
              value={formData.headlineFirst}
              onChange={(e) => setFormData({ ...formData, headlineFirst: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Headline Line 2 (Solid White Line)
            </label>
            <input
              type="text"
              value={formData.headlineSecond}
              onChange={(e) => setFormData({ ...formData, headlineSecond: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Corporate Commitment Statement (Hero subtext)
            </label>
            <textarea
              rows={2}
              value={formData.corporateCommitment}
              onChange={(e) => setFormData({ ...formData, corporateCommitment: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* PDF Page 8: 4 Commitments & Promises */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-brand-cyan" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              PDF Page 8 Commitments: "More Than a Service — A Promise"
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-brand-cyan/15 text-brand-cyan">
            4 GUARANTEES
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {formData.promises.map((promise, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-[#040E1B] border border-brand-border/60 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-brand-cyan font-mono">
                  PROMISE 0{idx + 1}
                </span>
                <span className="text-[10px] text-brand-textMuted uppercase">
                  Icon: {promise.iconName}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-white/80 uppercase mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={promise.title}
                  onChange={(e) => handlePromiseChange(idx, 'title', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A1E2E] border border-white/10 text-white text-xs focus:border-brand-cyan focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-white/80 uppercase mb-1">
                  Subtitle Badge
                </label>
                <input
                  type="text"
                  value={promise.subtitle}
                  onChange={(e) => handlePromiseChange(idx, 'subtitle', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A1E2E] border border-white/10 text-white text-xs focus:border-brand-cyan focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-white/80 uppercase mb-1">
                  Detailed Description
                </label>
                <textarea
                  rows={2}
                  value={promise.description}
                  onChange={(e) => handlePromiseChange(idx, 'description', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A1E2E] border border-white/10 text-white text-xs focus:border-brand-cyan focus:outline-none leading-relaxed"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Presence Header Text */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider pb-3 border-b border-white/10 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-cyan" />
          <span>PDF Page 10 Geographic Footprint Section Header</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Section Headline
            </label>
            <input
              type="text"
              value={formData.presenceHeader.headline}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  presenceHeader: { ...formData.presenceHeader, headline: e.target.value }
                })
              }
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Tagline
            </label>
            <input
              type="text"
              value={formData.presenceHeader.tagline}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  presenceHeader: { ...formData.presenceHeader, tagline: e.target.value }
                })
              }
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Description Text
            </label>
            <textarea
              rows={2}
              value={formData.presenceHeader.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  presenceHeader: { ...formData.presenceHeader, description: e.target.value }
                })
              }
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* Bottom Save Bar */}
      <div className="flex items-center justify-end gap-3 pt-4">
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-sm font-bold shadow-glow-sm hover:shadow-glow transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save Hero &amp; Homepage Settings</span>
        </button>
      </div>
    </form>
  );
};
