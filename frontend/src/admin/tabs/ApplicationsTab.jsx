import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useCompanyConfig } from '../../context/ConfigContext';
import { Briefcase, Search, Phone, Mail, MapPin, Trash2, Download, Eye, X, FileSpreadsheet, FileText } from 'lucide-react';

const buildExcelRows = (list) =>
  list.map((a) => ({
    'Application ID': a.id || '',
    'Submitted Date': a.createdAt ? new Date(a.createdAt).toLocaleString() : '',
    'Full Name': a.fullName || '',
    'Date of Birth': a.dob || '',
    "Father's Name": a.fatherName || '',
    "Mother's Name": a.motherName || '',
    'Gender': a.gender || '',
    'Marital Status': a.maritalStatus || '',
    'Wife Name': a.wifeName || '',
    'Wife DOB': a.wifeDob || '',
    'Phone Number': String(a.phone || ''),
    'Emergency Contact Number': String(a.emergencyContact || ''),
    'Email Address': a.email || '',
    'Residential Address': a.address || '',
    'Height': a.height || '',
    'Weight': a.weight || '',
    'Chest Size': a.chestSize || '',
    'Blood Group': a.bloodGroup || '',
    'Nominee Name': a.nomineeName || '',
    'Nominee Relation': a.nomineeRelation || '',
    'Nominee DOB': a.nomineeDob || '',
    'Nominee Address': a.nomineeAddress || '',
    'Preferred Position': a.preferredPosition || '',
    'Alloted Site Preference': a.location || '',
    'Gun Licence Number': a.gunLicenceNumber || '',
    'Gun Licence Valid Up-To': a.gunLicenceValidUpto || '',
    'Qualification': a.qualification || '',
    'Board / University': a.boardUniversity || '',
    'Year of Passing': a.yearOfPassing || '',
    '% / Grade': a.percentageOrGrade || '',
    'Experience Organisation': a.experienceOrganisation || '',
    'Experience Designation': a.experienceDesignation || '',
    'Experience Joining Date': a.experienceJoiningDate || '',
    'Experience Exit Date': a.experienceExitDate || '',
    'Reference Name': a.referenceName || '',
    'Reference Contact': a.referenceContact || '',
    'T&C Accepted': a.termsAccepted ? 'Yes' : 'No',
    'Aadhaar Number': String(a.aadhaarNumber || ''),
    'PAN Number': a.panNumber || '',
    'UAN Number': String(a.uanNumber || ''),
    'ESIC Number': String(a.esicNumber || ''),
    'Bank Account Holder Name': a.bankAccountHolderName || '',
    'Bank Name': a.bankName || '',
    'Account Number': String(a.accountNumber || ''),
    'IFSC Code': a.ifscCode || '',
    'Photo File': a.photoFileName || '',
    'Signature File': a.signatureFileName || '',
    'Status': a.status || 'Under Review',
  }));

const downloadApplicationsExcel = (list, filenamePrefix = 'trivanta_candidates') => {
  if (!list || list.length === 0) {
    alert('No applications to export');
    return;
  }

  const rows = buildExcelRows(list);
  const worksheet = XLSX.utils.json_to_sheet(rows);

  const headers = Object.keys(rows[0]);
  worksheet['!cols'] = headers.map((header) => {
    const maxLen = Math.max(
      header.length,
      ...rows.map((r) => String(r[header] || '').length)
    );
    return { wch: Math.min(Math.max(maxLen + 3, 14), 45) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Applications');
  const dateStamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${filenamePrefix}_${dateStamp}.xlsx`);
};

const downloadApplicationsPDF = (list) => {
  if (!list || list.length === 0) {
    alert('No applications to export');
    return;
  }

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setFontSize(14);
  doc.setTextColor(4, 13, 26);
  doc.text('TRIVANTA IMPEX FACILITY & MANAGEMENT PVT. LTD.', 14, 14);
  doc.setFontSize(10);
  doc.setTextColor(80, 90, 105);
  doc.text(`Career Applications Report (${list.length} Applicants) • Generated ${new Date().toLocaleString()}`, 14, 20);

  autoTable(doc, {
    startY: 25,
    styles: { fontSize: 7, cellPadding: 2, overflow: 'linebreak' },
    headStyles: { fillColor: [10, 30, 46], textColor: [0, 212, 255], fontStyle: 'bold' },
    head: [[
      'Name', 'DOB', 'Father / Mother', 'Gender / Marital / Wife', 'Physical & Nominee', 'Phone / Email',
      'Position & Alloted Site', 'Address', 'Aadhaar / PAN / UAN / ESIC', 'Bank Details', 'Status'
    ]],
    body: list.map((a) => [
      a.fullName || '—',
      a.dob || '—',
      `F: ${a.fatherName || '—'}\nM: ${a.motherName || '—'}`,
      `${a.gender || '—'}\n${a.maritalStatus || '—'}${a.maritalStatus === 'Married' ? `\nWife: ${a.wifeName || '—'} (${a.wifeDob || '—'})` : ''}`,
      `H:${a.height || '—'} W:${a.weight || '—'} C:${a.chestSize || '—'} BG:${a.bloodGroup || '—'}\nNom: ${a.nomineeName || '—'} (${a.nomineeRelation || '—'})`,
      `${a.phone || '—'}\n${a.email || '—'}`,
      `${a.preferredPosition || '—'}\nSite: ${a.location || '—'}`,
      a.address || '—',
      `Aadhaar: ${a.aadhaarNumber || '—'}\nPAN: ${a.panNumber || '—'}\nUAN: ${a.uanNumber || '—'}\nESIC: ${a.esicNumber || '—'}`,
      `${a.bankAccountHolderName || '—'}\n${a.bankName || '—'}\nA/C: ${a.accountNumber || '—'}\nIFSC: ${a.ifscCode || '—'}`,
      a.status || 'Under Review',
    ]),
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  doc.save(`trivanta_candidates_${dateStamp}.pdf`);
};

const downloadSingleCandidatePDF = (app) => {
  if (!app) return;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFontSize(15);
  doc.setTextColor(4, 13, 26);
  doc.text('TRIVANTA IMPEX — CAREER APPLICATION', 14, 16);
  doc.setFontSize(9);
  doc.setTextColor(90, 100, 115);
  doc.text(
    `Application ID: ${app.id || '—'}   |   Status: ${app.status || 'Under Review'}   |   Submitted: ${
      app.createdAt ? new Date(app.createdAt).toLocaleString() : '—'
    }`,
    14,
    22
  );

  autoTable(doc, {
    startY: 28,
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2.5 },
    headStyles: { fillColor: [10, 30, 46], textColor: [0, 212, 255] },
    head: [['Field', 'Candidate Details']],
    body: [
      ['Full Name', app.fullName || '—'],
      ['Date of Birth', app.dob || '—'],
      ["Father's Name", app.fatherName || '—'],
      ["Mother's Name", app.motherName || '—'],
      ['Gender', app.gender || '—'],
      ['Marital Status', app.maritalStatus || '—'],
      ...(app.maritalStatus === 'Married'
        ? [
            ['Wife Name', app.wifeName || '—'],
            ['Wife Date of Birth', app.wifeDob || '—'],
          ]
        : []),
      ['Phone Number', app.phone || '—'],
      ['Emergency Contact Number', app.emergencyContact || '—'],
      ['Email Address', app.email || '—'],
      ['Residential Address', app.address || '—'],
      ['Height', app.height || '—'],
      ['Weight', app.weight || '—'],
      ['Chest Size', app.chestSize || '—'],
      ['Blood Group', app.bloodGroup || '—'],
      ['Nominee Name', app.nomineeName || '—'],
      ['Nominee Relation', app.nomineeRelation || '—'],
      ['Nominee Date of Birth', app.nomineeDob || '—'],
      ['Nominee Address', app.nomineeAddress || '—'],
      ['Preferred Position', app.preferredPosition || '—'],
      ['Alloted Site Preference', app.location || '—'],
      ['Gun Licence Number', app.gunLicenceNumber || '—'],
      ['Gun Licence Valid Up-To', app.gunLicenceValidUpto || '—'],
      ['Qualification', app.qualification || '—'],
      ['Board / University', app.boardUniversity || '—'],
      ['Year of Passing', app.yearOfPassing || '—'],
      ['% / Grade', app.percentageOrGrade || '—'],
      ['Experience Organisation', app.experienceOrganisation || '—'],
      ['Experience Designation', app.experienceDesignation || '—'],
      ['Experience Joining Date', app.experienceJoiningDate || '—'],
      ['Experience Exit Date', app.experienceExitDate || '—'],
      ['Reference Name', app.referenceName || '—'],
      ['Reference Contact', app.referenceContact || '—'],
      ['T&C Accepted', app.termsAccepted ? 'Yes' : 'No'],
      ['Aadhaar Number', app.aadhaarNumber || '—'],
      ['PAN Number', app.panNumber || '—'],
      ['UAN Number', app.uanNumber || '—'],
      ['ESIC Number', app.esicNumber || '—'],
      ['Bank Account Holder Name', app.bankAccountHolderName || '—'],
      ['Bank Name', app.bankName || '—'],
      ['Account Number', app.accountNumber || '—'],
      ['IFSC Code', app.ifscCode || '—'],
    ],
  });

  let yPos = (doc.lastAutoTable?.finalY || 180) + 10;
  if (app.photoDataUrl || app.signatureDataUrl) {
    if (yPos > 240) {
      doc.addPage();
      yPos = 20;
    }
    doc.setFontSize(10);
    doc.setTextColor(4, 13, 26);
    if (app.photoDataUrl) {
      try {
        doc.text('Passport Photo:', 14, yPos);
        doc.addImage(app.photoDataUrl, 'JPEG', 14, yPos + 3, 35, 35);
      } catch (e) {}
    }
    if (app.signatureDataUrl) {
      try {
        doc.text('Signature:', 70, yPos);
        doc.addImage(app.signatureDataUrl, 'JPEG', 70, yPos + 3, 55, 25);
      } catch (e) {}
    }
  }

  const safeName = (app.fullName || 'application').replace(/[^a-z0-9]+/gi, '_');
  doc.save(`candidate_${safeName}.pdf`);
};

export const ApplicationsTab = () => {
  const { applications, updateApplicationStatus, deleteApplication } = useCompanyConfig();

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  const filtered = applications.filter((app) => {
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      (app.fullName || '').toLowerCase().includes(q) ||
      (app.preferredPosition || '').toLowerCase().includes(q) ||
      (app.phone || '').toLowerCase().includes(q) ||
      (app.location || '').toLowerCase().includes(q) ||
      (app.aadhaarNumber || '').toLowerCase().includes(q) ||
      (app.panNumber || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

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
            All submitted career applications are stored here and ready to download in Excel (.xlsx) format.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => downloadApplicationsExcel(applications)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-brand-cyan text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Download Excel (.xlsx)</span>
          </button>

          <button
            type="button"
            onClick={() => downloadApplicationsPDF(applications)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white text-xs font-bold shadow-glow-sm hover:shadow-glow transition-all cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </div>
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
            placeholder="Search name, role, city, PAN..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#040E1B] border border-brand-border/60 text-xs text-white placeholder-brand-textMuted/60 focus:outline-none focus:border-brand-cyan"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-3xl border border-brand-border/60 bg-[#0A1E2E]/70 shadow-2xl">
        <table className="w-full min-w-[820px] text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 bg-[#040E1B]/80 text-[11px] font-bold text-brand-textMuted uppercase tracking-wider">
              <th className="p-4">Candidate</th>
              <th className="p-4">Applied Position</th>
              <th className="p-4">Alloted Site Preference</th>
              <th className="p-4">KYC &amp; Bank</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-xs">
            {filtered.map((app) => (
              <tr key={app.id} className="hover:bg-white/5 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {app.photoDataUrl && (
                      <img
                        src={app.photoDataUrl}
                        alt={app.fullName}
                        className="w-9 h-9 rounded-lg object-cover border border-white/15 flex-shrink-0"
                      />
                    )}
                    <div>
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
                    </div>
                  </div>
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

                <td className="p-4 text-[11px] text-brand-textMuted space-y-0.5">
                  {app.aadhaarNumber && (
                    <p><span className="text-white/70">Aadhaar:</span> {app.aadhaarNumber}</p>
                  )}
                  {app.panNumber && (
                    <p><span className="text-white/70">PAN:</span> {app.panNumber}</p>
                  )}
                  {app.bankName && (
                    <p className="truncate max-w-[180px]"><span className="text-white/70">Bank:</span> {app.bankName}</p>
                  )}
                  {!app.aadhaarNumber && !app.panNumber && !app.bankName && (
                    <span className="text-brand-textMuted/60">—</span>
                  )}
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
                    <button
                      type="button"
                      onClick={() => setSelectedApp(app)}
                      className="p-1.5 rounded-lg bg-[#040E1B] hover:bg-brand-cyan hover:text-[#040D1A] text-white border border-white/10 transition-colors"
                      title="View Full Application"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadApplicationsExcel([app], `candidate_${(app.fullName || 'application').replace(/\s+/g, '_')}`)}
                      className="p-1.5 rounded-lg bg-[#040E1B] hover:bg-emerald-600 text-white border border-white/10 transition-colors"
                      title="Download Candidate Excel"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadSingleCandidatePDF(app)}
                      className="p-1.5 rounded-lg bg-[#040E1B] hover:bg-rose-600 text-white border border-white/10 transition-colors"
                      title="Download Candidate PDF"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>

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

      {/* Candidate Detail Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0A1E2E] border border-brand-border rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-xl font-bold text-white">{selectedApp.fullName}</h3>
                <p className="text-xs text-brand-cyan mt-0.5">
                  {selectedApp.preferredPosition} &bull; {selectedApp.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="p-1.5 rounded-lg bg-[#040E1B] text-brand-textMuted hover:text-white border border-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div><span className="text-brand-textMuted">Date of Birth:</span> <span className="text-white font-semibold">{selectedApp.dob || '—'}</span></div>
              <div><span className="text-brand-textMuted">Gender / Marital:</span> <span className="text-white font-semibold">{[selectedApp.gender, selectedApp.maritalStatus].filter(Boolean).join(' / ') || '—'}</span></div>
              {selectedApp.maritalStatus === 'Married' && (
                <>
                  <div><span className="text-brand-textMuted">Wife Name:</span> <span className="text-white font-semibold">{selectedApp.wifeName || '—'}</span></div>
                  <div><span className="text-brand-textMuted">Wife DOB:</span> <span className="text-white font-semibold">{selectedApp.wifeDob || '—'}</span></div>
                </>
              )}
              <div><span className="text-brand-textMuted">Father&apos;s Name:</span> <span className="text-white font-semibold">{selectedApp.fatherName || '—'}</span></div>
              <div><span className="text-brand-textMuted">Mother&apos;s Name:</span> <span className="text-white font-semibold">{selectedApp.motherName || '—'}</span></div>
              <div><span className="text-brand-textMuted">Phone:</span> <span className="text-white font-semibold">{selectedApp.phone || '—'}</span></div>
              <div><span className="text-brand-textMuted">Emergency Contact:</span> <span className="text-white font-semibold">{selectedApp.emergencyContact || '—'}</span></div>
              <div><span className="text-brand-textMuted">Email:</span> <span className="text-white font-semibold">{selectedApp.email || '—'}</span></div>
              <div className="sm:col-span-2"><span className="text-brand-textMuted">Address:</span> <span className="text-white font-semibold">{selectedApp.address || '—'}</span></div>
              <div><span className="text-brand-textMuted">Height:</span> <span className="text-white font-semibold">{selectedApp.height || '—'}</span></div>
              <div><span className="text-brand-textMuted">Weight:</span> <span className="text-white font-semibold">{selectedApp.weight || '—'}</span></div>
              <div><span className="text-brand-textMuted">Chest Size:</span> <span className="text-white font-semibold">{selectedApp.chestSize || '—'}</span></div>
              <div><span className="text-brand-textMuted">Blood Group:</span> <span className="text-white font-semibold">{selectedApp.bloodGroup || '—'}</span></div>
              <div><span className="text-brand-textMuted">Nominee Name:</span> <span className="text-white font-semibold">{selectedApp.nomineeName || '—'}</span></div>
              <div><span className="text-brand-textMuted">Nominee Relation:</span> <span className="text-white font-semibold">{selectedApp.nomineeRelation || '—'}</span></div>
              <div><span className="text-brand-textMuted">Nominee DOB:</span> <span className="text-white font-semibold">{selectedApp.nomineeDob || '—'}</span></div>
              <div className="sm:col-span-2"><span className="text-brand-textMuted">Nominee Address:</span> <span className="text-white font-semibold">{selectedApp.nomineeAddress || '—'}</span></div>
              <div><span className="text-brand-textMuted">Aadhaar:</span> <span className="text-white font-semibold">{selectedApp.aadhaarNumber || '—'}</span></div>
              <div><span className="text-brand-textMuted">PAN:</span> <span className="text-white font-semibold">{selectedApp.panNumber || '—'}</span></div>
              <div><span className="text-brand-textMuted">UAN:</span> <span className="text-white font-semibold">{selectedApp.uanNumber || '—'}</span></div>
              <div><span className="text-brand-textMuted">ESIC:</span> <span className="text-white font-semibold">{selectedApp.esicNumber || '—'}</span></div>
              <div><span className="text-brand-textMuted">Account Holder:</span> <span className="text-white font-semibold">{selectedApp.bankAccountHolderName || '—'}</span></div>
              <div><span className="text-brand-textMuted">Bank Name:</span> <span className="text-white font-semibold">{selectedApp.bankName || '—'}</span></div>
              <div><span className="text-brand-textMuted">Account Number:</span> <span className="text-white font-semibold">{selectedApp.accountNumber || '—'}</span></div>
              <div><span className="text-brand-textMuted">IFSC Code:</span> <span className="text-white font-semibold">{selectedApp.ifscCode || '—'}</span></div>
              <div><span className="text-brand-textMuted">Gun Licence No.:</span> <span className="text-white font-semibold">{selectedApp.gunLicenceNumber || '—'}</span></div>
              <div><span className="text-brand-textMuted">Valid Up-To:</span> <span className="text-white font-semibold">{selectedApp.gunLicenceValidUpto || '—'}</span></div>
              <div><span className="text-brand-textMuted">Qualification:</span> <span className="text-white font-semibold">{selectedApp.qualification || '—'}</span></div>
              <div><span className="text-brand-textMuted">Board / University:</span> <span className="text-white font-semibold">{selectedApp.boardUniversity || '—'}</span></div>
              <div><span className="text-brand-textMuted">Year of Passing:</span> <span className="text-white font-semibold">{selectedApp.yearOfPassing || '—'}</span></div>
              <div><span className="text-brand-textMuted">% / Grade:</span> <span className="text-white font-semibold">{selectedApp.percentageOrGrade || '—'}</span></div>
              <div><span className="text-brand-textMuted">Prev. Organisation:</span> <span className="text-white font-semibold">{selectedApp.experienceOrganisation || '—'}</span></div>
              <div><span className="text-brand-textMuted">Designation:</span> <span className="text-white font-semibold">{selectedApp.experienceDesignation || '—'}</span></div>
              <div><span className="text-brand-textMuted">Joining / Exit Date:</span> <span className="text-white font-semibold">{[selectedApp.experienceJoiningDate, selectedApp.experienceExitDate].filter(Boolean).join(' to ') || '—'}</span></div>
              <div><span className="text-brand-textMuted">Reference:</span> <span className="text-white font-semibold">{[selectedApp.referenceName, selectedApp.referenceContact].filter(Boolean).join(' — ') || '—'}</span></div>
              <div><span className="text-brand-textMuted">T&amp;C Accepted:</span> <span className="text-white font-semibold">{selectedApp.termsAccepted ? 'Yes' : 'No'}</span></div>
            </div>

            {(selectedApp.photoDataUrl || selectedApp.signatureDataUrl) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                {selectedApp.photoDataUrl && (
                  <div className="p-3 rounded-xl bg-[#040E1B] border border-white/10">
                    <p className="text-[11px] font-bold text-brand-textMuted uppercase mb-2">Passport Photo</p>
                    <img src={selectedApp.photoDataUrl} alt="Candidate Photo" className="h-28 rounded-lg object-contain" />
                  </div>
                )}
                {selectedApp.signatureDataUrl && (
                  <div className="p-3 rounded-xl bg-[#040E1B] border border-white/10">
                    <p className="text-[11px] font-bold text-brand-textMuted uppercase mb-2">Signature</p>
                    <img src={selectedApp.signatureDataUrl} alt="Candidate Signature" className="h-28 rounded-lg object-contain bg-white/95 p-1" />
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => downloadApplicationsExcel([selectedApp], `candidate_${(selectedApp.fullName || 'application').replace(/\s+/g, '_')}`)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Download Excel (.xlsx)</span>
              </button>

              <button
                type="button"
                onClick={() => downloadSingleCandidatePDF(selectedApp)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors"
              >
                <FileText className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
