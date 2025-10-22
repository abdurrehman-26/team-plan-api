import { Router } from "express";
import * as teamController from "./team.controller.js";
import { blockunAuth, checkUser } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(checkUser);
router.use(blockunAuth);

router.post("/teams", teamController.createTeam);
router.patch("/teams/:teamId", teamController.updateTeam);
router.get("/teams", teamController.listTeams);
router.get("/teams/:teamId", teamController.getTeamById);
router.get("/teams/:teamId/members", teamController.getTeamMembers);
router.delete("/teams/:teamId", teamController.deleteTeam);
router.post("/teams/invite/:teamId", teamController.createInvite);
router.post("/teams/join/:invite_code", teamController.joinTeam);
router.get(
  "/teams/invite-details/:invite_code",
  teamController.getInviteDetails
);

export default router;
