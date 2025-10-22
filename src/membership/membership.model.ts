import { Schema, model, Types } from "mongoose";
import { TeamRole } from "../team/team.model.js";

export interface IMembership {
  userId: Types.ObjectId;
  teamId: Types.ObjectId;
  role: TeamRole;
}

const membershipSchema = new Schema<IMembership>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    teamId: { type: Schema.Types.ObjectId, ref: "Team", required: true },
    role: {
      type: String,
      enum: ["admin", "member"],
      default: "member",
    },
  },
  { timestamps: true }
);

membershipSchema.index({ userId: 1, teamId: 1 }, { unique: true });

export const Membership = model<IMembership>("Membership", membershipSchema);
