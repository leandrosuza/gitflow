import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  date,
  timestamp,
  primaryKey,
  index,
  unique,
} from "drizzle-orm/pg-core";

// ============================================================
// GITFLOW DATABASE SCHEMA
// ============================================================
// This schema supports a developer portfolio platform integrated with GitHub
// where organizations and membership are managed via GitHub API as the source of truth
// ============================================================

// ---------- Enums ----------

export const levelEnum = pgEnum("level", ["Aprendiz", "Junior", "Pleno", "Senior"]);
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

// ============================================================
// USERS & AUTHENTICATION
// ============================================================
// users: Core user profiles synced from GitHub OAuth
// - GitHub is the source of truth for user identity
// - avatar, location synced from GitHub API
// - bio is fetched from GitHub API (not stored locally)
// - Custom fields: headline, skills, xp, level for GitFlow platform
// - GitHub tokens stored for API access to repos/orgs
// ============================================================

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  githubId: text("github_id").notNull().unique(),
  username: text("username").notNull().unique(), // GitHub limit: 39 chars
  name: text("name").notNull(), // GitHub limit: 39 chars
  email: text("email"),
  avatar: text("avatar"),
  headline: text("headline"), // GitFlow custom field
  location: text("location"), // GitHub limit: 100 chars
  coverImage: text("cover_image"),
  company: text("company"), // GitHub limit: 100 chars
  website: text("website"), // GitHub limit: 200 chars
  twitterUsername: text("twitter_username"), // GitHub limit: 100 chars
  skills: text("skills").array().notNull().default([]),
  language: text("language").notNull().default("English"),
  publicSlug: text("public_slug").unique(),
  openToWork: boolean("open_to_work").notNull().default(false),
  workMode: text("work_mode"),
  workLocation: text("work_location"),
  githubAccessToken: text("github_access_token"),
  githubUsername: text("github_username"), // username do GitHub (pode mudar)
  githubUrl: text("github_url"), // URL do perfil GitHub
  githubUpdatedAt: timestamp("github_updated_at", { withTimezone: true }),
  level: levelEnum("level").notNull().default("Aprendiz"),
  xp: integer("xp").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("users_username_idx").on(t.username),
  index("users_level_idx").on(t.level),
]);

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ============================================================
// PROJECTS
// ============================================================
// projects: User projects synced from GitHub repositories
// - Can be imported from GitHub repos or created manually
// - GitHub API provides stars, forks, issues data
// - Custom fields: deployment URLs, preview URLs, pricing
// - Visibility: public/private for GitFlow platform
// ============================================================

export const projects = pgTable("projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  githubRepoId: integer("github_repo_id").unique(), // ID do repo no GitHub (evita duplicados)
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
}, (t) => [
  index("projects_owner_idx").on(t.ownerId),
  index("projects_github_repo_idx").on(t.githubRepoId),
]);

// ============================================================
// ORGANIZATIONS
// ============================================================
// organizations: Organization profiles managed in GitFlow
// - Created and managed locally in GitFlow
// - No GitHub dependency
// - Members managed via organization_members table
// ============================================================

export const organizations = pgTable("organizations", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  avatar: text("avatar"),
  coverImage: text("cover_image"),
  location: text("location"),
  website: text("website"),
  xp: integer("xp").notNull().default(0),
  topics: text("topics").array().notNull().default([]),
  creatorUserId: uuid("creator_user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// organization_members: Local membership management
// - Admin can add/remove members
// - Roles: admin, member
const orgMemberRoleEnum = pgEnum("org_member_role", ["admin", "member"]);

export const organizationMembers = pgTable(
  "organization_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: orgMemberRoleEnum("role").notNull().default("member"),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("organization_members_org_idx").on(t.organizationId),
    index("organization_members_user_idx").on(t.userId),
    unique("organization_members_org_user_unique").on(t.organizationId, t.userId),
  ]
);

// organization_applications: Join request workflow
// - Users apply to join organizations
// - Admins approve/reject applications locally
// - Approved applications add user as member in local DB
// - Status: pending, approved, rejected
const applicationStatusEnum = pgEnum("application_status", ["pending", "approved", "rejected"]);

export const organizationApplications = pgTable(
  "organization_applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: applicationStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
  },
  (t) => [
    index("organization_applications_org_idx").on(t.organizationId),
    index("organization_applications_user_idx").on(t.userId),
    index("organization_applications_status_idx").on(t.status),
  ],
);

// ============================================================
// MARKETPLACE
// ============================================================
// marketplace_listings: Products/services offered by developers
// - Categories: courses, projects, services
// - Pricing: one-time, per hour, per sprint, free
// - Reviews and sales tracking
// - Author can list items for other developers to purchase
// ============================================================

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

// ============================================================
// JOBS
// ============================================================
// jobs: Job listings for developers
// - External job board (not tied to GitHub)
// - Various employment types: Full-time, Part-time, Contract, Internship
// - Work modes: Remote, Hybrid, On-site
// - Seniority levels: Junior, Mid, Senior, Staff
// - Applicant and view tracking
// ============================================================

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

// ============================================================
// BOOKMARKS
// ============================================================
// bookmarks: User-saved items (jobs, projects, marketplace listings)
// - Users can bookmark items of interest
// - Polymorphic: can reference jobs, projects, or marketplace listings
// - Primary key: userId + itemType + itemId (one bookmark per item type)
// ============================================================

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

// ============================================================
// POSTS (Social Feed)
// ============================================================
// posts: Social media-style posts from developers
// - Linked to author and optionally to a project
// - Support for media carousels (multiple images)
// - Engagement tracking: likes, comments, shares, impressions
// - Similar to LinkedIn/Dev.to style posts
// ============================================================

export const posts = pgTable("posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  authorId: uuid("author_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  content: text("content").notNull(),
  mediaImage: text("media_image"),
  mediaCurrent: integer("media_current").notNull().default(0),
  mediaTotal: integer("media_total").notNull().default(0),
  likes: integer("likes").notNull().default(0),
  comments: integer("comments").notNull().default(0),
  shares: integer("shares").notNull().default(0),
  impressions: text("impressions"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("posts_author_idx").on(t.authorId),
  index("posts_project_idx").on(t.projectId),
  index("posts_created_idx").on(t.createdAt),
]);

// ============================================================
// USER EXPERIENCE (Resume/CV)
// ============================================================
// userExperience: Work experience entries for user profiles
// - Similar to LinkedIn experience section
// - Company, role, period, description
// - Manually added by users (not synced from GitHub)
// - Used to build developer portfolio/CV
// ============================================================

export const userExperience = pgTable("user_experience", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  company: text("company").notNull(),
  role: text("role").notNull(),
  startDate: date("start_date", { mode: "string" }).notNull(),
  endDate: date("end_date", { mode: "string" }),
  isCurrent: boolean("is_current").notNull().default(false),
  description: text("description").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("user_experience_user_idx").on(t.userId)]);

// ============================================================
// USER ACTIVITY (GitHub Events)
// ============================================================
// userActivity: Activity feed synced from GitHub
// - Tracks commits, PRs, stars, forks from GitHub
// - Synced periodically from GitHub API
// - Used to show developer activity on profile
// - Type: commit, pr, star, fork
// ============================================================

export const activityTypeEnum = pgEnum("activity_type", ["commit", "pr", "star", "fork"]);

export const userActivity = pgTable("user_activity", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  type: activityTypeEnum("type").notNull(),
  message: text("message").notNull(),
  repo: text("repo").notNull(),
  time: timestamp("time", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("user_activity_user_idx").on(t.userId),
  index("user_activity_time_idx").on(t.time),
]);
