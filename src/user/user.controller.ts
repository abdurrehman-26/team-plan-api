import { Request, Response } from "express";
import * as userService from "./user.service.js";
import * as userValidators from "./user.validator.js";
import { APIError } from "../utils/ApiError.js";

export const register = async (req: Request, res: Response) => {
  const parsed = userValidators.registerUserSchema.parse(req.body);
  const user = await userService.registerUser(parsed);
  res.status(201).json({ user });
};

export const login = async (req: Request, res: Response) => {
  const parsed = userValidators.loginUserSchema.parse(req.body);
  const { user, accessToken } = await userService.loginUser(parsed);
  res
    .status(200)
    .cookie("teamtask_at", accessToken, {
      maxAge: 1000 * 60 * 60 * 24 * 30,
      httpOnly: true, // Can't be accessed via JavaScript
      secure: true,
      sameSite: "none",
    })
    .json({ user, accessToken });
};

export const logout = async (req: Request, res: Response) => {
  res
    .status(200)
    .clearCookie("teamtask_at", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    })
    .json({ status: "success", message: "Logged out successfully" });
};

export const getUser = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new APIError("Unauthorized", 401);
  }
  const user = await userService.getUser(userId);
  res.status(200).json(user);
};
