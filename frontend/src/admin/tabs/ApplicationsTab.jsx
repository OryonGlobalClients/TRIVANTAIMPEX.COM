import React, { useState } from 'react';
import { useCompanyConfig } from '../../context/ConfigContext';
import { Briefcase, Search, Phone, Mail, MapPin, Trash2, Download, Calendar, FileText } from 'lucide-react';

export const ApplicationsTab = () => {
  const { applications, updateApplicationStatus, deleteApplication } = useCompanyConfig();

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = applications.filter((app) => {
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (app.fullName || '').toLowerCase().includes(q) ||
      (app.preferredPosition || '').toLowerCase().includes(q) ||
      (app.phone || '').toLowerCase().includes(q) ||
      (app.location || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const exportCSV = () => {
    if (applications.length === 0) {
      alert('No applications to export');
      return;
    }
    const headers = [
      'ID', 'Date', 'Full Name', 'DOB', 'Father Name', 'Mother Name',
      'Gender', 'Marital Status', 'Phone', 'Email', 'Address',
      'Preferred Position', 'Interested Location', 'Aadhaar', 'PAN', 'UAN',
      'Bank Account Holder', 'Bank Name', 'Account Number', 'IFSC Code',
      'Photo File', 'Signature File', 'Resume File', 'Status'
    ];
    const esc = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = applications.map(a => [
      a.id,
      a.createdAt ? new Date(a.createdAt).toLocaleString() : '',
      esc(a.fullName),
      esc(a.dob),
      esc(a.fatherName),
      esc(a.motherName),
      esc(a.gender),
      esc(a.maritalStatus),
      esc(a.phone),
      esc(a.email),
      esc(a.address),
      esc(a.preferredPosition),
      esc(a.location),
      esc(a.aadhaarNumber),
      esc(a.panNumber),
      esc(a.uanNumber),
      esc(a.bankAccountHolderName),
      esc(a.bankName),
      esc(a.accountNumber),
      esc(a.ifscCode),
      esc(a.photoFileName),
      esc(a.signatureFileName),
      esc(a.resumeFileName),
      a.status || 'Under Review'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `trivanta_candidates_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Shortlisted':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Interviewed':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'Hired':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'Archived':
        return 'bg-white/10 text-brand-textMuted border-white/20';
      default:
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-purple-400" />
            <h2 className="text-xl font-bold text-white">Career Applicants ({applications.length})</h2>
          </div>
          <p className="text-xs text-brand-textMuted mt-1">
            Recruitment submissions from the Careers portal. Track applicant statuses and review credentials.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCSV}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all flex-shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export Candidates CSV</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-[#0A1E2E]/60 border border-brand-border/60">
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'Under Review', 'Shortlisted', 'Interviewed', 'Hired', 'Archived'].map(st => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === st
                  ? 'bg-purple-400 text-[#040D1A] shadow-glow-sm'
                  : 'bg-[#040E1B] text-brand-textMuted hover:text-white border border-brand-border/50'
              }`}
            >
              {st === 'all' ? `All (${applications.length})` : st}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-textMuted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search candidate name, role, city..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#040E1B] border border-brand-border/60 text-xs text-white placeholder-brand-textMuted/60 focus:outline-none focus:border-brand-cyan"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-3xl border border-brand-border/60 bg-[#0A1E2E]/70 shadow-2xl">
        <table className="w-full min-w-[760px] text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-[#040E1B]/80 text-[11px] font-bold text-brand-textMuted uppercase tracking-wider">
              <th className="p-4">Candidate</th>
              <th className="p-4">Applied Position</th>
              <th className="p-4">Location</th>
              <th className="p-4">Resume / CV</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-xs">
            {filtered.map((app) => (
              <tr key={app.id} className="hover:bg-white/5 transition-colors">
                <td className="p-4">
                  <p className="font-bold text-white text-sm">{app.fullName}</p>
                  <a
                    href={`tel:${(app.phone || '').replace(/\s+/g, '')}`}
                    className="text-brand-cyan hover:underline flex items-center gap-1 text-[11px] mt-0.5"
                  >
                    <Phone className="w-3 h-3" />
                    <span>{app.phone}</span>
                  </a>
                  {app.email && (
                    <a
                      href={`mailto:${app.email}`}
                      className="text-brand-textMuted hover:text-white flex items-center gap-1 text-[10px] mt-0.5"
                    >
                      <Mail className="w-3 h-3" />
                      <span>{app.email}</span>
                    </a>
                  )}
                </td>

                <td className="p-4">
                  <span className="font-semibold text-white/95">{app.preferredPosition}</span>
                </td>

                <td className="p-4 whitespace-nowrap text-brand-textMuted">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-brand-cyan" />
                    <span>{app.location}</span>
                  </div>
                </td>

                <td className="p-4">
                  <div className="flex items-center gap-1.5 text-[11px] text-brand-cyan font-mono bg-[#040E1B] px-2.5 py-1 rounded-lg border border-white/10 max-w-xs truncate">
                    <FileText className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{app.resumeFileName || 'Resume.pdf'}</span>
                  </div>
                </td>

                <td className="p-4 whitespace-nowrap">
                  <select
                    value={app.status || 'Under Review'}
                    onChange={(e) => updateApplicationStatus(app.id, e.target.value)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border focus:outline-none cursor-pointer ${getStatusBadge(app.status || 'Under Review')}`}
                  >
                    <option value="Under Review" className="bg-[#040E1B] text-white">Under Review</option>
                    <option value="Shortlisted" className="bg-[#040E1B] text-white">Shortlisted</option>
                    <option value="Interviewed" className="bg-[#040E1B] text-white">Interviewed</option>
                    <option value="Hired" className="bg-[#040E1B] text-white">Hired</option>
                    <option value="Archived" className="bg-[#040E1B] text-white">Archived</option>
                  </select>
                </td>

                <td className="p-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    <a
                      href={`tel:${(app.phone || '').replace(/\s+/g, '')}`}
                      className="p-1.5 rounded-lg bg-[#040E1B] hover:bg-emerald-600 text-white border border-white/10 transition-colors"
                      title="Call Candidate"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete candidate ${app.fullName}?`)) {
                          deleteApplication(app.id);
                        }
                      }}
                      className="p-1.5 rounded-lg bg-[#040E1B] hover:bg-red-600 text-white border border-white/10 transition-colors"
                      title="Delete Application"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="p-12 text-center">
            <Briefcase className="w-10 h-10 text-brand-textMuted mx-auto mb-3 opacity-40" />
            <p className="text-sm font-bold text-white">No applicants match your current filter</p>
          </div>
        )}
      </div>
    </div>
  );
};
