import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      maxlength: [100, 'Name must be 100 characters or fewer.'],
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required.'],
      trim: true,
      unique: true, // MongoDB unique index -> no duplicate student IDs
      match: [/^\d{1,10}$/, 'Student ID must be 1-10 digits.'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
      trim: true,
      match: [/^[0-9()+\-.\s]{7,20}$/, 'Phone must be 7-20 characters using digits, spaces, ( ) + - or .'],
    },
    zip: {
      type: String,
      required: [true, 'ZIP code is required.'],
      trim: true,
      match: [/^\d{5}(-\d{4})?$/, 'ZIP code must be 5 digits (or ZIP+4, like 77001-1234).'],
    },
  },
  { timestamps: true, versionKey: false },
);

// Speeds up searching by name.
studentSchema.index({ name: 1 });

export default mongoose.model('Student', studentSchema);
