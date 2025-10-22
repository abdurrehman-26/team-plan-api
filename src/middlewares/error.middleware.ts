import { NextFunction, Request, Response } from "express-serve-static-core";
import { APIError } from "../utils/ApiError.js";
import { ZodError } from "zod";

function formatZodErrorPath(path: PropertyKey[]): string {
  return path
    .map((segment, index) => {
      // If it's a number, treat it as an array index → [index]
      if (typeof segment === "number") {
        return `[${segment}]`;
      }
      // If it's a string and it's not the first segment, prefix with "."
      return index === 0 ? String(segment) : `.${String(segment)}`;
    })
    .join("");
}

const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof ZodError) {
    const details: Record<string, string> = {};
    for (const issue of err.issues) {
      const path = formatZodErrorPath(issue.path);
      if (path) {
        details[path] = issue.message;
      }
    }
    return res.status(400).json({
      status: "failed",
      message: "Validation error",
      details,
    });
  }
  if (err instanceof APIError && err.isOperational) {
    return res.status(err.statusCode || 500).json({
      status: err.status || "error",
      message: err.message || "Internal server error",
    });
  } else {
    res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
    next(err);
  }
};

export default errorHandler;
