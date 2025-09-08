import mongoose, { Document, Schema } from 'mongoose';

export interface IEmail extends Document {
  from: {
    email: string,
    fullName: string
  }
  to: string;
  subject: string;
  content: string;
  receivedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EmailSchema = new Schema<IEmail>(
  {
    from: {
        type: Object,
        required: true,
        trim: true
    },
    to: {
        type: String,
        required: true,
        trim: true,
    },
    subject: {
        type: String, 
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true, 
        trim: true
    },
    receivedAt: {
        type: Date,
        required: true,
    }
  },
  {
    timestamps: true,
  }
);


// Only create the model if it doesn't exist already (for Next.js hot reloading)
const Email = mongoose.models.Email || mongoose.model<IEmail>('Email', EmailSchema);

export default Email;