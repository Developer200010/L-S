import mongoose, { Schema, type Model } from "mongoose";

/** Single document holding everything staff can edit on the website. */
export interface IContent {
  key: string;
  data: Record<string, unknown>;
}

const contentSchema = new Schema<IContent>(
  {
    key: { type: String, required: true, unique: true },
    data: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false },
);

export const Content: Model<IContent> =
  mongoose.models.Content ?? mongoose.model<IContent>("Content", contentSchema);

/** Photos and the yearly letter uploaded from the dashboard. */
export interface IFile {
  key: string;
  contentType: string;
  data: Buffer;
}

const fileSchema = new Schema<IFile>(
  {
    key: { type: String, required: true, unique: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
);

export const StoredFile: Model<IFile> =
  mongoose.models.StoredFile ?? mongoose.model<IFile>("StoredFile", fileSchema);

export interface IRateLimit {
  key: string;
  count: number;
  expiresAt: Date;
}

const rateLimitSchema = new Schema<IRateLimit>({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const RateLimit: Model<IRateLimit> =
  mongoose.models.RateLimit ?? mongoose.model<IRateLimit>("RateLimit", rateLimitSchema);
