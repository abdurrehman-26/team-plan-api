import { IUser } from "./user/index.ts";

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}
