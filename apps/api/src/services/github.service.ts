import type {
  GitHubMergeReport,
  GitHubMergeResult,
  GitHubPullRequest,
  GitHubPullRequestList,
  MergePullRequestsInput,
} from '@stock-ledgerable/contracts'
import { AppError } from '../lib/errors.js'

const githubApiVersion = '2026-03-10'

interface GitHubConfig {
  token: string
  owner: string
  repository: string
  baseBranch: string
  mergeMethod: 'merge' | 'squash' | 'rebase'
}

interface GitHubPullResponse {
  number: number
  title: string
  html_url: string
  user: { login: string } | null
  head: { ref: string; sha: string }
  draft: boolean
  updated_at: string
}

interface GitHubMergeResponse {
  sha?: string
  merged: boolean
  message: string
}

function getConfig(): GitHubConfig {
  const token = process.env.GITHUB_TOKEN?.trim()
  const owner = process.env.GITHUB_OWNER?.trim()
  const repository = process.env.GITHUB_REPO?.trim()
  const baseBranch = process.env.GITHUB_BASE_BRANCH?.trim() || 'main'
  const requestedMethod = process.env.GITHUB_MERGE_METHOD?.trim() || 'merge'

  if (!token || !owner || !repository) {
    throw new AppError(
      503,
      'github_not_configured',
      'GitHub integration is not configured. Set GITHUB_TOKEN, GITHUB_OWNER and GITHUB_REPO on the API server.',
    )
  }
  if (!['merge', 'squash', 'rebase'].includes(requestedMethod)) {
    throw new AppError(503, 'github_invalid_merge_method', 'GITHUB_MERGE_METHOD must be merge, squash or rebase.')
  }

  return {
    token,
    owner,
    repository,
    baseBranch,
    mergeMethod: requestedMethod as GitHubConfig['mergeMethod'],
  }
}

async function githubRequest<T>(config: GitHubConfig, path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`https://api.github.com${path}`, {
      ...init,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${config.token}`,
        'X-GitHub-Api-Version': githubApiVersion,
        'User-Agent': 'stock-ledgerable-inventory-app',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    })
  } catch {
    throw new AppError(502, 'github_unavailable', 'Could not reach GitHub. Check the API server network connection.')
  }

  const payload = await response.json().catch(() => ({})) as { message?: string }
  if (!response.ok) {
    const message = payload.message || `GitHub returned HTTP ${response.status}`
    if (response.status === 401 || response.status === 403) {
      throw new AppError(502, 'github_access_denied', `GitHub denied the request: ${message}`)
    }
    throw new AppError(502, 'github_request_failed', `GitHub request failed: ${message}`)
  }
  return payload as T
}

async function listOpenPulls(config: GitHubConfig): Promise<GitHubPullRequest[]> {
  const pulls: GitHubPullRequest[] = []
  const repositoryPath = `/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repository)}`

  for (let page = 1; page <= 10; page += 1) {
    const query = new URLSearchParams({
      state: 'open',
      base: config.baseBranch,
      sort: 'created',
      direction: 'asc',
      per_page: '100',
      page: String(page),
    })
    const batch = await githubRequest<GitHubPullResponse[]>(config, `${repositoryPath}/pulls?${query}`)
    pulls.push(...batch.map(pull => ({
      number: pull.number,
      title: pull.title,
      htmlUrl: pull.html_url,
      author: pull.user?.login ?? 'ghost',
      headRef: pull.head.ref,
      headSha: pull.head.sha,
      draft: pull.draft,
      updatedAt: pull.updated_at,
    })))
    if (batch.length < 100) return pulls
  }

  throw new AppError(409, 'github_too_many_pull_requests', 'More than 1,000 open pull requests target this branch. Merge a smaller set first.')
}

export async function listGitHubPullRequests(): Promise<GitHubPullRequestList> {
  const config = getConfig()
  return {
    repository: `${config.owner}/${config.repository}`,
    baseBranch: config.baseBranch,
    mergeMethod: config.mergeMethod,
    pullRequests: await listOpenPulls(config),
  }
}

export async function mergeGitHubPullRequests(input: MergePullRequestsInput): Promise<GitHubMergeReport> {
  const config = getConfig()
  const openPulls = await listOpenPulls(config)
  const openByNumber = new Map(openPulls.map(pull => [pull.number, pull]))
  const repositoryPath = `/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repository)}`
  const results: GitHubMergeResult[] = []

  for (const requested of input.pullRequests) {
    const pull = openByNumber.get(requested.number)
    if (!pull) {
      results.push({
        number: requested.number,
        title: `Pull request #${requested.number}`,
        merged: false,
        message: `No longer open against ${config.baseBranch}.`,
      })
      continue
    }
    if (pull.draft) {
      results.push({ number: pull.number, title: pull.title, merged: false, message: 'Draft pull requests are skipped.' })
      continue
    }
    if (pull.headSha !== requested.headSha) {
      results.push({
        number: pull.number,
        title: pull.title,
        merged: false,
        message: 'The pull request changed after the preview. Refresh and review it again.',
      })
      continue
    }

    try {
      const result = await githubRequest<GitHubMergeResponse>(
        config,
        `${repositoryPath}/pulls/${pull.number}/merge`,
        {
          method: 'PUT',
          body: JSON.stringify({
            sha: requested.headSha,
            merge_method: config.mergeMethod,
            commit_title: `${pull.title} (#${pull.number})`,
          }),
        },
      )
      results.push({
        number: pull.number,
        title: pull.title,
        merged: result.merged,
        message: result.message,
        ...(result.merged && result.sha ? { commitSha: result.sha } : {}),
      })
    } catch (error) {
      results.push({
        number: pull.number,
        title: pull.title,
        merged: false,
        message: error instanceof AppError ? error.message : 'The merge request failed.',
      })
    }
  }

  return {
    repository: `${config.owner}/${config.repository}`,
    baseBranch: config.baseBranch,
    results,
  }
}
