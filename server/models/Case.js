import mongoose from 'mongoose'
const caseSchema = new mongoose.Schema({
  caseId: { type: String, required: true, unique: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, enum: ['Phishing', 'Identity Theft', 'Online Fraud', 'Cyberstalking', 'Data Breach', 'Malware', 'Other'], default: 'Other' },
  description: { type: String, required: true, maxlength: 10000 },
  incidentDate: { type: Date, default: null },
  location: { type: String, trim: true, maxlength: 160, default: '' },
  status: { type: String, enum: ['Open', 'Under Investigation', 'Resolved', 'Closed'], default: 'Open' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true })
export default mongoose.model('Case', caseSchema)
