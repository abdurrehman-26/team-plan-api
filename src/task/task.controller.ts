import { Request, Response } from "express";
import * as taskValidator from "./task.validator.js";
import { APIError } from "../utils/ApiError.js";
import { TaskService } from "./task.service.js";

export const createTask = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 400);
  }
  const parsed = taskValidator.createTaskSchema.parse(req.body);
  const service = new TaskService(req.user);
  const task = await service.createTask(teamId, parsed);
  res.status(201).json(task);
};

export const assignTask = async (req: Request, res: Response) => {
  const { teamId, taskId, assigneeId } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 400);
  }
  const service = new TaskService(req.user);
  const assignedTask = await service.assignTask(teamId, taskId, assigneeId);
  res.status(200).json({
    id: assignedTask.id,
    title: assignedTask.title,
    description: assignedTask.description,
    assignedTo: assignedTask.assignedTo,
  });
};

export const completeTask = async (req: Request, res: Response) => {
  const { teamId, taskId } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 500);
  }
  const service = new TaskService(req.user);
  const completedTask = await service.completeTask(teamId, taskId);
  res.status(200).json(completedTask);
};

export const getTaskById = async (req: Request, res: Response) => {
  const { taskId, teamId } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 500);
  }
  const service = new TaskService(req.user);
  const task = await service.getTaskById(teamId, taskId);
  res.status(200).json({
    id: task.id,
    title: task.title,
    description: task.description,
    teamId: task.teamId,
    assignedTo: task.assignedTo,
    isCompleted: task.isCompleted,
  });
};

export const getAllTasksInTeam = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 500);
  }
  const service = new TaskService(req.user);
  const tasks = await service.getAllTasksInTeam(teamId);
  res.status(200).json(tasks);
};

export const getAllMyTasks = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new APIError("User not found", 500);
  }
  const service = new TaskService(req.user);
  const tasks = await service.getAllMyTasks();
  res.status(200).json(tasks);
};

export const updateTask = async (req: Request, res: Response) => {
  const { teamId, taskId } = req.params;
  if (!req.body) {
    throw new APIError("Request body is required", 400);
  }
  if (!req.user) {
    throw new APIError("User not found", 500);
  }
  const parsed = taskValidator.updateTaskSchema.parse(req.body);
  const service = new TaskService(req.user);

  const updatedTask = await service.updateTask(teamId, taskId, {
    title: parsed.title,
    description: parsed.description,
  });
  res.status(201).json({
    id: updatedTask.id,
    title: updatedTask.title,
    description: updatedTask.description,
    teamId: updatedTask.teamId,
    assignedTo: updatedTask.assignedTo,
    isCompleted: updatedTask.isCompleted,
  });
};

export const deleteTask = async (req: Request, res: Response) => {
  const { teamId, taskId } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 500);
  }
  const service = new TaskService(req.user);

  const deletedTask = await service.deleteTask(teamId, taskId);
  res.status(201).json({
    id: deletedTask.id,
    title: deletedTask.title,
    description: deletedTask.description,
    teamId: deletedTask.teamId,
    assignedTo: deletedTask.assignedTo,
    isCompleted: deletedTask.isCompleted,
  });
};
