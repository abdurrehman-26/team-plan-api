import { Document, Types } from "mongoose";

export interface IUser extends Document<Types.ObjectId> {
  id: string;
  name: string;
  email: string;
  password: string;
  generateAccessToken: () => Promise<string>;
  generateRefreshToken: () => Promise<string>;
  isPasswordCorrect: (password: string) => Promise<boolean>;
}
