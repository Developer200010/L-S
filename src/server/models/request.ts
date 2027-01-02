import mongoose, { Schema, type Model, type Types } from "mongoose";

interface IContactDetails {
  client: Types.ObjectId;
  reference: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  createdAt: Date;
}

const contactDetails = {
  client: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
  reference: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  source: { type: String, default: "Direct" },
};

export const PAYMENT_STATUSES = ["pending", "paid", "cancelled"] as const;

export interface IPayment extends IContactDetails {
  amountCents: number;
  method: string;
  status: (typeof PAYMENT_STATUSES)[number];
  paidAt: Date | null;
}

const paymentSchema = new Schema<IPayment>(
  {
    ...contactDetails,
    amountCents: { type: Number, required: true, min: 0 },
    method: { type: String, required: true },
    status: { type: String, enum: PAYMENT_STATUSES, default: "pending" },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// The dashboard filters and sorts by these.
paymentSchema.index({ createdAt: -1 });
paymentSchema.index({ status: 1, paidAt: 1 });
paymentSchema.index({ status: 1, createdAt: -1 });

export const Payment: Model<IPayment> =
  mongoose.models.Payment ?? mongoose.model<IPayment>("Payment", paymentSchema);

export const DOCUMENT_STATUSES = ["requested", "link-sent", "received"] as const;

/** Tracks who needs to upload. The documents go to ShareFile once its link is set, and to ClientFile until then. */
export interface IDocumentRequest extends IContactDetails {
  service: string;
  status: (typeof DOCUMENT_STATUSES)[number];
}

const documentRequestSchema = new Schema<IDocumentRequest>(
  {
    ...contactDetails,
    service: { type: String, required: true },
    status: { type: String, enum: DOCUMENT_STATUSES, default: "requested" },
  },
  { timestamps: true },
);

documentRequestSchema.index({ createdAt: -1 });
documentRequestSchema.index({ status: 1 });

export const DocumentRequest: Model<IDocumentRequest> =
  mongoose.models.DocumentRequest ??
  mongoose.model<IDocumentRequest>("DocumentRequest", documentRequestSchema);

/** Documents sent before ShareFile is connected. Private: only the signed-in dashboard route may serve them. */
export interface IClientFile {
  request: Types.ObjectId;
  name: string;
  contentType: string;
  size: number;
  data: Buffer;
}

const clientFileSchema = new Schema<IClientFile>(
  {
    request: { type: Schema.Types.ObjectId, ref: "DocumentRequest", required: true, index: true },
    name: { type: String, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true },
);

export const ClientFile: Model<IClientFile> =
  mongoose.models.ClientFile ?? mongoose.model<IClientFile>("ClientFile", clientFileSchema);

export const MESSAGE_STATUSES = ["new", "answered"] as const;

export interface IMessage {
  name: string;
  email: string;
  phone: string;
  message: string;
  source: string;
  status: (typeof MESSAGE_STATUSES)[number];
  createdAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    message: { type: String, required: true },
    source: { type: String, default: "Direct" },
    status: { type: String, enum: MESSAGE_STATUSES, default: "new" },
  },
  { timestamps: true },
);

messageSchema.index({ createdAt: -1 });
messageSchema.index({ status: 1 });

export const Message: Model<IMessage> =
  mongoose.models.Message ?? mongoose.model<IMessage>("Message", messageSchema);
