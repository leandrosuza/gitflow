import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  primaryKey,
} from "drizzle-orm/pg-core";

// ---------- Enums ----------

export const levelEnum = pgEnum("level", ["Aprendiz", "Junior", "Pleno", "Senior"]);
export const teamRoleEnum = pgEnum("team_role", ["Lead", "Core Member", "Member"]);
export const workTypeEnum = pgEnum("work_type", ["Remote", "Hybrid", "On-site"]);
export const employmentTypeEnum = pgEnum("employment_type", [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
]);
export const seniorityEnum = pgEnum("seniority", ["Junior", "Mid", "Senior", "Staff"]);
export const projectTypeEnum = pgEnum("project_type", [
  "web",
  "mobile",
  "desktop",
  "api",
  "library",
  "other",
]);
export const visibilityEnum = pgEnum("visibility", ["public", "private"]);
export const marketplaceCategoryEnum = pgEnum("marketplace_category", [
  "course",
  "project",
  "service",
]);
export const billingUnitEnum = pgEnum("billing_unit", [
  "one-time",
  "per hour",
  "per sprint",
  "free",
]);

// ---------- Users & Auth ----------

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  githubId: text("github_id").notNull().unique(),
  username: text("username").notNull().unique(),
  name: text("name").notNull(),
  email: text("email"),
  avatar: text("avatar"),
  bio: text("bio"),
  githubAccessToken: text("github_access_token"),
  level: levelEnum("level").notNull().default("Aprendiz"),
  xp: integer("xp").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- Teams ----------

export const teams = pgTable("teams", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  mission: text("mission").notNull(),
  avatar: text("avatar"),
  coverImage: text("cover_image"),
  location: text("location"),
  website: text("website"),
  xp: integer("xp").notNull().default(0),
  topics: text("topics").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const teamMembers = pgTable(
  "team_members",
  {
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: teamRoleEnum("role").notNull().default("Member"),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.teamId, t.userId] })],
);

// ---------- Projects ----------

export const projects = pgTable("projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  language: text("language").notNull(),
  languageColor: text("language_color"),
  type: projectTypeEnum("type"),
  visibility: visibilityEnum("visibility").notNull().default("public"),
  stars: integer("stars").notNull().default(0),
  forks: integer("forks").notNull().default(0),
  issues: integer("issues").notNull().default(0),
  pullRequests: integer("pull_requests").notNull().default(0),
  branch: text("branch"),
  deploymentUrl: text("deployment_url"),
  previewUrl: text("preview_url"),
  coverImage: text("cover_image"),
  price: numeric("price", { precision: 10, scale: 2 }),
  repoUrl: text("repo_url"),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- Marketplace ----------

export const marketplaceListings = pgTable("marketplace_listings", {
  id: uuid("id").defaultRandom().primaryKey(),
  authorId: uuid("author_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  category: marketplaceCategoryEnum("category").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull().default("0"),
  billingUnit: billingUnitEnum("billing_unit").notNull().default("free"),
  highlight: text("highlight"),
  tags: text("tags").array().notNull().default([]),
  deliverables: text("deliverables").array().notNull().default([]),
  rating: numeric("rating", { precision: 3, scale: 2 }).notNull().default("0"),
  reviewsCount: integer("reviews_count").notNull().default(0),
  salesCount: integer("sales_count").notNull().default(0),
  coverImage: text("cover_image"),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- Jobs ----------

export const jobs = pgTable("jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  company: text("company").notNull(),
  companyLogo: text("company_logo"),
  location: text("location").notNull(),
  workType: workTypeEnum("work_type").notNull(),
  employmentType: employmentTypeEnum("employment_type").notNull(),
  salaryRange: text("salary_range"),
  seniority: seniorityEnum("seniority"),
  tags: text("tags").array().notNull().default([]),
  applicants: integer("applicants").notNull().default(0),
  views: integer("views").notNull().default(0),
  description: text("description").notNull(),
  responsibilities: text("responsibilities").array().notNull().default([]),
  requirements: text("requirements").array().notNull().default([]),
  benefits: text("benefits").array().notNull().default([]),
  applyUrl: text("apply_url"),
  postedAt: timestamp("posted_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- Misc ----------

export const isBookmarked = pgTable(
  "bookmarks",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    itemType: text("item_type", { enum: ["job", "project", "listing"] }).notNull(),
    itemId: uuid("item_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.itemType, t.itemId] })],
);
