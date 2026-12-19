import React, { useState, useRef, useEffect } from 'react';
import { useCompanyConfig } from '../context/ConfigContext';
import { uploadCandidateAssetToCloudinary } from '../utils/cloudinaryUpload';
import { Briefcase, Send, CheckCircle2, Upload, AlertCircle, Image as ImageIcon, PenTool, Camera, X } from 'lucide-react';
import confetti from 'canvas-confetti';

const INITIAL_FORM_DATA = {
  fullName: '',
  dob: '',
  fatherName: '',
  motherName: '',
  gender: '',
  maritalStatus: '',
  wifeName: '',
  wifeDob: '',
  height: '',
  weight: '',
  chestSize: '',
  bloodGroup: '',
  nomineeName: '',
  nomineeRelation: '',
  nomineeAddress: '',
  nomineeDob: '',
  phone: '',
  emergencyContact: '',
  email: '',
  address: '',
  qualification: '',
  boardUniversity: '',
  yearOfPassing: '',
  percentageOrGrade: '',
  preferredPosition: 'Security Officer (Armed / Unarmed)',
  location: '',
  gunLicenceNumber: '',
  gunLicenceValidUpto: '',
  experienceOrganisation: '',
  experienceDesignation: '',
  experienceJoiningDate: '',
  experienceExitDate: '',
  referenceName: '',
  referenceContact: '',
  termsAccepted: false,
  aadhaarNumber: '',
  panNumber: '',
  uanNumber: '',
  esicNumber: '',
  bankAccountHolderName: '',
  bankName: '',
  accountNumber: '',
  ifscCode: '',
};

const POSITIONS = [
  'Security Officer (Armed / Unarmed)',
  'Security Personnel',
  'Security Supervisor / Data Operator',
  'Security Officer',
  'Personal Security Officer',
  'Trainer',
  'Manager',
  'Site Security Supervisor',
  'Facility Operations Executive',
  'House Keeper',
  'House Keeping Supervisor',
  'Facility Manager',
  'Control Room & CCTV Operator',
  'Fire & Safety Marshall',
  'Customer Reception & Screening Attendant'
];

const inputClass = (hasError) =>
  `w-full px-4 py-3 rounded-xl bg-brand-bgSecondary border ${
    hasError ? 'border-red-500 focus:ring-red-500' : 'border-brand-border focus:border-brand-cyan'
  } text-white placeholder-brand-textMuted/50 text-sm focus:outline-none focus:ring-1 focus:ring-brand-cyan transition-colors`;

const compressImageToDataUrl = (file, maxDimension = 280, quality = 0.7) =>
  new Promise((resolve) => {
    if (!file) return resolve('');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve('');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve('');
      img.src = reader.result;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

const CameraCaptureModal = ({ isOpen, title, facingMode = 'user', onCapture, onClose }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;
    setCameraError('');

    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera is not supported in this browser. Please upload from device storage.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setCameraError('Unable to access camera. Please allow camera permission or upload from device storage.');
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, facingMode]);

  if (!isOpen) return null;

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], `camera_capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
        onCapture(capturedFile);
        onClose();
      },
      'image/jpeg',
      0.85
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0A1E2E] border border-brand-border rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Camera className="w-4 h-4 text-brand-cyan" />
            <span>{title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-[#040E1B] text-brand-textMuted hover:text-white border border-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {cameraError ? (
          <div className="p-4 rounded-xl bg-red-900/30 border border-red-500/40 text-red-200 text-xs">
            {cameraError}
          </div>
        ) : (
          <div className="rounded-xl overflow-hidden bg-black border border-brand-border/60 aspect-video flex items-center justify-center">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-brand-textMuted bg-[#040E1B] border border-white/10 hover:text-white"
          >
            Cancel
          </button>
          {!cameraError && (
            <button
              type="button"
              onClick={handleCapture}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-electric to-brand-cyan shadow-glow-sm"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Capture Photo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const FileUploadBox = ({
  id,
  label,
  accept,
  hint,
  file,
  error,
  icon: Icon,
  required = true,
  allowCamera = false,
  onOpenCamera,
  onChange,
  onRemove
}) => (
  <div>
    <label htmlFor={id} className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
      {label} {required && <span className="text-brand-cyan">*</span>}
    </label>
    <div
      className={`relative border-2 border-dashed ${
        error ? 'border-red-500/80' : 'border-brand-border/70 hover:border-brand-cyan/70'
      } rounded-xl p-5 text-center transition-colors bg-brand-bgSecondary/50`}
    >
      <input
        type="file"
        id={id}
        accept={accept}
        onChange={onChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />

      {file ? (
        <div className="flex items-center justify-center gap-3 relative z-10">
          <Icon className="w-5 h-5 text-brand-cyan flex-shrink-0" />
          <span className="text-sm font-semibold text-white truncate max-w-[200px] sm:max-w-xs">{file.name}</span>
          <span className="text-xs text-brand-textMuted flex-shrink-0">
            ({(file.size / 1024 / 1024).toFixed(2)} MB)
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRemove();
            }}
            className="p-1 hover:text-red-400 text-brand-textMuted"
            title="Remove file"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-1.5">
          <Upload className="w-7 h-7 text-brand-cyan/80" />
          <p className="text-sm font-semibold text-white">
            Click to browse device storage or drag and drop
          </p>
          <p className="text-xs text-brand-textMuted">{hint}</p>
        </div>
      )}
    </div>

    {allowCamera && (
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onOpenCamera}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-card hover:bg-brand-electric/20 border border-brand-cyan/40 text-brand-cyan text-xs font-semibold transition-colors"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>Take Photo with Camera</span>
        </button>
        <label
          htmlFor={`${id}-mobile-cam`}
          className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-card border border-brand-border text-white/80 text-xs font-semibold cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5 text-brand-cyan" />
          <span>Phone Camera</span>
          <input
            id={`${id}-mobile-cam`}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={onChange}
            className="hidden"
          />
        </label>
      </div>
    )}

    {error && <p className="text-red-400 text-xs mt-1.5">{error}</p>}
  </div>
);

export const CareersSection = () => {
  const { addApplication } = useCompanyConfig();
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [files, setFiles] = useState({ photo: null, signature: null });
  const [cameraTarget, setCameraTarget] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, type, checked } = e.target;
    let { value } = e.target;

    if (type === 'checkbox') {
      setFormData((prev) => ({ ...prev, [name]: checked }));
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: '' }));
      }
      return;
    }

    if (name === 'panNumber' || name === 'ifscCode') {
      value = value.toUpperCase();
    } else if (
      name === 'aadhaarNumber' ||
      name === 'uanNumber' ||
      name === 'esicNumber' ||
      name === 'accountNumber'
    ) {
      value = value.replace(/\D/g, '');
    }

    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'maritalStatus' && value !== 'Married') {
        updated.wifeName = '';
        updated.wifeDob = '';
      }
      return updated;
    });

    if (errors[name] || (name === 'maritalStatus' && value !== 'Married')) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
        ...(name === 'maritalStatus' && value !== 'Married' ? { wifeName: '', wifeDob: '' } : {}),
      }));
    }
  };

  const handleFileChange = (key, maxSizeMB = 5) => (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > maxSizeMB * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, [key]: `File size must be under ${maxSizeMB}MB` }));
        return;
      }
      setFiles((prev) => ({ ...prev, [key]: file }));
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full Name is required';
    if (!formData.dob) newErrors.dob = 'Date of Birth is required';
    if (!formData.fatherName.trim()) newErrors.fatherName = "Father's Name is required";
    if (!formData.motherName.trim()) newErrors.motherName = "Mother's Name is required";
    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.maritalStatus) newErrors.maritalStatus = 'Marital Status is required';

    if (formData.maritalStatus === 'Married') {
      if (!formData.wifeName.trim()) newErrors.wifeName = "Wife's Name is required";
      if (!formData.wifeDob) newErrors.wifeDob = "Wife's Date of Birth is required";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9+\-\s()]{7,15}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (!formData.emergencyContact.trim()) {
      newErrors.emergencyContact = 'Emergency contact number is required';
    } else if (!/^[0-9+\-\s()]{7,15}$/.test(formData.emergencyContact)) {
      newErrors.emergencyContact = 'Please enter a valid emergency contact number';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.qualification.trim()) newErrors.qualification = 'Qualification is required';
    if (!formData.boardUniversity.trim()) newErrors.boardUniversity = 'Board / University is required';
    if (!formData.yearOfPassing.trim()) newErrors.yearOfPassing = 'Year of passing is required';
    if (!formData.percentageOrGrade.trim()) newErrors.percentageOrGrade = '% / Grade is required';
    if (!formData.height.trim()) newErrors.height = 'Height is required';
    if (!formData.weight.trim()) newErrors.weight = 'Weight is required';
    if (!formData.chestSize.trim()) newErrors.chestSize = 'Chest size is required';
    if (!formData.bloodGroup) newErrors.bloodGroup = 'Blood group is required';
    if (!formData.nomineeName.trim()) newErrors.nomineeName = 'Nominee name is required';
    if (!formData.nomineeRelation.trim()) newErrors.nomineeRelation = 'Relation with candidate is required';
    if (!formData.nomineeDob) newErrors.nomineeDob = 'Nominee date of birth is required';
    if (!formData.nomineeAddress.trim()) newErrors.nomineeAddress = 'Nominee address is required';
    if (!formData.location.trim()) newErrors.location = 'Alloted site preference is required';

    if (!formData.aadhaarNumber.trim()) {
      newErrors.aadhaarNumber = 'Aadhaar number is required';
    } else if (!/^\d{12}$/.test(formData.aadhaarNumber)) {
      newErrors.aadhaarNumber = 'Aadhaar number must be 12 digits';
    }

    if (!formData.panNumber.trim()) {
      newErrors.panNumber = 'PAN number is required';
    } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.panNumber)) {
      newErrors.panNumber = 'Enter a valid 10-character PAN (e.g. ABCDE1234F)';
    }

    if (formData.uanNumber && !/^\d{12}$/.test(formData.uanNumber)) {
      newErrors.uanNumber = 'UAN must be 12 digits';
    }

    if (formData.esicNumber && !/^\d{10,17}$/.test(formData.esicNumber)) {
      newErrors.esicNumber = 'ESIC number must be 10 to 17 digits';
    }

    if (!formData.bankAccountHolderName.trim()) {
      newErrors.bankAccountHolderName = 'Account holder name is required';
    }
    if (!formData.bankName.trim()) {
      newErrors.bankName = 'Bank name is required';
    }
    if (!formData.accountNumber.trim()) {
      newErrors.accountNumber = 'Account number is required';
    } else if (!/^\d{9,18}$/.test(formData.accountNumber)) {
      newErrors.accountNumber = 'Account number must be 9 to 18 digits';
    }
    if (!formData.ifscCode.trim()) {
      newErrors.ifscCode = 'IFSC code is required';
    } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifscCode)) {
      newErrors.ifscCode = 'Enter a valid 11-character IFSC code (e.g. SBIN0001234)';
    }

    if (!files.photo) newErrors.photo = 'Please upload or capture your passport size photo';
    if (!files.signature) newErrors.signature = 'Please upload or capture your signature';
    if (!formData.termsAccepted) {
      newErrors.termsAccepted = 'You must accept the contractual engagement terms & conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const [photoDataUrl, signatureDataUrl] = await Promise.all([
        compressImageToDataUrl(files.photo),
        compressImageToDataUrl(files.signature)
      ]);

      const [cloudPhotoUrl, cloudSignatureUrl] = await Promise.all([
        uploadCandidateAssetToCloudinary(photoDataUrl, 'photo'),
        uploadCandidateAssetToCloudinary(signatureDataUrl, 'signature')
      ]);

      await addApplication({
        ...formData,
        photoFileName: files.photo?.name || '',
        signatureFileName: files.signature?.name || '',
        photoDataUrl: cloudPhotoUrl || photoDataUrl,
        signatureDataUrl: cloudSignatureUrl || signatureDataUrl
      });

      setSubmitSuccess(true);
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 }
      });

      setFormData(INITIAL_FORM_DATA);
      setFiles({ photo: null, signature: null });
    } catch (err) {
      setErrors({ form: 'An unexpected error occurred. Please try again or email careers@trivantaimpex.com.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="careers" className="py-24 relative overflow-hidden bg-brand-bgSecondary/40 scroll-mt-20">
      <div className="absolute top-1/2 left-10 w-96 h-96 bg-brand-electric/10 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-card border border-brand-border/60 text-xs font-bold tracking-[0.2em] text-brand-cyan uppercase mb-4">
            <Briefcase className="w-3.5 h-3.5 text-brand-cyan" />
            <span>JOIN OUR FORCE</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight mb-5">
            Build Your Future With{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-electric to-brand-cyan">
              Trivanta Impex
            </span>
          </h2>

          <p className="text-base sm:text-lg text-brand-textMuted leading-relaxed">
            We welcome applications from responsible, motivated individuals interested in professional security and facility management opportunities.
          </p>
        </div>

        {/* Content Box */}
        <div className="max-w-4xl mx-auto">
          <div className="glass-card rounded-2xl border border-brand-border p-6 sm:p-10 shadow-2xl relative">
            
            {submitSuccess ? (
              <div className="py-12 text-center">
                <div className="w-16 h-16 rounded-full bg-brand-electric/20 border border-brand-cyan text-brand-cyan mx-auto flex items-center justify-center mb-6 shadow-glow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-extrabold text-white mb-3">
                  Application Submitted Successfully
                </h3>
                <p className="text-sm text-brand-textMuted max-w-md mx-auto leading-relaxed mb-8">
                  Thank you for your interest in Trivanta Impex. Our human resources recruitment cell reviews every application against active field and operational openings.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitSuccess(false)}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold text-brand-cyan bg-brand-card border border-brand-border hover:border-brand-cyan transition-colors"
                >
                  Submit Another Application
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                
                {errors.form && (
                  <div className="p-4 rounded-xl bg-red-900/30 border border-red-500/50 text-red-200 text-xs flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
                    <span>{errors.form}</span>
                  </div>
                )}

                {/* Section 1: Personal Details */}
                <div className="space-y-6">
                  <div className="border-b border-brand-border/60 pb-2">
                    <h3 className="text-sm font-bold text-brand-cyan uppercase tracking-widest">
                      Personal Details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Full Name <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="e.g. Ramesh Sharma"
                        className={inputClass(errors.fullName)}
                      />
                      {errors.fullName && <p className="text-red-400 text-xs mt-1.5">{errors.fullName}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Date of Birth <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="date"
                        name="dob"
                        value={formData.dob}
                        onChange={handleInputChange}
                        className={inputClass(errors.dob)}
                      />
                      {errors.dob && <p className="text-red-400 text-xs mt-1.5">{errors.dob}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Father&apos;s Name <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="fatherName"
                        value={formData.fatherName}
                        onChange={handleInputChange}
                        placeholder="e.g. Suresh Sharma"
                        className={inputClass(errors.fatherName)}
                      />
                      {errors.fatherName && <p className="text-red-400 text-xs mt-1.5">{errors.fatherName}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Mother&apos;s Name <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="motherName"
                        value={formData.motherName}
                        onChange={handleInputChange}
                        placeholder="e.g. Sunita Sharma"
                        className={inputClass(errors.motherName)}
                      />
                      {errors.motherName && <p className="text-red-400 text-xs mt-1.5">{errors.motherName}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Gender <span className="text-brand-cyan">*</span>
                      </label>
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        className={`${inputClass(errors.gender)} cursor-pointer`}
                      >
                        <option value="" className="bg-brand-bgSecondary text-brand-textMuted">Select Gender</option>
                        <option value="Male" className="bg-brand-bgSecondary text-white">Male</option>
                        <option value="Female" className="bg-brand-bgSecondary text-white">Female</option>
                        <option value="Other" className="bg-brand-bgSecondary text-white">Other</option>
                      </select>
                      {errors.gender && <p className="text-red-400 text-xs mt-1.5">{errors.gender}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Marital Status <span className="text-brand-cyan">*</span>
                      </label>
                      <select
                        name="maritalStatus"
                        value={formData.maritalStatus}
                        onChange={handleInputChange}
                        className={`${inputClass(errors.maritalStatus)} cursor-pointer`}
                      >
                        <option value="" className="bg-brand-bgSecondary text-brand-textMuted">Select Marital Status</option>
                        <option value="Single" className="bg-brand-bgSecondary text-white">Single</option>
                        <option value="Married" className="bg-brand-bgSecondary text-white">Married</option>
                        <option value="Divorced" className="bg-brand-bgSecondary text-white">Divorced</option>
                        <option value="Widowed" className="bg-brand-bgSecondary text-white">Widowed</option>
                      </select>
                      {errors.maritalStatus && <p className="text-red-400 text-xs mt-1.5">{errors.maritalStatus}</p>}
                    </div>
                  </div>

                  {formData.maritalStatus === 'Married' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-xl bg-brand-card/50 border border-brand-cyan/30">
                      <div>
                        <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                          Wife Name <span className="text-brand-cyan">*</span>
                        </label>
                        <input
                          type="text"
                          name="wifeName"
                          value={formData.wifeName}
                          onChange={handleInputChange}
                          placeholder="Enter wife's full name"
                          className={inputClass(errors.wifeName)}
                        />
                        {errors.wifeName && <p className="text-red-400 text-xs mt-1.5">{errors.wifeName}</p>}
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                          Wife Date of Birth <span className="text-brand-cyan">*</span>
                        </label>
                        <input
                          type="date"
                          name="wifeDob"
                          value={formData.wifeDob}
                          onChange={handleInputChange}
                          className={inputClass(errors.wifeDob)}
                        />
                        {errors.wifeDob && <p className="text-red-400 text-xs mt-1.5">{errors.wifeDob}</p>}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Phone Number <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+91 98765 43210"
                        className={inputClass(errors.phone)}
                      />
                      {errors.phone && <p className="text-red-400 text-xs mt-1.5">{errors.phone}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Emergency Contact Number <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="tel"
                        name="emergencyContact"
                        value={formData.emergencyContact}
                        onChange={handleInputChange}
                        placeholder="+91 98765 00000"
                        className={inputClass(errors.emergencyContact)}
                      />
                      {errors.emergencyContact && (
                        <p className="text-red-400 text-xs mt-1.5">{errors.emergencyContact}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Email Address <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="name@example.com"
                        className={inputClass(errors.email)}
                      />
                      {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                      Full Residential Address <span className="text-brand-cyan">*</span>
                    </label>
                    <textarea
                      name="address"
                      rows={3}
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="House/Flat No., Street, Village/Town, District, State, PIN Code"
                      className={inputClass(errors.address)}
                    />
                    {errors.address && <p className="text-red-400 text-xs mt-1.5">{errors.address}</p>}
                  </div>
                </div>

                {/* Education Details */}
                <div className="space-y-6">
                  <div className="border-b border-brand-border/60 pb-2">
                    <h3 className="text-sm font-bold text-brand-cyan uppercase tracking-widest">
                      Education Details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Qualification <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="qualification"
                        value={formData.qualification}
                        onChange={handleInputChange}
                        placeholder="e.g. 10th / 12th / Graduate"
                        className={inputClass(errors.qualification)}
                      />
                      {errors.qualification && <p className="text-red-400 text-xs mt-1.5">{errors.qualification}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Board / University <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="boardUniversity"
                        value={formData.boardUniversity}
                        onChange={handleInputChange}
                        placeholder="e.g. BSE Odisha / CBSE"
                        className={inputClass(errors.boardUniversity)}
                      />
                      {errors.boardUniversity && (
                        <p className="text-red-400 text-xs mt-1.5">{errors.boardUniversity}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Year of Passing <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="yearOfPassing"
                        maxLength={4}
                        value={formData.yearOfPassing}
                        onChange={handleInputChange}
                        placeholder="e.g. 2018"
                        className={inputClass(errors.yearOfPassing)}
                      />
                      {errors.yearOfPassing && (
                        <p className="text-red-400 text-xs mt-1.5">{errors.yearOfPassing}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        % / Grade <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="percentageOrGrade"
                        value={formData.percentageOrGrade}
                        onChange={handleInputChange}
                        placeholder="e.g. 68% / A"
                        className={inputClass(errors.percentageOrGrade)}
                      />
                      {errors.percentageOrGrade && (
                        <p className="text-red-400 text-xs mt-1.5">{errors.percentageOrGrade}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Experience Details */}
                <div className="space-y-6">
                  <div className="border-b border-brand-border/60 pb-2">
                    <h3 className="text-sm font-bold text-brand-cyan uppercase tracking-widest">
                      Experience Details <span className="text-brand-textMuted text-[10px]">(Optional)</span>
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Organisation Name
                      </label>
                      <input
                        type="text"
                        name="experienceOrganisation"
                        value={formData.experienceOrganisation}
                        onChange={handleInputChange}
                        placeholder="Previous company name"
                        className={inputClass(false)}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Designation
                      </label>
                      <input
                        type="text"
                        name="experienceDesignation"
                        value={formData.experienceDesignation}
                        onChange={handleInputChange}
                        placeholder="e.g. Security Guard"
                        className={inputClass(false)}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Joining Date
                      </label>
                      <input
                        type="date"
                        name="experienceJoiningDate"
                        value={formData.experienceJoiningDate}
                        onChange={handleInputChange}
                        className={inputClass(false)}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Exit Date
                      </label>
                      <input
                        type="date"
                        name="experienceExitDate"
                        value={formData.experienceExitDate}
                        onChange={handleInputChange}
                        className={inputClass(false)}
                      />
                    </div>
                  </div>
                </div>

                {/* Physical & Medical Details */}
                <div className="space-y-6">
                  <div className="border-b border-brand-border/60 pb-2">
                    <h3 className="text-sm font-bold text-brand-cyan uppercase tracking-widest">
                      Physical &amp; Medical Details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Height <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="height"
                        value={formData.height}
                        onChange={handleInputChange}
                        placeholder="e.g. 5'8&quot; / 173 cm"
                        className={inputClass(errors.height)}
                      />
                      {errors.height && <p className="text-red-400 text-xs mt-1.5">{errors.height}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Weight <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="weight"
                        value={formData.weight}
                        onChange={handleInputChange}
                        placeholder="e.g. 68 kg"
                        className={inputClass(errors.weight)}
                      />
                      {errors.weight && <p className="text-red-400 text-xs mt-1.5">{errors.weight}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Chest Size <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="chestSize"
                        value={formData.chestSize}
                        onChange={handleInputChange}
                        placeholder="e.g. 36 in / 91 cm"
                        className={inputClass(errors.chestSize)}
                      />
                      {errors.chestSize && <p className="text-red-400 text-xs mt-1.5">{errors.chestSize}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Blood Group <span className="text-brand-cyan">*</span>
                      </label>
                      <select
                        name="bloodGroup"
                        value={formData.bloodGroup}
                        onChange={handleInputChange}
                        className={`${inputClass(errors.bloodGroup)} cursor-pointer`}
                      >
                        <option value="" className="bg-brand-bgSecondary text-brand-textMuted">Select Blood Group</option>
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                          <option key={bg} value={bg} className="bg-brand-bgSecondary text-white">
                            {bg}
                          </option>
                        ))}
                      </select>
                      {errors.bloodGroup && <p className="text-red-400 text-xs mt-1.5">{errors.bloodGroup}</p>}
                    </div>
                  </div>
                </div>

                {/* Nominee Details */}
                <div className="space-y-6">
                  <div className="border-b border-brand-border/60 pb-2">
                    <h3 className="text-sm font-bold text-brand-cyan uppercase tracking-widest">
                      Nominee Details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Nominee Name <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="nomineeName"
                        value={formData.nomineeName}
                        onChange={handleInputChange}
                        placeholder="Enter nominee full name"
                        className={inputClass(errors.nomineeName)}
                      />
                      {errors.nomineeName && <p className="text-red-400 text-xs mt-1.5">{errors.nomineeName}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Relation with Candidate <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="nomineeRelation"
                        value={formData.nomineeRelation}
                        onChange={handleInputChange}
                        placeholder="e.g. Father / Mother / Spouse"
                        className={inputClass(errors.nomineeRelation)}
                      />
                      {errors.nomineeRelation && <p className="text-red-400 text-xs mt-1.5">{errors.nomineeRelation}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Nominee Date of Birth <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="date"
                        name="nomineeDob"
                        value={formData.nomineeDob}
                        onChange={handleInputChange}
                        className={inputClass(errors.nomineeDob)}
                      />
                      {errors.nomineeDob && <p className="text-red-400 text-xs mt-1.5">{errors.nomineeDob}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                      Nominee Address <span className="text-brand-cyan">*</span>
                    </label>
                    <textarea
                      name="nomineeAddress"
                      rows={2}
                      value={formData.nomineeAddress}
                      onChange={handleInputChange}
                      placeholder="Nominee's full residential address"
                      className={inputClass(errors.nomineeAddress)}
                    />
                    {errors.nomineeAddress && <p className="text-red-400 text-xs mt-1.5">{errors.nomineeAddress}</p>}
                  </div>
                </div>

                {/* Section 2: Position & Location */}
                <div className="space-y-6">
                  <div className="border-b border-brand-border/60 pb-2">
                    <h3 className="text-sm font-bold text-brand-cyan uppercase tracking-widest">
                      Position &amp; Site Preference
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Preferred Position <span className="text-brand-cyan">*</span>
                      </label>
                      <select
                        name="preferredPosition"
                        value={formData.preferredPosition}
                        onChange={handleInputChange}
                        className={`${inputClass(false)} cursor-pointer`}
                      >
                        {POSITIONS.map((pos) => (
                          <option key={pos} value={pos} className="bg-brand-bgSecondary text-white">
                            {pos}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Alloted Site Preference <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        placeholder="e.g. Bhubaneswar / Raipur / Noida"
                        className={inputClass(errors.location)}
                      />
                      {errors.location && <p className="text-red-400 text-xs mt-1.5">{errors.location}</p>}
                    </div>
                  </div>

                  {(formData.preferredPosition.toLowerCase().includes('armed') ||
                    formData.preferredPosition === 'Security Officer' ||
                    formData.preferredPosition === 'Personal Security Officer') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-xl bg-brand-card/50 border border-brand-cyan/30">
                      <div>
                        <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                          Gun Licence Number <span className="text-brand-textMuted text-[10px]">(For Armed Guard)</span>
                        </label>
                        <input
                          type="text"
                          name="gunLicenceNumber"
                          value={formData.gunLicenceNumber}
                          onChange={handleInputChange}
                          placeholder="Enter Gun Licence Number (if applicable)"
                          className={inputClass(errors.gunLicenceNumber)}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                          Valid Up-To <span className="text-brand-textMuted text-[10px]">(For Armed Guard)</span>
                        </label>
                        <input
                          type="date"
                          name="gunLicenceValidUpto"
                          value={formData.gunLicenceValidUpto}
                          onChange={handleInputChange}
                          className={inputClass(errors.gunLicenceValidUpto)}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Reference Details */}
                <div className="space-y-6">
                  <div className="border-b border-brand-border/60 pb-2">
                    <h3 className="text-sm font-bold text-brand-cyan uppercase tracking-widest">
                      Reference Details <span className="text-brand-textMuted text-[10px]">(Optional)</span>
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Reference Name
                      </label>
                      <input
                        type="text"
                        name="referenceName"
                        value={formData.referenceName}
                        onChange={handleInputChange}
                        placeholder="Name of reference person (if any)"
                        className={inputClass(false)}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Reference Contact / Details
                      </label>
                      <input
                        type="text"
                        name="referenceContact"
                        value={formData.referenceContact}
                        onChange={handleInputChange}
                        placeholder="Phone number or relation (if any)"
                        className={inputClass(false)}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: KYC & Statutory Details */}
                <div className="space-y-6">
                  <div className="border-b border-brand-border/60 pb-2">
                    <h3 className="text-sm font-bold text-brand-cyan uppercase tracking-widest">
                      KYC &amp; Statutory Details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Aadhaar Number <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="aadhaarNumber"
                        maxLength={12}
                        value={formData.aadhaarNumber}
                        onChange={handleInputChange}
                        placeholder="12-digit Aadhaar No."
                        className={inputClass(errors.aadhaarNumber)}
                      />
                      {errors.aadhaarNumber && <p className="text-red-400 text-xs mt-1.5">{errors.aadhaarNumber}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        PAN Number <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="panNumber"
                        maxLength={10}
                        value={formData.panNumber}
                        onChange={handleInputChange}
                        placeholder="e.g. ABCDE1234F"
                        className={inputClass(errors.panNumber)}
                      />
                      {errors.panNumber && <p className="text-red-400 text-xs mt-1.5">{errors.panNumber}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        UAN Number <span className="text-brand-textMuted text-[10px]">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        name="uanNumber"
                        maxLength={12}
                        value={formData.uanNumber}
                        onChange={handleInputChange}
                        placeholder="12-digit UAN (if any)"
                        className={inputClass(errors.uanNumber)}
                      />
                      {errors.uanNumber && <p className="text-red-400 text-xs mt-1.5">{errors.uanNumber}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        ESIC Number <span className="text-brand-textMuted text-[10px]">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        name="esicNumber"
                        maxLength={17}
                        value={formData.esicNumber}
                        onChange={handleInputChange}
                        placeholder="ESIC No. (if any)"
                        className={inputClass(errors.esicNumber)}
                      />
                      {errors.esicNumber && <p className="text-red-400 text-xs mt-1.5">{errors.esicNumber}</p>}
                    </div>
                  </div>
                </div>

                {/* Section 4: Bank Account Details */}
                <div className="space-y-6">
                  <div className="border-b border-brand-border/60 pb-2">
                    <h3 className="text-sm font-bold text-brand-cyan uppercase tracking-widest">
                      Bank Account Details
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Bank Account Holder Name <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="bankAccountHolderName"
                        value={formData.bankAccountHolderName}
                        onChange={handleInputChange}
                        placeholder="Name as per bank passbook"
                        className={inputClass(errors.bankAccountHolderName)}
                      />
                      {errors.bankAccountHolderName && (
                        <p className="text-red-400 text-xs mt-1.5">{errors.bankAccountHolderName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Bank Name <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="bankName"
                        value={formData.bankName}
                        onChange={handleInputChange}
                        placeholder="e.g. State Bank of India"
                        className={inputClass(errors.bankName)}
                      />
                      {errors.bankName && <p className="text-red-400 text-xs mt-1.5">{errors.bankName}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        Account Number <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="accountNumber"
                        maxLength={18}
                        value={formData.accountNumber}
                        onChange={handleInputChange}
                        placeholder="Enter bank account number"
                        className={inputClass(errors.accountNumber)}
                      />
                      {errors.accountNumber && <p className="text-red-400 text-xs mt-1.5">{errors.accountNumber}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-white uppercase tracking-wider mb-2">
                        IFSC Code <span className="text-brand-cyan">*</span>
                      </label>
                      <input
                        type="text"
                        name="ifscCode"
                        maxLength={11}
                        value={formData.ifscCode}
                        onChange={handleInputChange}
                        placeholder="e.g. SBIN0001234"
                        className={inputClass(errors.ifscCode)}
                      />
                      {errors.ifscCode && <p className="text-red-400 text-xs mt-1.5">{errors.ifscCode}</p>}
                    </div>
                  </div>
                </div>

                {/* Section 5: Document Uploads */}
                <div className="space-y-6">
                  <div className="border-b border-brand-border/60 pb-2">
                    <h3 className="text-sm font-bold text-brand-cyan uppercase tracking-widest">
                      Document Uploads
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FileUploadBox
                      id="photoUpload"
                      label="Passport Size Photo (Up to 2MB)"
                      accept="image/*"
                      hint="Accepted formats: JPG, PNG, WEBP"
                      file={files.photo}
                      error={errors.photo}
                      icon={ImageIcon}
                      allowCamera
                      onOpenCamera={() => setCameraTarget('photo')}
                      onChange={handleFileChange('photo', 2)}
                      onRemove={() => setFiles((prev) => ({ ...prev, photo: null }))}
                    />

                    <FileUploadBox
                      id="signatureUpload"
                      label="Upload Signature (Up to 2MB)"
                      accept="image/*"
                      hint="Accepted formats: JPG, PNG, WEBP"
                      file={files.signature}
                      error={errors.signature}
                      icon={PenTool}
                      allowCamera
                      onOpenCamera={() => setCameraTarget('signature')}
                      onChange={handleFileChange('signature', 2)}
                      onRemove={() => setFiles((prev) => ({ ...prev, signature: null }))}
                    />
                  </div>
                </div>

                {/* Terms & Conditions Acceptance */}
                <div className="p-4 sm:p-5 rounded-xl bg-brand-bgSecondary/70 border border-brand-border/70 space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="termsAccepted"
                      checked={Boolean(formData.termsAccepted)}
                      onChange={handleInputChange}
                      className="mt-1 h-4 w-4 rounded border-brand-border bg-brand-bgSecondary text-brand-cyan focus:ring-brand-cyan flex-shrink-0 cursor-pointer"
                    />
                    <div className="text-xs text-white/90 leading-relaxed space-y-1">
                      <p className="font-bold text-brand-cyan uppercase tracking-wider">
                        Terms &amp; Conditions Acceptance <span className="text-brand-cyan">*</span>
                      </p>
                      <p>I clearly understand and accept that:</p>
                      <p>1. I am being engaged strictly on a contractual basis under the TRIVANTA IMPEX.</p>
                      <p>2. This engagement does not confer any right, lien, or claim for permanent employment or regularization with TRIVANTA IMPEX.</p>
                      <p>3. Any false information, suppression of facts, or misconduct will result in immediate termination of my contractual engagement without notice.</p>
                      <p>4. I agree to abide by all workplace rules, safety protocols, and PPE requirements during my duty hours, and I confirm that I have no pending criminal cases or convictions.</p>
                    </div>
                  </label>
                  {errors.termsAccepted && (
                    <p className="text-red-400 text-xs pl-7">{errors.termsAccepted}</p>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 rounded-xl text-base font-bold text-white bg-gradient-to-r from-brand-electric to-brand-cyan hover:from-[#0070E0] hover:to-brand-cyan shadow-glow-sm hover:shadow-glow-md transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Processing Application...</span>
                      </span>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Application</span>
                      </>
                    )}
                  </button>
                  <p className="text-[11px] text-center text-brand-textMuted mt-3">
                    Your application data is transmitted securely to our recruitment operations team. Trivanta Impex follows equal opportunity hiring.
                  </p>
                </div>

              </form>
            )}

          </div>
        </div>

      </div>

      <CameraCaptureModal
        isOpen={Boolean(cameraTarget)}
        title={cameraTarget === 'signature' ? 'Capture Signature' : 'Capture Passport Size Photo'}
        facingMode={cameraTarget === 'signature' ? 'environment' : 'user'}
        onCapture={(capturedFile) => {
          if (!cameraTarget) return;
          setFiles((prev) => ({ ...prev, [cameraTarget]: capturedFile }));
          setErrors((prev) => ({ ...prev, [cameraTarget]: '' }));
        }}
        onClose={() => setCameraTarget(null)}
      />
    </section>
  );
};
