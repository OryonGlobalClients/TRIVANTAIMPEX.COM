import React from 'react';
import { useCompanyConfig } from '../../context/ConfigContext';
import {
  Shield,
  Building,
  Users,
  Phone,
  Mail,
  MapPin,
  FileText,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Clock,
  Download
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardTab = ({ setActiveTab }) => {
  const { config, inquiries, applications, lastSaved, exportConfigJSON } = useCompanyConfig();

  const servicesCount = config.services?.length || 0;
  const industriesCount = config.industries?.length || 0;
  const locationsCount = config.presence?.keyLocations?.length || 0;
  const newInquiries = inquiries.filter(i => i.status === 'New').length;
  const newApps = applications.filter(a => a.status === 'Under Review' || a.status === 'New').length;

  const handleDownloadBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(exportConfigJSON());
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `trivanta_config_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Welcome Banner */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#07243E] via-[#0A1E2E] to-[#04111E] border border-brand-cyan/30 shadow-[0_10px_35px_rgba(0,0,0,0.5)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-cyan/10 blur-[130px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-cyan/15 border border-brand-cyan/30 text-brand-cyan text-xs font-bold uppercase tracking-wider mb-3">
              <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse" />
              <span>Executive Command Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-electric to-brand-cyan">Trivanta Admin</span>
            </h1>
            <p className="text-sm text-brand-textMuted mt-1 max-w-2xl leading-relaxed">
              Full control over all website content, contact numbers, services matrix, industry sectors, and live customer inquiries. Changes sync immediately to all website visitors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold border border-white/15 transition-all shadow-sm"
            >
              <span>Preview Live Site</span>
              <ExternalLink className="w-4 h-4 text-brand-cyan" />
            </Link>

            <button
              type="button"
              onClick={handleDownloadBackup}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download Backup</span>
            </button>
          </div>
        </div>

        {lastSaved && (
          <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-brand-cyan/80">
            <Clock className="w-3.5 h-3.5" />
            <span>Last configuration change saved at {lastSaved}</span>
          </div>
        )}
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Services Card */}
        <div
          onClick={() => setActiveTab('services')}
          className="p-5 sm:p-6 rounded-2xl bg-[#0A1E2E]/80 border border-brand-border/60 hover:border-brand-cyan/60 transition-all hover:-translate-y-1 cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-brand-electric/15 border border-brand-electric/30 flex items-center justify-center text-brand-cyan group-hover:scale-110 transition-transform">
              <Shield className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20">
              CMS ACTIVE
            </span>
          </div>
          <p className="text-xs font-bold text-brand-textMuted uppercase tracking-wider">
            Total Services
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black text-white">{servicesCount}</span>
            <span className="text-xs text-brand-cyan font-medium">Across 3 Divisions</span>
          </div>
          <p className="text-[11px] text-brand-textMuted mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
            <span>6 Security • 6 Facility • 6 Payroll</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-cyan group-hover:translate-x-1 transition-transform" />
          </p>
        </div>

        {/* Industries Card */}
        <div
          onClick={() => setActiveTab('industries')}
          className="p-5 sm:p-6 rounded-2xl bg-[#0A1E2E]/80 border border-brand-border/60 hover:border-brand-cyan/60 transition-all hover:-translate-y-1 cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-brand-cyan/15 border border-brand-cyan/30 flex items-center justify-center text-brand-cyan group-hover:scale-110 transition-transform">
              <Building className="w-6 h-6" />
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-white/90 border border-white/15">
              SECTORS
            </span>
          </div>
          <p className="text-xs font-bold text-brand-textMuted uppercase tracking-wider">
            Industry Sectors
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black text-white">{industriesCount}</span>
            <span className="text-xs text-brand-cyan font-medium">Custom Frameworks</span>
          </div>
          <p className="text-[11px] text-brand-textMuted mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
            <span>Plants, Tech Parks, Mines, etc.</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-cyan group-hover:translate-x-1 transition-transform" />
          </p>
        </div>

        {/* Customer Inquiries Card */}
        <div
          onClick={() => setActiveTab('inquiries')}
          className="p-5 sm:p-6 rounded-2xl bg-[#0A1E2E]/80 border border-brand-border/60 hover:border-brand-cyan/60 transition-all hover:-translate-y-1 cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <FileText className="w-6 h-6" />
            </div>
            {newInquiries > 0 ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse">
                {newInquiries} NEW LEADS
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-white/90">
                UP TO DATE
              </span>
            )}
          </div>
          <p className="text-xs font-bold text-brand-textMuted uppercase tracking-wider">
            Quote Inquiries
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black text-white">{inquiries.length}</span>
            <span className="text-xs text-emerald-400 font-medium">{newInquiries} Awaiting Action</span>
          </div>
          <p className="text-[11px] text-brand-textMuted mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
            <span>Direct Call &amp; Email Leads</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-cyan group-hover:translate-x-1 transition-transform" />
          </p>
        </div>

        {/* Job Applications Card */}
        <div
          onClick={() => setActiveTab('applications')}
          className="p-5 sm:p-6 rounded-2xl bg-[#0A1E2E]/80 border border-brand-border/60 hover:border-brand-cyan/60 transition-all hover:-translate-y-1 cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <Briefcase className="w-6 h-6" />
            </div>
            {newApps > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40">
                {newApps} PENDING
              </span>
            )}
          </div>
          <p className="text-xs font-bold text-brand-textMuted uppercase tracking-wider">
            Job Applications
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black text-white">{applications.length}</span>
            <span className="text-xs text-purple-400 font-medium">Field Candidates</span>
          </div>
          <p className="text-[11px] text-brand-textMuted mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
            <span>Guards, CCTV, Supervisors</span>
            <ArrowRight className="w-3.5 h-3.5 text-brand-cyan group-hover:translate-x-1 transition-transform" />
          </p>
        </div>
      </div>

      {/* Quick Navigation Control Hub */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-brand-cyan" />
          <span>Quick Control Panels</span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('company')}
            className="p-4 rounded-xl bg-[#040E1B] border border-brand-border/60 hover:border-brand-cyan/60 text-center transition-all hover:-translate-y-0.5"
          >
            <Phone className="w-5 h-5 text-brand-cyan mx-auto mb-2" />
            <p className="text-xs font-bold text-white">Contact &amp; Helplines</p>
            <p className="text-[10px] text-brand-textMuted mt-0.5">Phones &amp; Emails</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('hero')}
            className="p-4 rounded-xl bg-[#040E1B] border border-brand-border/60 hover:border-brand-cyan/60 text-center transition-all hover:-translate-y-0.5"
          >
            <Sparkles className="w-5 h-5 text-brand-cyan mx-auto mb-2" />
            <p className="text-xs font-bold text-white">Hero &amp; Home</p>
            <p className="text-[10px] text-brand-textMuted mt-0.5">Headlines &amp; Banners</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('services')}
            className="p-4 rounded-xl bg-[#040E1B] border border-brand-border/60 hover:border-brand-cyan/60 text-center transition-all hover:-translate-y-0.5"
          >
            <Shield className="w-5 h-5 text-brand-cyan mx-auto mb-2" />
            <p className="text-xs font-bold text-white">18 Services CMS</p>
            <p className="text-[10px] text-brand-textMuted mt-0.5">Edit or Add</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('industries')}
            className="p-4 rounded-xl bg-[#040E1B] border border-brand-border/60 hover:border-brand-cyan/60 text-center transition-all hover:-translate-y-0.5"
          >
            <Building className="w-5 h-5 text-brand-cyan mx-auto mb-2" />
            <p className="text-xs font-bold text-white">8 Sectors</p>
            <p className="text-[10px] text-brand-textMuted mt-0.5">Specialized Verticals</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('about')}
            className="p-4 rounded-xl bg-[#040E1B] border border-brand-border/60 hover:border-brand-cyan/60 text-center transition-all hover:-translate-y-0.5"
          >
            <MapPin className="w-5 h-5 text-brand-cyan mx-auto mb-2" />
            <p className="text-xs font-bold text-white">Presence &amp; Story</p>
            <p className="text-[10px] text-brand-textMuted mt-0.5">Cities &amp; Mission</p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className="p-4 rounded-xl bg-[#040E1B] border border-brand-border/60 hover:border-brand-cyan/60 text-center transition-all hover:-translate-y-0.5"
          >
            <Download className="w-5 h-5 text-brand-cyan mx-auto mb-2" />
            <p className="text-xs font-bold text-white">Backup &amp; Reset</p>
            <p className="text-[10px] text-brand-textMuted mt-0.5">JSON &amp; Password</p>
          </button>
        </div>
      </div>

      {/* Recent Inquiries Snippet */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Quotes */}
        <div className="p-6 rounded-3xl bg-[#0A1E2E]/70 border border-brand-border/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">Recent Quote Requests</h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className="text-xs text-brand-cyan hover:underline font-semibold"
              >
                View All ({inquiries.length}) →
              </button>
            </div>

            <div className="space-y-3">
              {inquiries.slice(0, 3).map((inq) => (
                <div key={inq.id} className="p-3.5 rounded-xl bg-[#040E1B] border border-white/5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-white">{inq.fullName}</p>
                    <p className="text-[11px] text-brand-cyan">{inq.companyName || 'Private Client'}</p>
                    <p className="text-[11px] text-brand-textMuted">{inq.serviceRequired}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    inq.status === 'New' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-white/10 text-white/80'
                  }`}>
                    {inq.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Job Applications */}
        <div className="p-6 rounded-3xl bg-[#0A1E2E]/70 border border-brand-border/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-purple-400" />
                <h4 className="text-sm font-bold text-white">Recent Job Candidates</h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('applications')}
                className="text-xs text-brand-cyan hover:underline font-semibold"
              >
                View All ({applications.length}) →
              </button>
            </div>

            <div className="space-y-3">
              {applications.slice(0, 3).map((app) => (
                <div key={app.id} className="p-3.5 rounded-xl bg-[#040E1B] border border-white/5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-white">{app.fullName}</p>
                    <p className="text-[11px] text-purple-300">{app.preferredPosition}</p>
                    <p className="text-[11px] text-brand-textMuted">{app.location}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40">
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
