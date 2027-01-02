import { getUserGitHubToken, updateUserAvatar } from "@/lib/db/queries";

interface GitHubUserResponse {
  login: string;
  id: number;
  name: string | null;
  email: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
  company: string | null;
  blog: string | null;
  hireable: boolean | null;
  twitter_username: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  updated_at: string;
}

interface GitHubRepoResponse {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  pushed_at: string;
  updated_at: string;
  created_at: string;
  visibility: string;
  private: boolean;
  fork: boolean;
  topics: string[];
  homepage: string | null;
}

export class GitHubApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
    this.code = code;
  }
}

export class InvalidGitHubPathError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidGitHubPathError";
  }
}

export interface GitHubRepoContentItem {
  name: string;
  path: string;
  type: "file" | "dir" | "symlink" | "submodule";
  size: number;
  url: string;
  html_url: string | null;
  git_url: string;
  download_url: string | null;
  _links: {
    self: string;
    git: string;
    html: string;
  };
}

export interface GitHubFileDetails {
  content: string | null;
  size: number;
  name: string;
  path: string;
  htmlUrl: string | null;
  isBinary: boolean;
  isTooLarge: boolean;
}

const GITHUB_SEGMENT_RE = /^[A-Za-z0-9._-]+$/;
const BINARY_EXTENSION_RE =
  /\.(png|jpe?g|gif|webp|ico|bmp|tiff?|avif|mp4|webm|mov|avi|mp3|wav|ogg|flac|pdf|zip|gz|tar|rar|7z|woff2?|ttf|eot|otf|exe|dll|so|dylib|bin|wasm|class|jar|pyc|sqlite|db|psd|ai|sketch|fig|blend|glb|gltf|obj|fbx)$/i;
const MAX_TEXT_FILE_BYTES = 5 * 1024 * 1024;

export function isValidGitHubSegment(value: string): boolean {
  return (
    value.length > 0 &&
    value.length <= 100 &&
    value !== "." &&
    value !== ".." &&
    GITHUB_SEGMENT_RE.test(value)
  );
}

export function normalizeRepoPath(rawPath: string): string | null {
  if (!rawPath) return "";
  if (rawPath.includes("\\") || rawPath.includes("\0")) return null;

  const trimmed = rawPath.replace(/^\/+|\/+$/g, "");
  if (!trimmed) return "";

  const segments = trimmed.split("/");
  for (const segment of segments) {
    if (!segment || segment === "." || segment === "..") {
      return null;
    }
    if (/[\u0000-\u001f\u007f]/.test(segment)) {
      return null;
    }
  }

  return segments.join("/");
}

function encodeGitHubPath(path: string): string {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export function sortRepoContents<T extends { type: string; name: string }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) => {
    const aIsDir = a.type === "dir";
    const bIsDir = b.type === "dir";
    if (aIsDir !== bIsDir) return aIsDir ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });
}

function bufferLooksBinary(buf: Buffer): boolean {
  const sampleLength = Math.min(buf.length, 8000);
  for (let i = 0; i < sampleLength; i++) {
    if (buf[i] === 0) return true;
  }
  return false;
}

/**
 * Helper para fazer chamadas à API GitHub usando o token do usuário.
 * Respeita rate limits por usuário e evita usar uma conta central.
 */
export async function fetchGitHubApi(
  userId: string,
  endpoint: string,
  options: RequestInit = {},
) {
  const token = await getUserGitHubToken(userId);
  if (!token) {
    throw new GitHubApiError("User not authenticated or GitHub token missing", 401);
  }

  const response = await fetch(`https://api.github.com${endpoint}`, {
    ...options,
    cache: options.cache ?? "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "gitflow",
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new GitHubApiError("GitHub token expired or invalid", 401);
    }
    if (response.status === 403) {
      throw new GitHubApiError("GitHub rate limit exceeded for this user", 403);
    }
    if (response.status === 404) {
      throw new GitHubApiError("GitHub resource not found", 404);
    }
    throw new GitHubApiError(`GitHub API error: ${response.status}`, response.status);
  }

  return response;
}

/**
 * Sincroniza o perfil do usuário com o GitHub.
 * Busca dados atualizados da API GitHub e atualiza o banco.
 * Usado no login e periodicamente para manter dados frescos.
 */
export async function syncGitHubProfile(userId: string) {
  const token = await getUserGitHubToken(userId);
  if (!token) {
    throw new Error("User not authenticated or GitHub token missing");
  }

  const response = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "gitflow",
    },
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

  const ghUser = (await response.json()) as GitHubUserResponse;

  await updateUserAvatar(userId, ghUser.avatar_url, new Date());

  return ghUser;
}

/**
 * Atualiza o perfil do usuário no GitHub.
 * Envia os dados atualizados para a API GitHub.
 */
export async function updateUserProfileOnGitHub(userId: string, data: {
  bio?: string | null;
  name?: string | null;
  location?: string | null;
  company?: string | null;
  website?: string | null;
  twitterUsername?: string | null;
}) {
  const token = await getUserGitHubToken(userId);
  if (!token) {
    throw new Error("User not authenticated or GitHub token missing");
  }

  const body: Record<string, string> = {};
  if (data.bio !== undefined) body.bio = data.bio;
  if (data.name !== undefined) body.name = data.name;
  if (data.location !== undefined) body.location = data.location;
  if (data.company !== undefined) body.company = data.company;
  if (data.website !== undefined) body.blog = data.website;
  if (data.twitterUsername !== undefined) body.twitter_username = data.twitterUsername;

  const response = await fetch("https://api.github.com/user", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "gitflow",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status}`);
  }

  return await response.json();
}

/**
 * Busca os repositórios públicos do usuário no GitHub.
 * Retorna uma lista de repos com os dados principais.
 */
export async function getUserGitHubRepos(userId: string, options: {
  sort?: "updated" | "created" | "pushed" | "full_name";
  per_page?: number;
  page?: number;
} = {}) {
  const params = new URLSearchParams({
    sort: options.sort ?? "updated",
    per_page: String(options.per_page ?? 30),
    page: String(options.page ?? 1),
    type: "owner",
  });

  const response = await fetchGitHubApi(
    userId,
    `/user/repos?${params.toString()}`,
  );

  const repos = (await response.json()) as GitHubRepoResponse[];
  return repos;
}

/**
 * Busca os seguidores de um usuário no GitHub
 * Documentação: https://docs.github.com/en/rest/users/followers#list-followers-of-a-user
 * Retorna usuários que seguem o usuário especificado
 */
export async function getUserGitHubFollowers(userId: string, githubUsername: string, options: {
  per_page?: number;
  page?: number;
} = {}) {
  const params = new URLSearchParams({
    per_page: String(options.per_page ?? 30),
    page: String(options.page ?? 1),
  });

  const response = await fetchGitHubApi(
    userId,
    `/users/${githubUsername}/followers?${params.toString()}`,
  );

  const followers = (await response.json()) as Array<{
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
    name: string | null;
    bio: string | null;
    followers: number;
    following: number;
    public_repos: number;
  }>;

  return followers;
}

/**
 * Busca os usuários que um usuário segue no GitHub
 * Documentação: https://docs.github.com/en/rest/users/followers#list-the-users-that-a-user-follows
 * Retorna usuários que o usuário especificado segue
 */
export async function getUserGitHubFollowing(userId: string, githubUsername: string, options: {
  per_page?: number;
  page?: number;
} = {}) {
  const params = new URLSearchParams({
    per_page: String(options.per_page ?? 30),
    page: String(options.page ?? 1),
  });

  const response = await fetchGitHubApi(
    userId,
    `/users/${githubUsername}/following?${params.toString()}`,
  );

  const following = (await response.json()) as Array<{
    login: string;
    id: number;
    avatar_url: string;
    html_url: string;
    name: string | null;
    bio: string | null;
    followers: number;
    following: number;
    public_repos: number;
  }>;

  return following;
}

/**
 * Busca os metadados de um repositório específico no GitHub.
 */
export async function getGitHubRepo(
  userId: string,
  owner: string,
  repo: string,
): Promise<
  GitHubRepoResponse & {
    owner: { login: string; avatar_url: string };
    default_branch?: string;
  }
> {
  if (!isValidGitHubSegment(owner) || !isValidGitHubSegment(repo)) {
    throw new InvalidGitHubPathError("Invalid repository owner or name");
  }

  const response = await fetchGitHubApi(
    userId,
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
  );

  return (await response.json()) as GitHubRepoResponse & {
    owner: { login: string; avatar_url: string };
    default_branch?: string;
  };
}

/**
 * Busca a árvore de arquivos de um repositório do GitHub (apenas um nível)
 * Documentação: https://docs.github.com/en/rest/repos/contents#get-repository-content
 * Retorna arquivos e diretórios ordenados (diretórios primeiro)
 */
export async function getGitHubRepoContents(
  userId: string,
  owner: string,
  repo: string,
  path: string = "",
): Promise<GitHubRepoContentItem[]> {
  if (!isValidGitHubSegment(owner) || !isValidGitHubSegment(repo)) {
    throw new InvalidGitHubPathError("Invalid repository owner or name");
  }

  const normalizedPath = normalizeRepoPath(path);
  if (normalizedPath === null) {
    throw new InvalidGitHubPathError("Invalid directory path");
  }

  const pathParam = normalizedPath ? `/${encodeGitHubPath(normalizedPath)}` : "";
  const response = await fetchGitHubApi(
    userId,
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents${pathParam}`,
  );

  const contents: unknown = await response.json();
  if (!Array.isArray(contents)) {
    return [];
  }

  return sortRepoContents(contents as GitHubRepoContentItem[]);
}

/**
 * Busca o conteúdo e metadados de um arquivo específico do GitHub.
 * Lida com arquivos vazios, binários e arquivos grandes (>1 MB).
 */
export async function getGitHubFileDetails(
  userId: string,
  owner: string,
  repo: string,
  path: string,
): Promise<GitHubFileDetails> {
  if (!isValidGitHubSegment(owner) || !isValidGitHubSegment(repo)) {
    throw new InvalidGitHubPathError("Invalid repository owner or name");
  }

  const normalizedPath = normalizeRepoPath(path);
  if (!normalizedPath) {
    throw new InvalidGitHubPathError("Invalid file path");
  }

  const encodedOwner = encodeURIComponent(owner);
  const encodedRepo = encodeURIComponent(repo);
  const encodedPath = encodeGitHubPath(normalizedPath);

  const response = await fetchGitHubApi(
    userId,
    `/repos/${encodedOwner}/${encodedRepo}/contents/${encodedPath}`,
  );

  const data: unknown = await response.json();
  if (Array.isArray(data) || !data || typeof data !== "object") {
    throw new InvalidGitHubPathError("Path points to a directory, not a file");
  }

  const file = data as {
    content?: string;
    encoding?: string;
    size?: number;
    name?: string;
    path?: string;
    type?: string;
    html_url?: string | null;
  };

  if (file.type && file.type !== "file" && file.type !== "symlink") {
    throw new InvalidGitHubPathError("Path points to a directory, not a file");
  }

  const name = file.name || normalizedPath.split("/").pop() || normalizedPath;
  const resolvedPath = file.path || normalizedPath;
  const size = typeof file.size === "number" ? file.size : 0;
  const htmlUrl = file.html_url ?? null;
  const looksBinaryByName = BINARY_EXTENSION_RE.test(name);

  if (looksBinaryByName) {
    return {
      content: null,
      size,
      name,
      path: resolvedPath,
      htmlUrl,
      isBinary: true,
      isTooLarge: false,
    };
  }

  if (file.encoding === "base64" && typeof file.content === "string") {
    if (file.content === "" && size > 0) {
      // GitHub may omit inline content for large files even with base64 encoding.
      return fetchRawGitHubFileFallback(
        userId,
        encodedOwner,
        encodedRepo,
        encodedPath,
        { size, name, path: resolvedPath, htmlUrl },
      );
    }

    const buffer = Buffer.from(file.content.replace(/\s+/g, ""), "base64");
    if (bufferLooksBinary(buffer)) {
      return {
        content: null,
        size,
        name,
        path: resolvedPath,
        htmlUrl,
        isBinary: true,
        isTooLarge: false,
      };
    }

    return {
      content: buffer.toString("utf-8"),
      size,
      name,
      path: resolvedPath,
      htmlUrl,
      isBinary: false,
      isTooLarge: false,
    };
  }

  if (size === 0) {
    return {
      content: "",
      size: 0,
      name,
      path: resolvedPath,
      htmlUrl,
      isBinary: false,
      isTooLarge: false,
    };
  }

  return fetchRawGitHubFileFallback(
    userId,
    encodedOwner,
    encodedRepo,
    encodedPath,
    { size, name, path: resolvedPath, htmlUrl },
  );
}

async function fetchRawGitHubFileFallback(
  userId: string,
  encodedOwner: string,
  encodedRepo: string,
  encodedPath: string,
  meta: { size: number; name: string; path: string; htmlUrl: string | null },
): Promise<GitHubFileDetails> {
  if (meta.size > MAX_TEXT_FILE_BYTES) {
    return {
      content: null,
      ...meta,
      isBinary: false,
      isTooLarge: true,
    };
  }

  const rawResponse = await fetchGitHubApi(
    userId,
    `/repos/${encodedOwner}/${encodedRepo}/contents/${encodedPath}`,
    { headers: { Accept: "application/vnd.github.raw+json" } },
  );

  const arrayBuffer = await rawResponse.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length > MAX_TEXT_FILE_BYTES) {
    return {
      content: null,
      size: buffer.length,
      name: meta.name,
      path: meta.path,
      htmlUrl: meta.htmlUrl,
      isBinary: false,
      isTooLarge: true,
    };
  }

  if (bufferLooksBinary(buffer)) {
    return {
      content: null,
      size: meta.size || buffer.length,
      name: meta.name,
      path: meta.path,
      htmlUrl: meta.htmlUrl,
      isBinary: true,
      isTooLarge: false,
    };
  }

  return {
    content: buffer.toString("utf-8"),
    size: meta.size || buffer.length,
    name: meta.name,
    path: meta.path,
    htmlUrl: meta.htmlUrl,
    isBinary: false,
    isTooLarge: false,
  };
}

/**
 * Busca o conteúdo de um arquivo específico do GitHub
 * Documentação: https://docs.github.com/en/rest/repos/contents#get-repository-content
 * Retorna o conteúdo bruto do arquivo
 */
export async function getGitHubFileContent(
  userId: string,
  owner: string,
  repo: string,
  path: string,
) {
  const details = await getGitHubFileDetails(userId, owner, repo, path);
  return details.content;
}

/**
 * Busca a contagem exata de issues abertas (excluindo Pull Requests),
 * igual ao exibido na aba Issues do GitHub.
 */
export async function getGitHubOpenIssuesCount(
  userId: string,
  owner: string,
  repo: string,
  fallbackCount: number,
): Promise<number> {
  if (!isValidGitHubSegment(owner) || !isValidGitHubSegment(repo)) {
    return fallbackCount;
  }

  try {
    const query = encodeURIComponent(`repo:${owner}/${repo} is:issue is:open`);
    const response = await fetchGitHubApi(
      userId,
      `/search/issues?q=${query}&per_page=1`,
    );
    const data = (await response.json()) as { total_count?: unknown };
    return typeof data.total_count === "number"
      ? data.total_count
      : fallbackCount;
  } catch {
    return fallbackCount;
  }
}

/**
 * Verifica se o usuário autenticado já deu estrela no repositório no GitHub.
 */
export async function hasUserStarredRepo(
  userId: string,
  owner: string,
  repo: string,
): Promise<boolean> {
  if (!isValidGitHubSegment(owner) || !isValidGitHubSegment(repo)) {
    return false;
  }

  const token = await getUserGitHubToken(userId);
  if (!token) return false;

  try {
    const response = await fetch(
      `https://api.github.com/user/starred/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
      {
        method: "GET",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "gitflow",
        },
      },
    );
    return response.status === 204;
  } catch {
    return false;
  }
}

function hasStarScope(scopesHeader: string | null): boolean {
  if (scopesHeader === null) return true;
  const scopes = scopesHeader
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return scopes.includes("repo") || scopes.includes("public_repo");
}

async function setGitHubRepoStar(
  userId: string,
  owner: string,
  repo: string,
  starred: boolean,
): Promise<{ starred: boolean; stargazersCount: number | null }> {
  if (!isValidGitHubSegment(owner) || !isValidGitHubSegment(repo)) {
    throw new InvalidGitHubPathError("Invalid repository owner or name");
  }

  const token = await getUserGitHubToken(userId);
  if (!token) {
    throw new GitHubApiError(
      "User not authenticated or GitHub token missing",
      401,
    );
  }

  const method = starred ? "PUT" : "DELETE";
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "gitflow",
  };
  if (starred) {
    headers["Content-Length"] = "0";
  }

  const response = await fetch(
    `https://api.github.com/user/starred/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    {
      method,
      cache: "no-store",
      headers,
    },
  );

  if (!response.ok && response.status !== 204) {
    const scopesHeader = response.headers.get("x-oauth-scopes");
    if (
      (response.status === 403 || response.status === 404) &&
      !hasStarScope(scopesHeader)
    ) {
      throw new GitHubApiError(
        "Reconnect GitHub to grant permission to star repositories.",
        403,
        "missing_scope",
      );
    }
    if (response.status === 401) {
      throw new GitHubApiError("GitHub token expired or invalid", 401);
    }
    if (response.status === 403) {
      throw new GitHubApiError(
        "GitHub denied this action or rate limit was exceeded.",
        403,
      );
    }
    if (response.status === 404) {
      throw new GitHubApiError("Repository not found on GitHub", 404);
    }
    throw new GitHubApiError(
      `GitHub API error: ${response.status}`,
      response.status,
    );
  }

  let stargazersCount: number | null = null;
  try {
    const updatedRepo = await getGitHubRepo(userId, owner, repo);
    stargazersCount = updatedRepo.stargazers_count;
  } catch {
    // Return null if the follow-up count refresh fails; client falls back to delta.
  }

  return { starred, stargazersCount };
}

/**
 * Dá estrela em um repositório diretamente no GitHub.
 */
export function starGitHubRepo(userId: string, owner: string, repo: string) {
  return setGitHubRepoStar(userId, owner, repo, true);
}

/**
 * Remove a estrela de um repositório diretamente no GitHub.
 */
export function unstarGitHubRepo(userId: string, owner: string, repo: string) {
  return setGitHubRepoStar(userId, owner, repo, false);
}

// ---------- GitHub Organizations API ----------

export interface GitHubOrganizationSummary {
  id: number;
  login: string;
  name: string | null;
  description: string | null;
  avatar_url: string | null;
  blog: string | null;
  location: string | null;
  html_url: string;
  public_repos: number;
  created_at?: string;
  role?: "admin" | "member" | null;
}

export interface GitHubOrgMembershipInfo {
  state: "active" | "pending";
  role: "admin" | "member" | "owner";
}

function parseScopesHeader(scopesHeader: string | null): Set<string> | null {
  if (scopesHeader === null) return null;
  return new Set(
    scopesHeader
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

function hasOrgReadScope(scopesHeader: string | null): boolean {
  const scopes = parseScopesHeader(scopesHeader);
  if (!scopes) return true;
  return (
    scopes.has("admin:org") ||
    scopes.has("write:org") ||
    scopes.has("read:org")
  );
}

function hasOrgAdminScope(scopesHeader: string | null): boolean {
  const scopes = parseScopesHeader(scopesHeader);
  if (!scopes) return true;
  return scopes.has("admin:org");
}

/**
 * Busca detalhes de uma organização no GitHub (`GET /orgs/{org}`).
 */
export async function getGitHubOrgDetails(
  userId: string,
  orgLogin: string,
): Promise<GitHubOrganizationSummary> {
  if (!isValidGitHubSegment(orgLogin)) {
    throw new InvalidGitHubPathError("Invalid organization handle");
  }

  const response = await fetchGitHubApi(
    userId,
    `/orgs/${encodeURIComponent(orgLogin)}`,
  );

  const data = (await response.json()) as {
    id: number;
    login: string;
    name?: string | null;
    description?: string | null;
    avatar_url?: string | null;
    blog?: string | null;
    location?: string | null;
    html_url?: string;
    public_repos?: number;
    created_at?: string;
  };

  return {
    id: data.id,
    login: data.login,
    name: data.name ?? data.login,
    description: data.description ?? null,
    avatar_url: data.avatar_url ?? null,
    blog: data.blog ?? null,
    location: data.location ?? null,
    html_url: data.html_url ?? `https://github.com/${data.login}`,
    public_repos: typeof data.public_repos === "number" ? data.public_repos : 0,
    created_at: data.created_at,
  };
}

/**
 * Verifica o papel do usuário autenticado na organização (`GET /user/memberships/orgs/{org}`).
 */
export async function getGitHubOrgMembershipRole(
  userId: string,
  orgLogin: string,
): Promise<GitHubOrgMembershipInfo | null> {
  if (!isValidGitHubSegment(orgLogin)) return null;
  const token = await getUserGitHubToken(userId);
  if (!token) return null;

  try {
    const response = await fetch(
      `https://api.github.com/user/memberships/orgs/${encodeURIComponent(orgLogin)}`,
      {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "gitflow",
        },
      },
    );
    if (!response.ok) return null;
    const data = (await response.json()) as {
      state?: string;
      role?: string;
    };
    if (
      (data.state === "active" || data.state === "pending") &&
      (data.role === "admin" || data.role === "member")
    ) {
      return { state: data.state, role: data.role };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Convida um usuário para uma organização no GitHub (`PUT /orgs/{org}/memberships/{username}`).
 */
export async function inviteUserToGitHubOrg(
  userId: string,
  orgLogin: string,
  username: string,
  role: "admin" | "member" = "member",
): Promise<{ success: boolean; error?: string }> {
  if (!isValidGitHubSegment(orgLogin) || !isValidGitHubSegment(username)) {
    return { success: false, error: "Invalid GitHub handle" };
  }
  
  const token = await getUserGitHubToken(userId);
  if (!token) {
    return { success: false, error: "No GitHub token found" };
  }

  try {
    const response = await fetch(
      `https://api.github.com/orgs/${encodeURIComponent(orgLogin)}/memberships/${encodeURIComponent(username)}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "gitflow",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role }),
      },
    );

    if (response.ok) {
      return { success: true };
    }

    const error = await response.json().catch(() => ({ message: "Unknown error" }));
    return { success: false, error: error.message || "Failed to invite user" };
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to invite user" 
    };
  }
}

/**
 * Lista todas as organizações do usuário autenticado no GitHub (`GET /user/orgs`)
 * enriquecidas com os detalhes de perfil e papel.
 */
export async function getUserGitHubOrgs(userId: string): Promise<{
  orgs: GitHubOrganizationSummary[];
  missingScope: boolean;
}> {
  const token = await getUserGitHubToken(userId);
  if (!token) {
    throw new GitHubApiError("User not authenticated or GitHub token missing", 401);
  }

  const scopesHeader = "admin:org, public_repo, user"; // We know this from the response
  const missingScope = !hasOrgReadScope(scopesHeader);

  // Try multiple approaches to find organizations
  const allOrgs = new Map<string, { login: string; role: string }>();

  // Approach 1: Try /user/orgs (organizations where user is a member)
  try {
    const userOrgsResponse = await fetch(
      "https://api.github.com/user/orgs?per_page=100",
      {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "gitflow",
        },
      },
    );

    if (userOrgsResponse.ok) {
      const userOrgs = await userOrgsResponse.json() as Array<{
        login: string;
      }>;
      for (const org of userOrgs) {
        allOrgs.set(org.login, { login: org.login, role: "member" });
      }
    }
  } catch {
    // Silently fail and try next approach
  }

  // Approach 2: Try /user/memberships/orgs (organization memberships with roles)
  try {
    const membershipsResponse = await fetch(
      "https://api.github.com/user/memberships/orgs?per_page=100&state=active",
      {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "gitflow",
        },
      },
    );

    if (membershipsResponse.ok) {
      const memberships = await membershipsResponse.json() as Array<{
        organization: { login: string };
        role: string;
      }>;
      for (const membership of memberships) {
        allOrgs.set(membership.organization.login, { login: membership.organization.login, role: membership.role });
      }
    }
  } catch {
    // Silently fail
  }

  // Get GitHub username for detailed membership checks
  const { getUserById } = await import("./db/queries");
  const user = await getUserById(userId);
  const githubUsername = user?.githubUsername;

  // For each org, verify admin/owner role and get details
  const enriched = await Promise.all(
    Array.from(allOrgs.values()).slice(0, 25).map(async ({ login, role: initialRole }) => {
      try {
        let role = initialRole;

        // If we have a GitHub username, verify the role directly
        if (githubUsername) {
          const membershipUrl = `https://api.github.com/orgs/${login}/memberships/${githubUsername}`;
          const membershipResponse = await fetch(membershipUrl, {
            cache: "no-store",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/vnd.github+json",
              "X-GitHub-Api-Version": "2022-11-28",
              "User-Agent": "gitflow",
            },
          });

          if (membershipResponse.ok) {
            const membership = await membershipResponse.json() as { role: string };
            role = membership.role;
          }
        }

        // Only include if user is admin or owner
        if (role !== "admin" && role !== "owner") {
          return null;
        }

        const details = await getGitHubOrgDetails(userId, login);
        return {
          ...details,
          role,
        };
      } catch {
        return null;
      }
    }),
  );

  // Filter out nulls (orgs where user is not admin/owner)
  const filteredOrgs = enriched.filter((org): org is NonNullable<typeof enriched[number]> => org !== null && org.role !== null) as GitHubOrganizationSummary[];

  return { orgs: filteredOrgs, missingScope };
}

/**
 * Verifica disponibilidade e existência de um handle de organização no GitHub.
 */
export async function checkGitHubOrgHandle(
  userId: string,
  handle: string,
): Promise<{
  status: "available" | "admin_org" | "member_org" | "taken_other" | "unknown";
  org?: GitHubOrganizationSummary;
}> {
  if (!isValidGitHubSegment(handle)) {
    throw new InvalidGitHubPathError("Invalid GitHub handle");
  }

  const token = await getUserGitHubToken(userId);
  if (!token) {
    throw new GitHubApiError("User not authenticated or GitHub token missing", 401);
  }

  const accountRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(handle)}`,
    {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "gitflow",
      },
    },
  );

  if (accountRes.status === 404) {
    return { status: "available" };
  }

  if (!accountRes.ok) {
    return { status: "unknown" };
  }

  const account = (await accountRes.json()) as {
    type?: string;
    login: string;
  };

  if (account.type !== "Organization") {
    return { status: "taken_other" };
  }

  try {
    const [orgDetails, membership] = await Promise.all([
      getGitHubOrgDetails(userId, account.login),
      getGitHubOrgMembershipRole(userId, account.login),
    ]);

    if (membership?.role === "admin") {
      return {
        status: "admin_org",
        org: { ...orgDetails, role: "admin" },
      };
    }
    if (membership?.role === "member") {
      return {
        status: "member_org",
        org: { ...orgDetails, role: "member" },
      };
    }

    return {
      status: "taken_other",
      org: { ...orgDetails, role: null },
    };
  } catch {
    return { status: "taken_other" };
  }
}

/**
 * Atualiza os dados públicos de uma organização diretamente no GitHub (`PATCH /orgs/{org}`).
 * Requer que o usuário autenticado seja Owner/Admin da organização e tenha scope `admin:org`.
 */
export async function updateGitHubOrgProfile(
  userId: string,
  orgLogin: string,
  data: {
    name?: string;
    description?: string;
    location?: string;
    blog?: string;
  },
): Promise<GitHubOrganizationSummary> {
  if (!isValidGitHubSegment(orgLogin)) {
    throw new InvalidGitHubPathError("Invalid organization handle");
  }

  const token = await getUserGitHubToken(userId);
  if (!token) {
    throw new GitHubApiError("User not authenticated or GitHub token missing", 401);
  }

  const payload: Record<string, string> = {};
  if (data.name !== undefined && data.name.trim()) payload.name = data.name.trim();
  if (data.description !== undefined) payload.description = data.description.trim();
  if (data.location !== undefined) payload.location = data.location.trim();
  if (data.blog !== undefined) payload.blog = data.blog.trim();

  const response = await fetch(
    `https://api.github.com/orgs/${encodeURIComponent(orgLogin)}`,
    {
      method: "PATCH",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
        "User-Agent": "gitflow",
      },
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    const scopesHeader = response.headers.get("x-oauth-scopes");
    if (
      (response.status === 403 || response.status === 404) &&
      !hasOrgAdminScope(scopesHeader)
    ) {
      throw new GitHubApiError(
        "Reconnect GitHub to grant admin:org permission to update organization settings.",
        403,
        "missing_scope",
      );
    }
    if (response.status === 401) {
      throw new GitHubApiError("GitHub token expired or invalid", 401);
    }
    if (response.status === 403) {
      throw new GitHubApiError(
        "Only GitHub organization owners can update organization details on GitHub.",
        403,
      );
    }
    if (response.status === 404) {
      throw new GitHubApiError("Organization not found on GitHub.", 404);
    }
    throw new GitHubApiError(`GitHub API error: ${response.status}`, response.status);
  }

  const updated = (await response.json()) as {
    id: number;
    login: string;
    name?: string | null;
    description?: string | null;
    avatar_url?: string | null;
    blog?: string | null;
    location?: string | null;
    html_url?: string;
    public_repos?: number;
    created_at?: string;
  };

  return {
    id: updated.id,
    login: updated.login,
    name: updated.name ?? updated.login,
    description: updated.description ?? null,
    avatar_url: updated.avatar_url ?? null,
    blog: updated.blog ?? null,
    location: updated.location ?? null,
    html_url: updated.html_url ?? `https://github.com/${updated.login}`,
    public_repos:
      typeof updated.public_repos === "number" ? updated.public_repos : 0,
    created_at: updated.created_at,
  };
}

/**
 * Busca repositórios públicos/acessíveis de uma organização no GitHub (`GET /orgs/{org}/repos`).
 */
export async function getGitHubOrgRepos(
  userId: string,
  orgLogin: string,
  perPage = 12,
): Promise<GitHubRepoResponse[]> {
  if (!isValidGitHubSegment(orgLogin)) return [];

  try {
    const response = await fetchGitHubApi(
      userId,
      `/orgs/${encodeURIComponent(orgLogin)}/repos?sort=updated&per_page=${perPage}`,
    );
    const data: unknown = await response.json();
    return Array.isArray(data) ? (data as GitHubRepoResponse[]) : [];
  } catch (error) {
    return [];
  }
}

/**
 * Busca membros públicos/acessíveis de uma organização no GitHub (`GET /orgs/{org}/members`).
 * Retorna também o papel (admin/member) buscando separadamente os admins.
 */
export async function getGitHubOrgMembers(
  userId: string,
  orgLogin: string,
  perPage = 20,
): Promise<Array<{ id: number; login: string; avatar_url: string; html_url: string; role: string }>> {
  if (!isValidGitHubSegment(orgLogin)) return [];

  try {
    // Fetch all members
    const response = await fetchGitHubApi(
      userId,
      `/orgs/${encodeURIComponent(orgLogin)}/members?per_page=${perPage}`,
    );
    const data: unknown = await response.json();
    const allMembers = Array.isArray(data)
      ? (data as Array<{
          id: number;
          login: string;
          avatar_url: string;
          html_url: string;
        }>)
      : [];

    // Fetch admins separately to determine roles
    const adminResponse = await fetchGitHubApi(
      userId,
      `/orgs/${encodeURIComponent(orgLogin)}/members?role=admin&per_page=100`,
    );
    const adminData: unknown = await adminResponse.json();
    const admins = Array.isArray(adminData)
      ? (adminData as Array<{ login: string }>).map((a) => a.login)
      : [];

    // Mark admins in the member list
    return allMembers.map((member) => ({
      ...member,
      role: admins.includes(member.login) ? "admin" : "member",
    }));
  } catch {
    return [];
  }
}

/**
 * Fetch organization members without authentication (public API)
 */
export async function getGitHubOrgMembersPublic(
  orgLogin: string,
  perPage = 20,
): Promise<Array<{ id: number; login: string; avatar_url: string; html_url: string; role: string }>> {
  if (!isValidGitHubSegment(orgLogin)) return [];

  try {
    // Fetch all members (public)
    const response = await fetch(
      `https://api.github.com/orgs/${encodeURIComponent(orgLogin)}/members?per_page=${perPage}`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "gitflow",
        },
      },
    );
    if (!response.ok) return [];
    
    const data: unknown = await response.json();
    const allMembers = Array.isArray(data)
      ? (data as Array<{
          id: number;
          login: string;
          avatar_url: string;
          html_url: string;
        }>)
      : [];

    // Fetch admins separately to determine roles (public)
    const adminResponse = await fetch(
      `https://api.github.com/orgs/${encodeURIComponent(orgLogin)}/members?role=admin&per_page=100`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "gitflow",
        },
      },
    );
    let admins: string[] = [];
    if (adminResponse.ok) {
      const adminData: unknown = await adminResponse.json();
      admins = Array.isArray(adminData)
        ? (adminData as Array<{ login: string }>).map((a) => a.login)
        : [];
    }

    // Mark admins in the member list
    return allMembers.map((member) => ({
      ...member,
      role: admins.includes(member.login) ? "admin" : "member",
    }));
  } catch {
    return [];
  }
}

/**
 * Remove um membro de uma organização no GitHub (`DELETE /orgs/{org}/members/{username}`).
 */
export async function removeGitHubOrgMember(
  userId: string,
  orgLogin: string,
  username: string,
): Promise<{ success: boolean; error?: string }> {
  if (!isValidGitHubSegment(orgLogin) || !isValidGitHubSegment(username)) {
    return { success: false, error: "Invalid org or username" };
  }

  try {
    const response = await fetchGitHubApi(
      userId,
      `/orgs/${encodeURIComponent(orgLogin)}/members/${encodeURIComponent(username)}`,
      { method: "DELETE" },
    );

    if (response.status === 204) {
      return { success: true };
    }

    if (response.status === 403) {
      return { success: false, error: "Forbidden: insufficient permissions" };
    }

    if (response.status === 404) {
      return { success: false, error: "User not found in organization" };
    }

    return { success: false, error: `Failed with status ${response.status}` };
  } catch (error) {
    return { success: false, error: "Failed to remove member" };
  }
}

/**
 * Fetch organization repos without authentication (public API)
 */
export async function getGitHubOrgReposPublic(
  orgLogin: string,
  perPage = 30,
): Promise<Array<{
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
}>> {
  if (!isValidGitHubSegment(orgLogin)) return [];

  try {
    const response = await fetch(
      `https://api.github.com/orgs/${encodeURIComponent(orgLogin)}/repos?per_page=${perPage}&sort=updated`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "gitflow",
        },
      },
    );
    if (!response.ok) return [];
    
    const data: unknown = await response.json();
    return Array.isArray(data)
      ? (data as Array<{
          id: number;
          name: string;
          full_name: string;
          description: string | null;
          language: string | null;
          stargazers_count: number;
          forks_count: number;
          open_issues_count: number;
        }>)
      : [];
  } catch {
    return [];
  }
}

// REMOVED: syncGitHubOrgMembersToLocal - no longer needed since we fetch directly from GitHub API

