import { Request } from "express-serve-static-core";
import { APIError } from "../utils/ApiError.js";

const notFound = (req: Request) => {
  throw new APIError(`Route ${req.originalUrl} not found`, 404);
};

export default notFound;
