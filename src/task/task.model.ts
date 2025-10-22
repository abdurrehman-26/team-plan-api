import { model, Types, Schema } from "mongoose";

export interface Itask {
  title: string;
  description: string;
  teamId: Types.ObjectId;
  assignedTo: Types.ObjectId | null;
  isCompleted: boolean;
}

const taskSchema = new Schema<Itask>({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  teamId: {
    type: Schema.Types.ObjectId,
    ref: "Team",
    required: true,
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
});

export const Task = model<Itask>("Task", taskSchema);
