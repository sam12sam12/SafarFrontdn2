import { getData, postData } from "./client";

export type AdminMember = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: "owner" | "admin";
};

export type AdminInvite = {
  id: string;
  email: string;
  invitedAt: string;
};

export type AdminsOverview = {
  admins: AdminMember[];
  invites: AdminInvite[];
  ownerEmail: string;
};

export async function getAdmins(): Promise<AdminsOverview> {
  return getData<AdminsOverview>("/admins");
}

export async function inviteAdmin(email: string): Promise<AdminsOverview> {
  return postData<AdminsOverview>("/admins", { email });
}
