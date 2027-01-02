import mongoose, { Schema, type Model } from "mongoose";

export interface IClient {
  /** Shown to the client and used by staff to match bookings, payments and documents. */
  reference: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  notes: string;
  createdAt: Date;
}

const clientSchema = new Schema<IClient>(
  {
    reference: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    source: { type: String, default: "Direct" },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

clientSchema.index({ createdAt: -1 });

export const Client: Model<IClient> =
  mongoose.models.Client ?? mongoose.model<IClient>("Client", clientSchema);
