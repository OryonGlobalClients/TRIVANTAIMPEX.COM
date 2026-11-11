import React, { useState } from 'react';
import { useCompanyConfig } from '../../context/ConfigContext';
import { Phone, Mail, MapPin, Building, Globe, Check, Save, RotateCcw, AlertCircle, Sparkles } from 'lucide-react';

export const CompanyInfoTab = () => {
  const { config, updateConfig } = useCompanyConfig();

  const [formData, setFormData] = useState({
    name: config.name || '',
    shortName: config.shortName || '',
    legalName: config.legalName || '',
    tagline: config.tagline || '',
    subTagline: config.subTagline || '',
    subtitle: config.subtitle || '',
    motto: config.motto || '',
    trinity: config.trinity || '',
    eyebrow: config.eyebrow || '',
    contact: {
      primaryPhone: config.contact?.primaryPhone || '',
      phoneDisplay: config.contact?.phoneDisplay || '',
      supportPhone: config.contact?.supportPhone || '',
      email: config.contact?.email || '',
      supportEmail: config.contact?.supportEmail || '',
      workingHours: config.contact?.workingHours || '',
      headquarters: config.contact?.headquarters || '',
      regionalOffice: config.contact?.regionalOffice || '',
      registeredOffice: config.contact?.registeredOffice || '',
      socialLinks: {
        linkedin: config.contact?.socialLinks?.linkedin || '',
        twitter: config.contact?.socialLinks?.twitter || '',
        facebook: config.contact?.socialLinks?.facebook || '',
        instagram: config.contact?.socialLinks?.instagram || ''
      }
    }
  });

  const [savedMessage, setSavedMessage] = useState('');

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleContactChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value
      }
    }));
  };

  const handleSocialChange = (platform, value) => {
    setFormData(prev => ({
      ...prev,
      contact: {
        ...prev.contact,
        socialLinks: {
          ...prev.contact.socialLinks,
          [platform]: value
        }
      }
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      ...config,
      ...formData,
      contact: {
        ...config.contact,
        ...formData.contact,
        socialLinks: {
          ...config.contact?.socialLinks,
          ...formData.contact.socialLinks
        }
      }
    };
    updateConfig(updated);
    setSavedMessage('Company & Contact information saved successfully! Updates are live on the website.');
    setTimeout(() => setSavedMessage(''), 4000);
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 animate-fadeIn">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Building className="w-5 h-5 text-brand-cyan" />
            <span>Company Branding &amp; Contact Details</span>
          </h2>
          <p className="text-xs text-brand-textMuted mt-1">
            Edit phone numbers, official email addresses, headquarters, and brand slogans displayed across all headers, footers, and floating buttons.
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

      {/* General Identity Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
          <Sparkles className="w-4 h-4 text-brand-cyan" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Brand Identity &amp; Slogans
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Company Full Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Short Display Name
            </label>
            <input
              type="text"
              value={formData.shortName}
              onChange={(e) => handleChange('shortName', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Official Registered Legal Name
            </label>
            <input
              type="text"
              value={formData.legalName}
              onChange={(e) => handleChange('legalName', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Primary Tagline
            </label>
            <input
              type="text"
              value={formData.tagline}
              onChange={(e) => handleChange('tagline', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Corporate Motto
            </label>
            <input
              type="text"
              value={formData.motto}
              onChange={(e) => handleChange('motto', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Three-Pillar Trinity Statement
            </label>
            <input
              type="text"
              value={formData.trinity}
              onChange={(e) => handleChange('trinity', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Hero Eyebrow Tagline
            </label>
            <input
              type="text"
              value={formData.eyebrow}
              onChange={(e) => handleChange('eyebrow', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Direct Contact Phone & Emails Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
          <Phone className="w-4 h-4 text-brand-cyan" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Telephones, WhatsApp &amp; Email Desks
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Primary Phone (Used for Click-to-Call &amp; WhatsApp)
            </label>
            <input
              type="text"
              value={formData.contact.primaryPhone}
              onChange={(e) => handleContactChange('primaryPhone', e.target.value)}
              placeholder="+91 89262 79409"
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
            <p className="text-[10px] text-brand-textMuted mt-1">Updates floating button and top phone links</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Display Phone Format
            </label>
            <input
              type="text"
              value={formData.contact.phoneDisplay}
              onChange={(e) => handleContactChange('phoneDisplay', e.target.value)}
              placeholder="+91 89262 79409"
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              24/7 Operations Desk Hours
            </label>
            <input
              type="text"
              value={formData.contact.workingHours}
              onChange={(e) => handleContactChange('workingHours', e.target.value)}
              placeholder="24/7 Rapid Response Desk"
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              General Inquiries Email
            </label>
            <input
              type="email"
              value={formData.contact.email}
              onChange={(e) => handleContactChange('email', e.target.value)}
              placeholder="info@trivantaimpex.com"
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              HR &amp; Careers Email
            </label>
            <input
              type="email"
              value={formData.contact.supportEmail}
              onChange={(e) => handleContactChange('supportEmail', e.target.value)}
              placeholder="careers@trivantaimpex.com"
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Corporate Physical Addresses Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
          <MapPin className="w-4 h-4 text-brand-cyan" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Office Locations &amp; Registered Addresses
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Corporate Headquarters Address
            </label>
            <textarea
              rows={2}
              value={formData.contact.headquarters}
              onChange={(e) => handleContactChange('headquarters', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Registered Office Address (PDF Page 10)
            </label>
            <textarea
              rows={2}
              value={formData.contact.registeredOffice}
              onChange={(e) => handleContactChange('registeredOffice', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Regional Operations Office
            </label>
            <textarea
              rows={2}
              value={formData.contact.regionalOffice}
              onChange={(e) => handleContactChange('regionalOffice', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* Social Media Links Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
          <Globe className="w-4 h-4 text-brand-cyan" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Social Media &amp; Web Links
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              LinkedIn Page URL
            </label>
            <input
              type="url"
              value={formData.contact.socialLinks.linkedin}
              onChange={(e) => handleSocialChange('linkedin', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Twitter / X URL
            </label>
            <input
              type="url"
              value={formData.contact.socialLinks.twitter}
              onChange={(e) => handleSocialChange('twitter', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Facebook Page URL
            </label>
            <input
              type="url"
              value={formData.contact.socialLinks.facebook}
              onChange={(e) => handleSocialChange('facebook', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-2">
              Instagram Profile URL
            </label>
            <input
              type="url"
              value={formData.contact.socialLinks.instagram}
              onChange={(e) => handleSocialChange('instagram', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs sm:text-sm focus:border-brand-cyan focus:outline-none"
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
          <span>Save All Company &amp; Contact Changes</span>
        </button>
      </div>
    </form>
  );
};
