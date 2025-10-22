import mongoose from "mongoose";
import { APIError } from "../utils/ApiError.js";
import { Task } from "./task.model.js";
import { createTaskDTO, updateTaskDTO } from "./task.validator.js";
import { IUser } from "../types/user/index.js";
import { TeamRole } from "../utils/decorators/TeamRole.js";
import { Membership } from "../membership/membership.model.js";

export class TaskService {
  user: IUser;
  constructor(user: IUser) {
    this.user = user;
  }
  @TeamRole(["admin"])
  async createTask(teamId: string, data: createTaskDTO) {
    const createdTask = await Task.create({
      title: data.title,
      description: data.description,
      teamId,
    });
    return {
      id: createdTask.id,
      title: createdTask.title,
      description: createdTask.description,
      teamId: createdTask.teamId,
      assignedTo: createdTask.assignedTo,
    };
  }
  @TeamRole(["admin"])
  async assignTask(teamId: string, taskId: string, assigneeId: string) {
    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      throw new APIError("Invalid team Id", 400);
    }
    const task = await Task.findOne({
      teamId,
      _id: taskId,
    });
    if (!task) {
      throw new APIError("Task not found", 404);
    }
    if (task.assignedTo) {
      throw new APIError("Task is already assigned to a member", 400);
    }
    const member = await Membership.findOne({
      userId: assigneeId,
      teamId,
    });
    if (!member) {
      throw new APIError("No team member found with provided assignee Id", 404);
    }
    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      {
        assignedTo: assigneeId,
      },
      {
        new: true,
      }
    );
    if (!updatedTask) {
      throw new APIError("Something went wrong while updating task", 500);
    }
    return {
      id: updatedTask.id,
      title: updatedTask.title,
      description: updatedTask.description,
      assignedTo: updatedTask.assignedTo,
      isCompleted: updatedTask.isCompleted,
    };
  }
  @TeamRole(["admin", "member"])
  async completeTask(teamId: string, taskId: string) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new APIError("Task not found", 404);
    }
    if (!task.assignedTo?.equals(this.user.id)) {
      throw new APIError("Forbidden, Task was not assigned to you", 403);
    }
    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      {
        isCompleted: true,
      },
      { new: true }
    );
    if (!updatedTask) {
      throw new APIError("Something went wrong while updating task", 500);
    }
    return {
      title: updatedTask.title,
      description: updatedTask.description,
      teamId: updatedTask.teamId,
      assignedTo: updatedTask.assignedTo,
      isCompleted: updatedTask.isCompleted,
    };
  }
  @TeamRole(["admin", "member"])
  async getTaskById(teamId: string, taskId: string) {
    const task = await Task.findOne({
      _id: taskId,
      teamId,
    });
    if (!task) {
      throw new APIError("Task not found", 404);
    }
    return task;
  }
  @TeamRole(["admin", "member"])
  async getAllTasksInTeam(teamId: string) {
    const tasks = await Task.find({
      teamId,
    })
      .select("-__v")
      .lean();
    return tasks.map((task) => ({
      id: task._id,
      title: task.title,
      description: task.description,
      teamId: task.teamId,
      assignedTo: task.assignedTo,
      isCompleted: task.isCompleted,
    }));
  }
  async getAllMyTasks() {
    const tasks = await Task.find({
      assignedTo: this.user.id,
    })
      .select("-__v")
      .lean();
    return tasks.map((task) => ({
      id: task._id,
      title: task.title,
      description: task.description,
      teamId: task.teamId,
      assignedTo: task.assignedTo,
      isCompleted: task.isCompleted,
    }));
  }
  @TeamRole(["admin"])
  async updateTask(teamId: string, taskId: string, data: updateTaskDTO) {
    const task = await Task.findOne({
      _id: taskId,
      teamId,
    });
    if (!task) {
      throw new APIError("Task not found", 404);
    }
    const updatedTask = await Task.findByIdAndUpdate(
      taskId,
      {
        title: data.title,
        description: data.description,
      },
      {
        new: true,
      }
    );
    if (!updatedTask) {
      throw new APIError("Something went wrong while updating task", 500);
    }
    return {
      id: updatedTask.id,
      title: updatedTask.title,
      description: updatedTask.description,
      teamId: updatedTask.teamId,
      assignedTo: updatedTask.assignedTo,
      isCompleted: updatedTask.isCompleted,
    };
  }
  @TeamRole(["admin"])
  async deleteTask(teamId: string, taskId: string) {
    const task = await Task.findOne({
      _id: taskId,
      teamId,
    });
    if (!task) {
      throw new APIError("Task not found", 404);
    }
    const updatedTask = await Task.findByIdAndDelete(taskId);
    if (!updatedTask) {
      throw new APIError("Something went wrong while updating task", 500);
    }
    return {
      id: updatedTask.id,
      title: updatedTask.title,
      description: updatedTask.description,
      teamId: updatedTask.teamId,
      assignedTo: updatedTask.assignedTo,
      isCompleted: updatedTask.isCompleted,
    };
  }
}
