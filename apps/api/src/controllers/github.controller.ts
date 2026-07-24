import type { RequestHandler } from 'express'
import type { MergePullRequestsInput } from '@stock-ledgerable/contracts'
import { listGitHubPullRequests, mergeGitHubPullRequests } from '../services/github.service.js'

export const listGitHubPullRequestsController: RequestHandler = async (_request, response, next) => {
  try { response.json(await listGitHubPullRequests()) }
  catch (error) { next(error) }
}

export const mergeGitHubPullRequestsController: RequestHandler = async (request, response, next) => {
  try { response.json(await mergeGitHubPullRequests(request.body as MergePullRequestsInput)) }
  catch (error) { next(error) }
}
