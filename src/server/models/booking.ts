import mongoose, { Schema, type Model, type Types } from "mongoose";

export const BOOKING_STATUSES = ["confirmed", "completed", "no-show", "cancelled"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export interface IBooking {
  client: Types.ObjectId;
  reference: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  mode: "in-person" | "online";
  start: Date;
  hours: number;
  notes: string;
  status: BookingStatus;
  source: string;
  /** Secret in the client's private link for changing this booking. */
  manageToken: string;
  createdAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    client: { type: Schema.Types.ObjectId, ref: "Client", required: true, index: true },
    reference: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    service: { type: String, required: true },
    mode: { type: String, enum: ["in-person", "online"], required: true },
    start: { type: Date, required: true },
    hours: { type: Number, enum: [1, 2], default: 1 },
    notes: { type: String, default: "" },
    status: { type: String, enum: BOOKING_STATUSES, default: "confirmed" },
    source: { type: String, default: "Direct" },
    manageToken: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

// The dashboard report looks bookings up by the day they were made.
bookingSchema.index({ createdAt: -1 });
// The booking lists, in both directions.
bookingSchema.index({ start: 1, _id: 1 });

export const Booking: Model<IBooking> =
  mongoose.models.Booking ?? mongoose.model<IBooking>("Booking", bookingSchema);

/** One document per taken hour. The unique start time is what prevents double booking. */
export interface ISlot {
  start: Date;
  booking: Types.ObjectId | null;
  reason: string;
}

const slotSchema = new Schema<ISlot>({
  start: { type: Date, required: true, unique: true },
  booking: { type: Schema.Types.ObjectId, ref: "Booking", default: null, index: true },
  reason: { type: String, default: "" },
});

export const Slot: Model<ISlot> =
  mongoose.models.Slot ?? mongoose.model<ISlot>("Slot", slotSchema);
