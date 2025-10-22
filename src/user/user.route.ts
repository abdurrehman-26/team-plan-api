import { Router } from "express";
import * as userController from "./user.controller.js";
import { blockunAuth, checkUser } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/user/signup", userController.register);
router.post("/user/login", userController.login);
router.use(checkUser);
router.use(blockunAuth);
router.delete("/user/logout", userController.logout);
router.get("/user/get-user", userController.getUser);

export default router;
