import { getUserGitHubToken, updateUserGitHubProfile } from "@/lib/db/queries";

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

  await updateUserGitHubProfile(userId, {
    githubUsername: ghUser.login,
    githubUrl: ghUser.html_url,
    company: ghUser.company,
    website: ghUser.blog,
    twitterUsername: ghUser.twitter_username,
    openToWork: ghUser.hireable ?? false,
    githubPublicRepos: ghUser.public_repos,
    githubFollowers: ghUser.followers,
    githubFollowing: ghUser.following,
    githubUpdatedAt: new Date(ghUser.updated_at),
  });

  return ghUser;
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
 * Atualiza o perfil no GitHub via API
 * Documentação: https://docs.github.com/en/rest/users/users#update-the-authenticated-user
 * Scopes necessários: user:profile ou user (mais amplo)
 */
export async function updateUserGitHubProfileOnGitHub(userId: string, data: {
  name?: string;
  bio?: string;
  location?: string;
  company?: string;
  blog?: string;
  hireable?: boolean;
}) {
  const token = await getUserGitHubToken(userId);
  if (!token) {
    throw new Error("No GitHub token found for user");
  }

  const response = await fetch("https://api.github.com/user", {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`GitHub API error: ${response.status} - ${errorText}`);
  }

  return response.json();
}

/**
 * Segue um usuário no GitHub
 * Documentação: https://docs.github.com/en/rest/users/followers#follow-a-user
 * Scopes necessários: user:follow ou user (mais amplo)
 */
export async function followUserOnGitHub(userId: string, githubUsername: string) {
  const token = await getUserGitHubToken(userId);
  if (!token) {
    throw new Error("No GitHub token found for user");
  }

  const response = await fetch(`https://api.github.com/user/following/${githubUsername}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });

  if (!response.ok && response.status !== 204) {
    const errorText = await response.text();
    throw new Error(`GitHub API error: ${response.status} - ${errorText}`);
  }

  return response.status === 204;
}

/**
 * Deixa de seguir um usuário no GitHub
 * Documentação: https://docs.github.com/en/rest/users/followers#unfollow-a-user
 * Scopes necessários: user:follow ou user (mais amplo)
 */
export async function unfollowUserOnGitHub(userId: string, githubUsername: string) {
  const token = await getUserGitHubToken(userId);
  if (!token) {
    throw new Error("No GitHub token found for user");
  }

  const response = await fetch(`https://api.github.com/user/following/${githubUsername}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });

  if (!response.ok && response.status !== 204) {
    const errorText = await response.text();
    throw new Error(`GitHub API error: ${response.status} - ${errorText}`);
  }

  return response.status === 204;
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

