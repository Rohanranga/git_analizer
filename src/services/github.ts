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
  size: number;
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
    'X-GitHub-Api-Version': '2022-11-28',
  };

  if (GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${GITHUB_TOKEN}`;
  }

  const response = await fetch(url, { headers, cache: 'no-store' });

  if (!response.ok) {
     if (response.status === 401) {
      throw new Error('GitHub API authentication failed. Your GITHUB_TOKEN may be invalid or expired.');
    }
    if (response.status === 404) {
      throw new Error(`Repository not found: ${owner}/${repo}. Please check if the URL is correct and that the repository is public.`);
    }
    if (response.status === 403) {
      const rateLimitReset = response.headers.get('x-ratelimit-reset');
      const resetTime = rateLimitReset ? new Date(parseInt(rateLimitReset, 10) * 1000).toLocaleTimeString() : 'unknown';
      const message = GITHUB_TOKEN
        ? `GitHub API rate limit exceeded. Your token may be out of requests. Resets at ${resetTime}.`
        : `GitHub API rate limit exceeded. Please add a GITHUB_TOKEN to your .env file to increase the limit. Resets at ${resetTime}.`;
      throw new Error(message);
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
  const maxTotalSize = 20 * 1024 * 1024; // 20MB total size limit
  const maxFileSize = 200 * 1024; // 200KB individual file limit
  let currentTotalSize = 0;

  const ignoredDirs = ['node_modules', '.next', 'dist', 'build', '.git', 'vendor', 'public', 'assets', '__pycache__'];
  const ignoredFiles = ['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml'];
  const ignoredExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.webp', '.mp4', '.mov', '.pdf', '.zip', '.gz', '.DS_Store'];

  while (pathsToProcess.length > 0) {
    const currentPath = pathsToProcess.pop()!;
    if (currentTotalSize > maxTotalSize) {
      console.warn('Reached maximum total file size limit (20MB). Halting further processing.');
      break;
    }

    let contents;
    try {
        contents = await fetchRepoPathContent(owner, repo, currentPath);
    } catch (error: any) {
        // Re-throw specific errors from fetchRepoPathContent to be caught by the action
        if (error.message.includes('authentication failed') || error.message.includes('not found') || error.message.includes('rate limit')) {
            throw error;
        }
        console.warn(`Could not fetch content for path: ${currentPath}. Skipping. Error: ${error.message}`);
        continue;
    }

    for (const item of contents) {
      if (currentTotalSize > maxTotalSize) break;
      
      const isIgnored = ignoredDirs.some(dir => item.path.includes(`/${dir}/`) || item.path.startsWith(dir)) ||
                        ignoredFiles.includes(item.name) ||
                        ignoredExtensions.some(ext => item.name.endsWith(ext));

      if (isIgnored) {
        continue;
      }

      if (item.type === 'dir') {
        pathsToProcess.push(item.path);
      } else if (item.type === 'file' && item.size > 0) {
        if (item.size > maxFileSize) {
          console.log(`Skipping large file: ${item.path} (${item.size} bytes)`);
          continue;
        }

        if(currentTotalSize + item.size > maxTotalSize) {
          console.warn(`Approaching total size limit. Skipping file: ${item.path}`);
          continue;
        }

        try {
            // Prefer fetching content directly if available
            if (item.content) {
              const fileContent = Buffer.from(item.content, 'base64').toString('utf-8');
              allContents.push({ path: item.path, content: fileContent });
              currentTotalSize += item.size;
            } else if (item.download_url) {
                const fileResponse = await fetch(item.download_url, { cache: 'no-store' });
                if (fileResponse.ok) {
                    const fileContent = await fileResponse.text();
                    allContents.push({ path: item.path, content: fileContent });
                    currentTotalSize += Buffer.byteLength(fileContent, 'utf-8');
                } else {
                   console.warn(`Failed to download file: ${item.path} (status: ${fileResponse.status})`);
                }
            }
        } catch (e: any) {
            console.error(`Error processing file ${item.path}:`, e.message);
        }
      }
    }
  }

  if (allContents.length === 0) {
    throw new Error('Could not retrieve any valid code files from the repository. This may be because the repository is empty, private, or contains only ignored file types (e.g., images, packages). Please check the URL and ensure the repository is public.');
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
    throw new Error('Invalid GitHub repository URL. Please use a format like https://github.com/owner/repo');
  }

  const { owner, repo } = repoInfo;
  return fetchAllFiles(owner, repo);
}
