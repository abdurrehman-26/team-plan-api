import { Team } from "./team.model.js";
import { Membership } from "../membership/membership.model.js";
import { InviteCode } from "../invitecode/invitecode.model.js";
import { v4 as uuidv4 } from "uuid";
import { APIError } from "../utils/ApiError.js";
import { updatedTeamDTO } from "./team.validator.js";
import { IUser } from "../types/user/index.js";
import { TeamRole } from "../utils/decorators/TeamRole.js";
import mongoose, { Types } from "mongoose";
import { User } from "../user/user.model.js";

export class TeamService {
  user: IUser;
  constructor(user: IUser) {
    this.user = user;
  }
  async createTeam(name: string) {
    const team = await Team.create({ name, createdBy: this.user.id });
    await Membership.create({
      teamId: team._id,
      userId: this.user.id,
      role: "admin",
    });
    return team;
  }
  @TeamRole(["admin"])
  async updateTeam(teamId: string, data: updatedTeamDTO) {
    const team = await Team.findById(teamId);
    if (!team) {
      throw new APIError("Team not found", 404);
    }
    const updatedTeam = await Team.findByIdAndUpdate(
      teamId,
      {
        name: data.name,
      },
      {
        new: true,
      }
    );
    if (!updatedTeam) {
      throw new APIError("Something went wrong while updating team", 500);
    }
    return {
      id: updatedTeam.id,
      name: updatedTeam.name,
      createdBy: updatedTeam.createdBy,
    };
  }
  async listMyTeams() {
    const my_teams = await Membership.aggregate([
      {
        $match: {
          userId: this.user._id,
        },
      },
      {
        $lookup: {
          from: "teams", // collection to join with
          localField: "teamId", // field in Membership
          foreignField: "_id", // field in Team
          as: "team", // result array field
        },
      },
      { $unwind: "$team" },
      {
        $project: {
          id: "$team._id",
          name: "$team.name",
          createdBy: "$team.createdBy",
          my_role: "$role",
          _id: 0, // optional: exclude membership _id
        },
      },
    ]);
    return my_teams;
  }
  @TeamRole(["admin"])
  async createInviteCode(teamId: string) {
    let code: string;
    let inviteCode;

    do {
      // 1. Generate a new UUID
      code = uuidv4();

      // 2. Check if the code already exists in the database
      inviteCode = await InviteCode.findOne({ code });
    } while (inviteCode); // 3. Loop as long as a document with the same code is found

    // 4. Once a unique code is found, create the new document
    const newInviteCode = await InviteCode.create({
      teamId,
      code,
    });

    if (process.env.FRONTEND_URL === undefined) {
      throw new APIError(
        "FRONTEND_URL is not defined in environment variables",
        500
      );
    }

    return {
      id: newInviteCode.id,
      link: `${process.env.FRONTEND_URL}/join-team?invite_code=${newInviteCode.code}`,
      teamId: newInviteCode.teamId,
    };
  }
  async getInviteDetails(invite_code: string) {
    const code = await InviteCode.findOne({
      code: invite_code,
    });
    if (!code) {
      throw new APIError("Invalid invite code", 400);
    }
    if (code.is_used) {
      throw new APIError("Code is used already", 400);
    }
    const team = await Team.findById(code.teamId);
    if (!team) {
      throw new APIError("Team not found", 404);
    }
    const memberCount = await Membership.countDocuments({
      teamId: team._id,
    });
    const owner = await User.findById(team.createdBy);
    return {
      teamId: team._id,
      teamName: team.name,
      teamCreatedBy: owner?.name,
      memberCount,
      inviteCode: code.code,
    };
  }
  async joinTeam(invite_code: string) {
    const code = await InviteCode.findOne({
      code: invite_code,
    });
    if (!code) {
      throw new APIError("Invalid invite code", 400);
    }
    if (code.is_used) {
      throw new APIError("Code is used already", 400);
    }
    if (code) {
      await InviteCode.findByIdAndUpdate(code._id, { is_used: true });
    }
    const team = await Team.findById(code.teamId);
    if (!team) {
      throw new APIError("Team not found", 404);
    }
    const membershipExists = await Membership.findOne({
      teamId: team._id,
      userId: this.user.id,
    });
    if (membershipExists) {
      throw new APIError("You are already a member of this team", 400);
    }
    const membership = await Membership.create({
      teamId: code.teamId,
      userId: this.user.id,
    });
    return {
      teamId: membership.teamId,
      userId: membership.userId,
      role: membership.role,
    };
  }
  @TeamRole(["admin", "member"])
  async getTeamById(teamId: string) {
    const [team] = await Membership.aggregate([
      {
        $match: {
          teamId: new mongoose.Types.ObjectId(teamId),
          userId: this.user._id,
        },
      },
      {
        $lookup: {
          from: "teams", // collection to join with
          localField: "teamId", // field in Membership
          foreignField: "_id", // field in Team
          as: "team", // result array field
        },
      },
      { $unwind: "$team" },
      {
        $project: {
          id: "$team._id",
          name: "$team.name",
          createdBy: "$team.createdBy",
          my_role: "$role",
          _id: 0, // optional: exclude membership _id
        },
      },
    ]);
    if (!team) {
      throw new APIError("Team not found", 404);
    }
    return {
      id: team.id,
      name: team.name,
      my_role: team.my_role,
      createdBy: team.createdBy,
    };
  }
  @TeamRole(["admin"])
  async deleteTeam(teamId: string) {
    const team = await Team.findById(teamId);
    if (!team) {
      throw new APIError("Team not found", 404);
    }
    const teamDeleted = await Team.findByIdAndDelete(teamId);
    if (!teamDeleted) {
      throw new APIError("Something went wrong while deleting team", 500);
    }
    const memeberShipsDeleted = await Membership.deleteMany({ teamId });
    if (!memeberShipsDeleted) {
      throw new APIError("Something went wrong while deleting team", 500);
    }
    return {
      id: teamDeleted._id,
      name: teamDeleted.name,
      createdBy: teamDeleted.createdBy,
    };
  }
  @TeamRole(["admin", "member"])
  async listTeamMembers(teamId: string) {
    const team = await Team.findById(teamId);
    if (!team) {
      throw new APIError("Team not found", 404);
    }
    const teamMembers = await Membership.aggregate([
      {
        $match: {
          teamId: new Types.ObjectId(teamId),
        },
      },
      {
        $lookup: {
          from: "users", // collection where users are stored
          localField: "userId", // membership.userId
          foreignField: "_id", // users._id
          as: "user",
        },
      },
      { $unwind: "$user" }, // flatten the user array
      {
        $project: {
          id: "$user._id",
          name: "$user.name",
          email: "$user.email",
          role: "$role", // membership.role
          _id: 0,
        },
      },
    ]);
    return teamMembers;
  }
}
