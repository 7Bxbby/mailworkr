import mongoose, { Document, Schema } from 'mongoose';

export interface IInviteCode extends Document {
  inviteCode: string,
  creator: string,
  uses: number,
  maxUses: number,
  usedBy: string[],
  createdAt: Date;
  updatedAt: Date;
}

const InviteCodeScheme = new Schema<IInviteCode>(
  {
    inviteCode: {
      type: String,
      required: true,
      trim: true,
    },
    creator: {
      type: String,
      required: true,
      trim: true
    },
    uses: {
      type: Number,
      required: false,
      default: 0,
    },
    maxUses:{
      type: Number,
      required: true,
      default: 1,
    },
    usedBy: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true,
  }
);



// Only create the model if it doesn't exist already (for Next.js hot reloading)
const InviteCode = mongoose.models.InviteCode || mongoose.model<IInviteCode>('InviteCode', InviteCodeScheme);

export default InviteCode;