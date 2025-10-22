import { Membership } from "../../membership/membership.model.js";
import { Team } from "../../team/team.model.js";
import { IUser } from "../../types/user/index.js";
import { APIError } from "../ApiError.js";

export type MembershipRole = "admin" | "member";

export function TeamRole(roles: MembershipRole[]) {
  return function <
    This extends { user: IUser },
    Args extends [string, ...unknown[]],
    Return,
  >(target: (this: This, ...args: Args) => Return) {
    async function replacement(
      this: This,
      ...args: Args
    ): Promise<Awaited<Return>> {
      const teamId = args[0];
      const team = await Team.findById(teamId);
      if (!team) {
        throw new APIError("Team not found", 404);
      }
      const user_membership = await Membership.findOne({
        userId: this.user.id,
        teamId,
        role: roles.length === 1 ? roles[0] : { $in: roles },
      });
      if (!user_membership) {
        throw new APIError("Forbidden", 403);
      }
      return await target.apply(this, args);
    }

    return replacement;
  };
}
