import React, { useState } from 'react';
import { useCompanyConfig } from '../../context/ConfigContext';
import {
  FileText,
  Search,
  Phone,
  Mail,
  MapPin,
  Trash2,
  Download,
  Calendar,
  CheckCircle2,
  Clock,
  Building,
  X,
  ExternalLink
} from 'lucide-react';

export const InquiriesTab = () => {
  const { inquiries, updateInquiryStatus, deleteInquiry } = useCompanyConfig();

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState(null);

  const filteredInquiries = inquiries.filter((inq) => {
    const matchesStatus = statusFilter === 'all' || inq.status === statusFilter;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (inq.fullName || '').toLowerCase().includes(q) ||
      (inq.companyName || '').toLowerCase().includes(q) ||
      (inq.phone || '').toLowerCase().includes(q) ||
      (inq.email || '').toLowerCase().includes(q) ||
      (inq.serviceRequired || '').toLowerCase().includes(q) ||
      (inq.siteLocation || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const exportCSV = () => {
    if (inquiries.length === 0) {
      alert('No inquiries to export');
      return;
    }
    const headers = ['ID', 'Date', 'Full Name', 'Company', 'Phone', 'Email', 'Service Required', 'Site Location', 'Requirement Scope', 'Message', 'Status'];
    const rows = inquiries.map(i => [
      i.id,
      i.createdAt ? new Date(i.createdAt).toLocaleString() : '',
      `"${(i.fullName || '').replace(/"/g, '""')}"`,
      `"${(i.companyName || '').replace(/"/g, '""')}"`,
      `"${(i.phone || '').replace(/"/g, '""')}"`,
      `"${(i.email || '').replace(/"/g, '""')}"`,
      `"${(i.serviceRequired || '').replace(/"/g, '""')}"`,
      `"${(i.siteLocation || '').replace(/"/g, '""')}"`,
      `"${(i.estimatedRequirement || '').replace(/"/g, '""')}"`,
      `"${(i.message || '').replace(/"/g, '""')}"`,
      i.status || 'New'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `trivanta_quotes_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'New':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Contacted':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'In Progress':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'Closed':
        return 'bg-white/10 text-brand-textMuted border-white/20';
      default:
        return 'bg-brand-cyan/20 text-brand-cyan border-brand-cyan/30';
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A1E2E]/80 border border-brand-border/60">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-cyan" />
            <h2 className="text-xl font-bold text-white">Quotes &amp; Inquiries Inbox ({inquiries.length})</h2>
          </div>
          <p className="text-xs text-brand-textMuted mt-1">
            Real-time lead capture from website quote forms. Call, email, track lead stages, or export to CSV.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCSV}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all flex-shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export Inquiries CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-[#0A1E2E]/60 border border-brand-border/60">
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'New', 'Contacted', 'In Progress', 'Closed'].map(st => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === st
                  ? 'bg-brand-cyan text-[#040D1A] shadow-glow-sm'
                  : 'bg-[#040E1B] text-brand-textMuted hover:text-white border border-brand-border/50'
              }`}
            >
              {st === 'all' ? `All (${inquiries.length})` : `${st} (${inquiries.filter(i => i.status === st).length})`}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-textMuted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, company, phone, service..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#040E1B] border border-brand-border/60 text-xs text-white placeholder-brand-textMuted/60 focus:outline-none focus:border-brand-cyan"
          />
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="overflow-x-auto rounded-3xl border border-brand-border/60 bg-[#0A1E2E]/70 shadow-2xl">
        <table className="w-full min-w-[760px] text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-[#040E1B]/80 text-[11px] font-bold text-brand-textMuted uppercase tracking-wider">
              <th className="p-4">Customer / Company</th>
              <th className="p-4">Service &amp; Site</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Date</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-xs">
            {filteredInquiries.map((inq) => (
              <tr key={inq.id} className="hover:bg-white/5 transition-colors">
                <td className="p-4">
                  <p className="font-bold text-white text-sm">{inq.fullName}</p>
                  <p className="text-[11px] text-brand-cyan mt-0.5">{inq.companyName || 'Private Client'}</p>
                  {inq.estimatedRequirement && (
                    <span className="inline-block mt-1 text-[10px] text-brand-textMuted bg-[#040E1B] px-2 py-0.5 rounded border border-white/5">
                      Scope: {inq.estimatedRequirement}
                    </span>
                  )}
                </td>

                <td className="p-4 max-w-xs">
                  <p className="font-semibold text-white/95">{inq.serviceRequired}</p>
                  <p className="text-[11px] text-brand-textMuted mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-brand-cyan flex-shrink-0" />
                    <span>{inq.siteLocation || 'Not specified'}</span>
                  </p>
                </td>

                <td className="p-4 whitespace-nowrap">
                  <div className="space-y-1">
                    <a
                      href={`tel:${(inq.phone || '').replace(/\s+/g, '')}`}
                      className="text-white hover:text-brand-cyan flex items-center gap-1.5 font-medium"
                    >
                      <Phone className="w-3.5 h-3.5 text-brand-cyan" />
                      <span>{inq.phone}</span>
                    </a>
                    {inq.email && (
                      <a
                        href={`mailto:${inq.email}`}
                        className="text-brand-textMuted hover:text-white flex items-center gap-1.5 text-[11px]"
                      >
                        <Mail className="w-3.5 h-3.5 text-brand-cyan" />
                        <span>{inq.email}</span>
                      </a>
                    )}
                  </div>
                </td>

                <td className="p-4 whitespace-nowrap text-brand-textMuted text-[11px]">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-brand-cyan" />
                    <span>
                      {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent'}
                    </span>
                  </div>
                </td>

                <td className="p-4 whitespace-nowrap">
                  <select
                    value={inq.status || 'New'}
                    onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border focus:outline-none cursor-pointer ${getStatusBadge(inq.status || 'New')}`}
                  >
                    <option value="New" className="bg-[#040E1B] text-white">New</option>
                    <option value="Contacted" className="bg-[#040E1B] text-white">Contacted</option>
                    <option value="In Progress" className="bg-[#040E1B] text-white">In Progress</option>
                    <option value="Closed" className="bg-[#040E1B] text-white">Closed</option>
                  </select>
                </td>

                <td className="p-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedInquiry(inq)}
                      className="p-1.5 rounded-lg bg-[#040E1B] hover:bg-brand-electric text-white border border-white/10 transition-colors"
                      title="View Full Inquiry Details"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete inquiry from ${inq.fullName}?`)) {
                          deleteInquiry(inq.id);
                        }
                      }}
                      className="p-1.5 rounded-lg bg-[#040E1B] hover:bg-red-600 text-white border border-white/10 transition-colors"
                      title="Delete Inquiry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredInquiries.length === 0 && (
          <div className="p-12 text-center">
            <FileText className="w-10 h-10 text-brand-textMuted mx-auto mb-3 opacity-40" />
            <p className="text-sm font-bold text-white">No inquiries match your current filter</p>
          </div>
        )}
      </div>

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div
            className="relative w-full max-w-lg bg-[#0A1E2E] border border-brand-cyan/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-brand-cyan" />
                <h3 className="text-base font-bold text-white">Inquiry Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="p-1.5 rounded-lg text-brand-textMuted hover:text-white border border-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <p className="text-[10px] font-bold text-brand-textMuted uppercase">Client Name</p>
                <p className="text-sm font-bold text-white mt-0.5">{selectedInquiry.fullName}</p>
                {selectedInquiry.companyName && (
                  <p className="text-xs text-brand-cyan font-medium">{selectedInquiry.companyName}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-bold text-brand-textMuted uppercase">Phone</p>
                  <a
                    href={`tel:${(selectedInquiry.phone || '').replace(/\s+/g, '')}`}
                    className="text-white hover:text-brand-cyan font-semibold block mt-0.5"
                  >
                    {selectedInquiry.phone}
                  </a>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-brand-textMuted uppercase">Email</p>
                  <a
                    href={`mailto:${selectedInquiry.email}`}
                    className="text-white hover:text-brand-cyan font-semibold block mt-0.5"
                  >
                    {selectedInquiry.email}
                  </a>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-brand-textMuted uppercase">Service Requested</p>
                <p className="text-white font-medium mt-0.5">{selectedInquiry.serviceRequired}</p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-brand-textMuted uppercase">Site Location</p>
                <p className="text-white font-medium mt-0.5">{selectedInquiry.siteLocation || 'Not provided'}</p>
              </div>

              {selectedInquiry.estimatedRequirement && (
                <div>
                  <p className="text-[10px] font-bold text-brand-textMuted uppercase">Estimated Requirement</p>
                  <p className="text-white font-medium mt-0.5">{selectedInquiry.estimatedRequirement}</p>
                </div>
              )}

              {selectedInquiry.message && (
                <div>
                  <p className="text-[10px] font-bold text-brand-textMuted uppercase">Customer Message / Notes</p>
                  <div className="p-3 rounded-xl bg-[#040E1B] border border-white/5 text-white/90 leading-relaxed mt-1">
                    {selectedInquiry.message}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <a
                href={`tel:${(selectedInquiry.phone || '').replace(/\s+/g, '')}`}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-electric to-brand-cyan text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Client Directly</span>
              </a>

              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-brand-textMuted hover:text-white border border-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
