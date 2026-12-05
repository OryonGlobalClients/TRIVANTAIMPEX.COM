import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCompanyConfig } from '../context/ConfigContext';
import { AdminLogin } from './AdminLogin';
import { DashboardTab } from './tabs/DashboardTab';
import { CompanyInfoTab } from './tabs/CompanyInfoTab';
import { HeroHomeTab } from './tabs/HeroHomeTab';
import { ServicesTab } from './tabs/ServicesTab';
import { IndustriesTab } from './tabs/IndustriesTab';
import { AboutPresenceTab } from './tabs/AboutPresenceTab';
import { InquiriesTab } from './tabs/InquiriesTab';
import { ApplicationsTab } from './tabs/ApplicationsTab';
import { CloudinaryTab } from './tabs/CloudinaryTab';
import { SettingsTab } from './tabs/SettingsTab';
import {
  LayoutDashboard,
  Building,
  Sparkles,
  Shield,
  FileText,
  Briefcase,
  MapPin,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  User,
  Radio,
  CheckCircle2,
  Cloud
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminPortal = () => {
  const { isAuthenticated, adminUser, logout, loading } = useAuth();
  const { inquiries, applications, config } = useCompanyConfig();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // If loading session
  if (loading) {
    return (
      <div className="min-h-screen bg-[#040D1A] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-cyan border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-brand-textMuted uppercase tracking-widest font-semibold">
            Checking Admin Authentication...
          </p>
        </div>
      </div>
    );
  }

  // If not logged in, show the sleek Login screen
  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  const newInquiries = inquiries.filter(i => i.status === 'New').length;
  const newApps = applications.filter(a => a.status === 'Under Review' || a.status === 'New').length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'company', label: 'Company & Contact', icon: Building },
    { id: 'hero', label: 'Hero & Home', icon: Sparkles },
    { id: 'services', label: 'Services Matrix CMS', icon: Shield, badge: config.services?.length || 18 },
    { id: 'industries', label: 'Specialized Sectors', icon: Building, badge: config.industries?.length || 8 },
    { id: 'about', label: 'About & Locations', icon: MapPin },
    { id: 'inquiries', label: 'Quotes & Inquiries', icon: FileText, badge: newInquiries > 0 ? `${newInquiries} new` : inquiries.length, alert: newInquiries > 0 },
    { id: 'applications', label: 'Career Applicants', icon: Briefcase, badge: newApps > 0 ? `${newApps} new` : applications.length, alert: newApps > 0 },
    { id: 'cloudinary', label: 'Cloudinary Media', icon: Cloud },
    { id: 'settings', label: 'Backups & Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-[#040E1B] text-white flex flex-col font-sans selection:bg-brand-cyan selection:text-[#040D1A]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#061426]/95 backdrop-blur-md border-b border-brand-border/60 py-3 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-white"
            aria-label="Toggle menu"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5 text-brand-cyan" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0070E0] to-[#00D4FF] flex items-center justify-center text-white shadow-[0_0_15px_rgba(0,212,255,0.4)]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-extrabold text-sm text-white tracking-wider">TRIVANTA</span>
                <span className="font-bold text-sm text-brand-cyan tracking-wider">ADMIN</span>
              </div>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-brand-textMuted mt-0.5">
                Live CMS Command Center
              </p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
            <span>Live Sync Active</span>
          </div>

          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-white/10 text-xs">
            <div className="w-7 h-7 rounded-full bg-brand-cyan/20 border border-brand-cyan/40 flex items-center justify-center text-brand-cyan">
              <User className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="font-bold text-white leading-none">{adminUser?.username || 'trivanta'}</p>
              <p className="text-[10px] text-brand-textMuted mt-0.5">Super Admin</p>
            </div>
          </div>

          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-semibold border border-white/10 transition-colors"
          >
            <span>Live Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-brand-cyan" />
          </Link>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600/15 hover:bg-red-600/25 text-red-300 border border-red-500/30 text-xs font-semibold transition-colors cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Body with Sidebar + Content */}
      <div className="flex-1 flex min-h-[calc(100vh-61px)]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 bg-[#061426] border-r border-brand-border/60 flex-col justify-between p-4 flex-shrink-0">
          <nav className="space-y-1.5">
            <div className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-wider text-brand-textMuted">
              Management Modules
            </div>

            {navItems.map(item => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#0070E0] to-[#00A8FF] text-white shadow-glow-sm'
                      : 'text-brand-textMuted hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <IconComp className={`w-4 h-4 ${isActive ? 'text-white' : 'text-brand-cyan'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                        isActive
                          ? 'bg-white/25 text-white'
                          : item.alert
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-[#040E1B] text-brand-cyan border border-white/10'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-3.5 rounded-2xl bg-[#040E1B] border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-cyan" />
              <span>Instant Public Sync</span>
            </div>
            <p className="text-[10px] text-brand-textMuted leading-relaxed">
              Every save writes to the active portal store, immediately updating what visitors see on desktop and mobile.
            </p>
          </div>
        </aside>

        {/* Mobile Slide-over Drawer */}
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="fixed top-0 bottom-0 left-0 w-72 bg-[#061426] border-r border-brand-border p-5 z-50 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-brand-cyan" />
                    <span className="font-black text-sm text-white">ADMIN MENU</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="p-1 rounded-lg text-white/60 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {navItems.map(item => {
                    const IconComp = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileSidebarOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                          isActive
                            ? 'bg-gradient-to-r from-brand-electric to-brand-cyan text-white'
                            : 'text-brand-textMuted hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <IconComp className="w-4 h-4" />
                          <span>{item.label}</span>
                        </div>
                        {item.badge !== undefined && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white font-mono">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-2">
                <Link
                  to="/"
                  className="w-full py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-brand-cyan" />
                  <span>Preview Website</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full py-2.5 rounded-xl bg-red-600/20 text-red-300 text-xs font-bold flex items-center justify-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && <DashboardTab setActiveTab={setActiveTab} />}
          {activeTab === 'company' && <CompanyInfoTab />}
          {activeTab === 'hero' && <HeroHomeTab />}
          {activeTab === 'services' && <ServicesTab />}
          {activeTab === 'industries' && <IndustriesTab />}
          {activeTab === 'about' && <AboutPresenceTab />}
          {activeTab === 'inquiries' && <InquiriesTab />}
          {activeTab === 'applications' && <ApplicationsTab />}
          {activeTab === 'cloudinary' && <CloudinaryTab />}
          {activeTab === 'settings' && <SettingsTab setActiveTab={setActiveTab} />}
        </main>
      </div>
    </div>
  );
};
