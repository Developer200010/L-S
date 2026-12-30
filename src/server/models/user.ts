import mongoose, { Schema, type Model, type Types } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  role: "owner" | "secretary";
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["owner", "secretary"], default: "secretary" },
  },
  { timestamps: true },
);

export const User: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>("User", userSchema);

export interface ISession {
  tokenHash: string;
  user: Types.ObjectId;
  expiresAt: Date;
}

const sessionSchema = new Schema<ISession>({
  tokenHash: { type: String, required: true, unique: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const Session: Model<ISession> =
  mongoose.models.Session ?? mongoose.model<ISession>("Session", sessionSchema);
