/**
 * @fileoverview Service for interacting with the GitHub REST API.
 */

const GITHUB_API_BASE_URL = 'https://api.github.com';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

interface RepoContent {
  name: string;
  path: string;
  type: 'file' | 'dir';
  download_url: string | null;
  content?: string; // Base64 encoded content for files
  sha: string;
  url: string;
}

/**
 * Parses a GitHub repository URL to extract the owner and repo name.
 * @param url The GitHub URL.
 * @returns An object containing the owner and repo, or null if parsing fails.
 */
function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  try {
    const urlObject = new URL(url);
    if (urlObject.hostname !== 'github.com') {
      return null;
    }
    const pathParts = urlObject.pathname.split('/').filter(Boolean);
    if (pathParts.length < 2) {
      return null;
    }
    const [owner, repo] = pathParts;
    return { owner, repo: repo.replace('.git', '') };
  } catch (error) {
    return null;
  }
}

/**
 * Fetches the content of a specific path (file or directory) from a GitHub repository.
 * @param owner The repository owner.
 * @param repo The repository name.
 * @param path The path to the content.
 * @returns A promise that resolves to the repository content.
 */
async function fetchRepoPathContent(owner: string, repo: string, path: string = ''): Promise<RepoContent[]> {
  const url = `${GITHUB_API_BASE_URL}/repos/${owner}/${repo}/contents/${path}`;
  const headers: HeadersInit = {
    'Accept': 'application/vnd.github.v3+json',
  };

  if (GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${GITHUB_TOKEN}`;
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Repository or path not found: ${owner}/${repo}/${path}`);
    }
    if (response.status === 403) {
      const rateLimitReset = response.headers.get('x-ratelimit-reset');
      const resetTime = rateLimitReset ? new Date(parseInt(rateLimitReset, 10) * 1000).toLocaleTimeString() : 'unknown';
      throw new Error(`GitHub API rate limit exceeded. Resets at ${resetTime}. Please add a GITHUB_TOKEN to your .env file.`);
    }
    throw new Error(`Failed to fetch repository content: ${response.statusText}`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [data];
}

/**
 * Recursively fetches all file contents from a GitHub repository.
 * @param owner The repository owner.
 * @param repo The repository name.
 * @returns A promise that resolves to a string containing the concatenated content of all files.
 */
async function fetchAllFiles(owner: string, repo: string): Promise<string> {
  const allContents: { path: string; content: string }[] = [];
  const pathsToProcess: string[] = [''];

  while (pathsToProcess.length > 0) {
    const currentPath = pathsToProcess.pop()!;
    const contents = await fetchRepoPathContent(owner, repo, currentPath);

    for (const item of contents) {
      // Ignore gigantic files and directories that are unlikely to be source code.
      if (item.name.includes('node_modules') || item.name.includes('.next') || item.name.includes('dist')) {
        continue;
      }
      if (item.type === 'dir') {
        pathsToProcess.push(item.path);
      } else if (item.type === 'file' && item.content) {
        // The content is Base64 encoded, so we need to decode it.
        const fileContent = Buffer.from(item.content, 'base64').toString('utf-8');
        allContents.push({ path: item.path, content: fileContent });
      } else if (item.type === 'file' && item.download_url) {
        // If content is not included (e.g., for large files), fetch it from download_url
        try {
            const fileResponse = await fetch(item.download_url);
            if (fileResponse.ok) {
                const fileContent = await fileResponse.text();
                allContents.push({ path: item.path, content: fileContent });
            }
        } catch (e) {
            // Ignore files that fail to download
            console.error(`Failed to download ${item.path}`, e);
        }
      }
    }
  }

  // Combine all file contents into a single string, separated by file paths.
  return allContents
    .map(file => `--- File: ${file.path} ---\n\n${file.content}`)
    .join('\n\n');
}

/**
 * Fetches and concatenates the content of a public GitHub repository.
 * @param repoUrl The full URL of the GitHub repository.
 * @returns A promise that resolves to a string containing all the repository content.
 */
export async function getRepoContent(repoUrl: string): Promise<string> {
  const repoInfo = parseGitHubUrl(repoUrl);
  if (!repoInfo) {
    throw new Error('Invalid GitHub repository URL.');
  }

  const { owner, repo } = repoInfo;
  return fetchAllFiles(owner, repo);
}
