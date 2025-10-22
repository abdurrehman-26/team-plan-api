import { LoginUserDTO, RegisterUserDTO } from "./user.validator.js";
import { User } from "./user.model.js";
import { APIError } from "../utils/ApiError.js";

export const registerUser = async (
  data: RegisterUserDTO
): Promise<{ name: string; email: string; id: string }> => {
  const existing = await User.findOne({ email: data.email });
  if (existing) throw new APIError("Email already in use", 400);

  const createdUser = await User.create({
    name: data.name,
    email: data.email,
    password: data.password,
  });

  return {
    id: createdUser.id,
    name: createdUser.name,
    email: createdUser.email,
  };
};

export const loginUser = async (
  data: LoginUserDTO
): Promise<{
  user: { name: string; email: string; id: string };
  accessToken: string;
}> => {
  const user = await User.findOne({ email: data.email });
  if (!user) throw new APIError("Invalid credentials here", 401);

  const valid = await user.isPasswordCorrect(data.password);
  if (!valid) throw new APIError("Invalid credentials", 401);

  const accessToken = await user.generateAccessToken();

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    accessToken,
  };
};

export const getUser = async (userId: string) => {
  const user = await User.findById(userId).select(
    "-password -__v -createdAt -updatedAt"
  );
  if (!user) {
    throw new APIError("User not found", 404);
  }
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
};
