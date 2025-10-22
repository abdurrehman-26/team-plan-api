import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { User } from "../user/user.model.js";
import { APIError } from "../utils/ApiError.js";

export const checkUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token =
      req.cookies?.teamtask_at ||
      req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return next(); // early exit if no token
    }

    if (!process.env.ACCESS_TOKEN_SECRET) {
      throw new Error("ACCESS_TOKEN_SECRET environment variable not set");
    }

    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET) as {
      id: string;
      email: string;
    };
    const user = await User.findById(decodedToken.id).select("-password"); // exclude password
    if (!user) {
      return next(new APIError("Unauthorized", 401));
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return next(
        new APIError("Session expired. Please login again to continue.", 401)
      );
    }
    if (error instanceof jwt.NotBeforeError) {
      return next(new APIError("Token not active yet. Try again later.", 401));
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return next(new APIError("Invalid token. Please log in again.", 401));
    }
    next(error); // unexpected errors
  }
};

export const blockunAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    throw new APIError("Unauthorized", 401);
  }
  next();
};
