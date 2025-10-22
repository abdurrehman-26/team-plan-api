import { Schema, model, Types } from "mongoose";

export interface IinviteCode {
  code: string;
  teamId: Types.ObjectId;
  is_used: boolean;
}

const inviteCodeSchema = new Schema<IinviteCode>({
  code: {
    type: String,
    required: true,
  },
  teamId: {
    type: Schema.Types.ObjectId,
    ref: "Team",
    required: true,
  },
  is_used: {
    type: Boolean,
    default: false,
  },
});

export const InviteCode = model<IinviteCode>("InviteCode", inviteCodeSchema);
