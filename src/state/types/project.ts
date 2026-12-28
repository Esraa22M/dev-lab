export type Role = "view" | "edit";
export type Project = {
  id: string;
  name: string;
  react: string;
  node: string;
  vite: string;
  createdAt: number;
  status?: "active" | "completed";
  updatedAt: number;
  files: Record<string, string>;
  folders?: string[];
  ownerId?: string;
  memberEmails?: string[];
  roles?: Record<string, Role>;
};

export type ProjectsState = {
  byId: Record<string, Project>;
  activeId: string | null;
};
