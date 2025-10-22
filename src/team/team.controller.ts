import { Request, Response } from "express";
import * as teamValidator from "./team.validator.js";
import { APIError } from "../utils/ApiError.js";
import { TeamService } from "./team.service.js";

export const createTeam = async (req: Request, res: Response) => {
  const parsed = teamValidator.crateTeamSchema.parse(req.body);
  if (!req.user) {
    throw new APIError("User not found", 403);
  }
  const service = new TeamService(req.user);
  const team = await service.createTeam(parsed.name);
  res.status(201).json({
    id: team.id,
    name: team.name,
    createdBy: team.createdBy,
  });
};

export const updateTeam = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  const parsed = teamValidator.updateTeamSchema.parse(req.body);
  if (!req.user) {
    throw new APIError("User not found", 403);
  }
  const service = new TeamService(req.user);
  const team = await service.updateTeam(teamId, parsed);
  res.status(201).json({
    id: team.id,
    name: team.name,
    createdBy: team.createdBy,
  });
};

export const listTeams = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new APIError("User not found", 403);
  }
  const service = new TeamService(req.user);
  const teams = await service.listMyTeams();
  res.status(200).json(teams);
};

export const createInvite = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 403);
  }
  const service = new TeamService(req.user);
  const invite_code = await service.createInviteCode(teamId);
  res.status(201).json(invite_code);
};

export const getInviteDetails = async (req: Request, res: Response) => {
  const { invite_code } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 403);
  }
  const service = new TeamService(req.user);
  const invite_details = await service.getInviteDetails(invite_code);
  res.status(201).json(invite_details);
};

export const joinTeam = async (req: Request, res: Response) => {
  const { invite_code } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 403);
  }
  const service = new TeamService(req.user);
  const team = await service.joinTeam(invite_code);
  res.status(201).json(team);
};

export const getTeamById = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 403);
  }
  const service = new TeamService(req.user);
  const team = await service.getTeamById(teamId);
  res.status(200).json(team);
};

export const deleteTeam = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 403);
  }
  const service = new TeamService(req.user);
  const teamDeleted = await service.deleteTeam(teamId);
  res.status(200).json(teamDeleted);
};

export const getTeamMembers = async (req: Request, res: Response) => {
  const { teamId } = req.params;
  if (!req.user) {
    throw new APIError("User not found", 403);
  }
  const service = new TeamService(req.user);
  const teamMembers = await service.listTeamMembers(teamId);
  res.status(200).json(teamMembers);
};
