import { Router } from "express";
import { blockunAuth, checkUser } from "../middlewares/auth.middleware.js";
import * as taskController from "./task.controller.js";

const router = Router();

router.use(checkUser);
router.use(blockunAuth);

router.post("/teams/:teamId/tasks", taskController.createTask);
router.get("/teams/:teamId/tasks/:taskId", taskController.getTaskById);
router.get("/teams/:teamId/tasks", taskController.getAllTasksInTeam);

router.get("/tasks/my-tasks", taskController.getAllMyTasks);

router.patch("/teams/:teamId/tasks/:taskId", taskController.updateTask);
router.delete("/teams/:teamId/tasks/:taskId", taskController.deleteTask);

router.patch(
  "/teams/:teamId/tasks/:taskId/assign/:assigneeId",
  taskController.assignTask
);

router.patch(
  "/teams/:teamId/tasks/:taskId/complete",
  taskController.completeTask
);

export default router;
