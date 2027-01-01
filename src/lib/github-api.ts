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
    throw new Error("User not authenticated or GitHub token missing");
  }

  const response = await fetch(`https://api.github.com${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "gitflow",
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("GitHub token expired or invalid");
    }
    if (response.status === 403) {
      throw new Error("GitHub rate limit exceeded for this user");
    }
    throw new Error(`GitHub API error: ${response.status}`);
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
 * Busca a árvore de arquivos de um repositório do GitHub (recursivo)
 * Documentação: https://docs.github.com/en/rest/repos/contents#get-repository-content
 * Retorna arquivos e diretórios de um caminho específico, incluindo subdiretórios
 */
export async function getGitHubRepoContents(userId: string, owner: string, repo: string, path: string = "") {
  const pathParam = path ? `/${path}` : "";
  const response = await fetchGitHubApi(
    userId,
    `/repos/${owner}/${repo}/contents${pathParam}`,
  );

  const contents = (await response.json()) as Array<{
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
  }>;

  // Recursively fetch subdirectories
  const result: typeof contents = [];
  for (const item of contents) {
    if (item.type === "dir") {
      // Skip node_modules and other large directories for performance
      if (item.name === "node_modules" || item.name === ".git") {
        result.push(item);
        continue;
      }
      // Fetch subdirectory contents
      try {
        const subContents = await getGitHubRepoContents(userId, owner, repo, item.path);
        result.push(...subContents);
      } catch (error) {
        console.error(`Failed to fetch subdirectory ${item.path}:`, error);
        result.push(item);
      }
    } else {
      result.push(item);
    }
  }

  return result;
}

/**
 * Busca o conteúdo de um arquivo específico do GitHub
 * Documentação: https://docs.github.com/en/rest/repos/contents#get-repository-content
 * Retorna o conteúdo bruto do arquivo
 */
export async function getGitHubFileContent(userId: string, owner: string, repo: string, path: string) {
  const response = await fetchGitHubApi(
    userId,
    `/repos/${owner}/${repo}/contents/${path}`,
  );

  const file = (await response.json()) as {
    content: string;
    encoding: string;
    size: number;
    name: string;
    path: string;
    type: string;
  };

  if (file.encoding === "base64") {
    const decoded = Buffer.from(file.content, "base64").toString("utf-8");
    return decoded;
  }

  return null;
}
