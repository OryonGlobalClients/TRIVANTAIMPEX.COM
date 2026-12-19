import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    dob: { type: String, default: '' },
    fatherName: { type: String, default: '', trim: true },
    motherName: { type: String, default: '', trim: true },
    gender: { type: String, default: '' },
    maritalStatus: { type: String, default: '' },
    wifeName: { type: String, default: '', trim: true },
    wifeDob: { type: String, default: '' },
    height: { type: String, default: '', trim: true },
    weight: { type: String, default: '', trim: true },
    chestSize: { type: String, default: '', trim: true },
    bloodGroup: { type: String, default: '', trim: true },
    nomineeName: { type: String, default: '', trim: true },
    nomineeRelation: { type: String, default: '', trim: true },
    nomineeAddress: { type: String, default: '', trim: true },
    nomineeDob: { type: String, default: '' },
    phone: { type: String, required: true, trim: true },
    emergencyContact: { type: String, default: '', trim: true },
    email: { type: String, required: true, trim: true },
    address: { type: String, default: '', trim: true },
    qualification: { type: String, default: '', trim: true },
    boardUniversity: { type: String, default: '', trim: true },
    yearOfPassing: { type: String, default: '', trim: true },
    percentageOrGrade: { type: String, default: '', trim: true },
    preferredPosition: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    gunLicenceNumber: { type: String, default: '', trim: true },
    gunLicenceValidUpto: { type: String, default: '' },
    experienceOrganisation: { type: String, default: '', trim: true },
    experienceDesignation: { type: String, default: '', trim: true },
    experienceJoiningDate: { type: String, default: '' },
    experienceExitDate: { type: String, default: '' },
    referenceName: { type: String, default: '', trim: true },
    referenceContact: { type: String, default: '', trim: true },
    termsAccepted: { type: Boolean, default: false },
    aadhaarNumber: { type: String, default: '', trim: true },
    panNumber: { type: String, default: '', trim: true },
    uanNumber: { type: String, default: '', trim: true },
    esicNumber: { type: String, default: '', trim: true },
    bankAccountHolderName: { type: String, default: '', trim: true },
    bankName: { type: String, default: '', trim: true },
    accountNumber: { type: String, default: '', trim: true },
    ifscCode: { type: String, default: '', trim: true },
    photoFileName: { type: String, default: '' },
    signatureFileName: { type: String, default: '' },
    photoDataUrl: { type: String, default: '' },
    signatureDataUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Under Review', 'Shortlisted', 'Interviewed', 'Hired', 'Archived'],
      default: 'Under Review',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Application = mongoose.model('Application', applicationSchema);
