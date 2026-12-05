import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCompanyConfig } from '../../context/ConfigContext';
import {
  Lock,
  Download,
  Upload,
  RotateCcw,
  Shield,
  Check,
  AlertCircle,
  AlertTriangle,
  Cloud,
  ArrowRight
} from 'lucide-react';

export const SettingsTab = ({ setActiveTab }) => {
  const { adminUser, updateCredentials, resetPasswordToDefault } = useAuth();
  const { exportConfigJSON, importConfigJSON, resetConfig } = useCompanyConfig();

  // Credentials State
  const [newUsername, setNewUsername] = useState(adminUser?.username || 'trivanta');
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMessage, setPwdMessage] = useState({ text: '', type: '' });

  // Backup / Import State
  const [jsonText, setJsonText] = useState('');
  const [importMessage, setImportMessage] = useState({ text: '', type: '' });
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdMessage({ text: '', type: '' });

    if (newPass && newPass !== confirmPass) {
      setPwdMessage({ text: 'New passwords do not match.', type: 'error' });
      return;
    }

    setPwdSaving(true);
    try {
      const res = await updateCredentials(
        currPass,
        newUsername.trim() !== (adminUser?.username || '') ? newUsername.trim() : '',
        newPass
      );
      if (res.success) {
        setPwdMessage({ text: res.message || 'Credentials saved to MongoDB.', type: 'success' });
        setCurrPass('');
        setNewPass('');
        setConfirmPass('');
      } else {
        setPwdMessage({ text: res.error || 'Failed to update credentials.', type: 'error' });
      }
    } finally {
      setPwdSaving(false);
    }
  };

  const handleDownloadBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(exportConfigJSON());
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `trivanta_config_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target.result;
      setJsonText(content);
    };
    reader.readAsText(file);
  };

  const handleImportSubmit = (e) => {
    e.preventDefault();
    if (!jsonText.trim()) return;

    const res = importConfigJSON(jsonText);
    if (res.success) {
      setImportMessage({ text: 'Configuration restored successfully! All pages updated.', type: 'success' });
      setJsonText('');
    } else {
      setImportMessage({ text: res.error || 'Failed to import JSON.', type: 'error' });
    }
  };

  const handleFactoryReset = () => {
    resetConfig();
    setResetModalOpen(false);
    alert('Website content successfully reset to factory defaults.');
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Header */}
      <div className="p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-brand-cyan" />
          <h2 className="text-xl font-bold text-white">System Settings &amp; Backups</h2>
        </div>
        <p className="text-xs text-brand-textMuted mt-1">
          Manage admin access credentials, download full JSON site backups, or reset content to factory defaults.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Security & Password Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-brand-cyan" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Admin Login ID &amp; Password (MongoDB)
              </h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/30">
              DB SYNCED
            </span>
          </div>

          {pwdMessage.text && (
            <div
              className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                pwdMessage.type === 'success'
                  ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                  : 'bg-red-950/70 border-red-500/50 text-red-200'
              }`}
            >
              {pwdMessage.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              )}
              <span>{pwdMessage.text}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                Admin Login ID
              </label>
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                required
                placeholder="trivanta"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                Current Password *
              </label>
              <input
                type="password"
                value={currPass}
                onChange={(e) => setCurrPass(e.target.value)}
                required
                placeholder="Enter current password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                New Password (Optional if changing ID only)
              </label>
              <input
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Enter new password (min 6 characters)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-white/90 uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Re-type new password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs focus:border-brand-cyan focus:outline-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await resetPasswordToDefault();
                  if (res.success) {
                    setNewUsername('trivanta');
                    setPwdMessage({ text: res.message, type: 'success' });
                  } else {
                    setPwdMessage({ text: res.error, type: 'error' });
                  }
                }}
                className="text-[11px] text-brand-textMuted hover:text-brand-cyan underline"
              >
                Reset to default (trivanta / trivanta@2026)
              </button>

              <button
                type="submit"
                disabled={pwdSaving}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow disabled:opacity-50 transition-all"
              >
                {pwdSaving ? 'Saving to DB...' : 'Save Credentials'}
              </button>
            </div>
          </form>
        </div>

        {/* JSON Backup & Migration */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0A1E2E]/60 border border-brand-border/60 space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-white/10">
            <Download className="w-4 h-4 text-brand-cyan" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Export / Import Website Data
            </h3>
          </div>

          <p className="text-xs text-brand-textMuted leading-relaxed">
            Download a portable JSON snapshot containing all current services, phone numbers, custom texts, and sectors. You can store it safely or restore it anytime.
          </p>

          <button
            type="button"
            onClick={handleDownloadBackup}
            className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-brand-cyan" />
            <span>Download Full Website JSON Backup</span>
          </button>

          {importMessage.text && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                importMessage.type === 'success'
                  ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
                  : 'bg-red-950/70 border-red-500/50 text-red-200'
              }`}
            >
              {importMessage.type === 'success' ? (
                <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              )}
              <span>{importMessage.text}</span>
            </div>
          )}

          <form onSubmit={handleImportSubmit} className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white/90 uppercase tracking-wider">
                Restore From Backup JSON
              </label>
              <label className="text-[11px] text-brand-cyan hover:underline cursor-pointer flex items-center gap-1">
                <Upload className="w-3 h-3" />
                <span>Upload File</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              rows={4}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder="Paste JSON configuration or upload a .json backup file..."
              className="w-full px-3.5 py-2 rounded-xl bg-[#040E1B] border border-brand-border/70 text-white text-xs font-mono focus:border-brand-cyan focus:outline-none"
            />

            <button
              type="submit"
              disabled={!jsonText.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow disabled:opacity-40 transition-all cursor-pointer"
            >
              Apply Restored Configuration
            </button>
          </form>
        </div>
      </div>

      {/* Cloudinary Connect Callout */}
      {setActiveTab && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-[#07243E] to-[#0A1E2E] border border-brand-cyan/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-brand-cyan/15 border border-brand-cyan/30 flex items-center justify-center text-brand-cyan flex-shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Cloudinary Account &amp; CDN Media Hosting</h3>
              <p className="text-xs text-brand-textMuted mt-0.5">
                Connect your Cloud Name, API Key, and API Secret to upload and host images directly in Cloudinary.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('cloudinary')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all flex-shrink-0 cursor-pointer"
          >
            <span>Open Cloudinary Connect</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Danger Zone: Factory Reset */}
      <div className="p-6 sm:p-8 rounded-3xl bg-red-950/20 border border-red-500/40 space-y-4">
        <div className="flex items-center gap-2 text-red-400">
          <AlertTriangle className="w-5 h-5" />
          <h3 className="text-sm font-bold uppercase tracking-wider">Danger Zone</h3>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-white">Reset to Official Factory Defaults</p>
            <p className="text-xs text-brand-textMuted mt-0.5">
              Clears all local customizations and restores the official initial PDF configuration.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-red-600/80 hover:bg-red-600 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2 flex-shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Everything</span>
          </button>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div
            className="relative w-full max-w-md bg-[#0A1E2E] border border-red-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-lg font-bold text-white">Confirm Factory Reset</h3>
              <p className="text-xs text-brand-textMuted mt-2 leading-relaxed">
                This will delete any custom edits you made to phone numbers, services, and sector texts, restoring original defaults. Are you sure?
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold text-brand-textMuted hover:text-white border border-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFactoryReset}
                className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg"
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
