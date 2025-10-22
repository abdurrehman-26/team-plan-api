import { Schema, model, Types } from "mongoose";

export type TeamRole = "admin" | "member";

export interface ITeam {
  name: string;
  createdBy: Types.ObjectId;
}

const teamSchema = new Schema<ITeam>(
  {
    name: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const Team = model<ITeam>("Team", teamSchema);
