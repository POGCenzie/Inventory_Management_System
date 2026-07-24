import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  GitMerge,
  GitPullRequest,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import type {
  GitHubMergeReport,
  GitHubPullRequestList,
  MergePullRequestsInput,
} from '@stock-ledgerable/contracts'
import { Modal } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { ApiError, apiClient } from '../../lib/api-client'
import { useAuthStore } from '../../store/auth-store'

export function GitHubMergePage() {
  const queryClient = useQueryClient()
  const logout = useAuthStore(state => state.logout)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [report, setReport] = useState<GitHubMergeReport>()
  const pullsQuery = useQuery({
    queryKey: ['github', 'pull-requests'],
    queryFn: () => apiClient<GitHubPullRequestList>('/api/v1/github/pull-requests'),
    retry: false,
  })
  const mergeCandidates = (pullsQuery.data?.pullRequests ?? []).filter(pull => !pull.draft)
  const drafts = (pullsQuery.data?.pullRequests ?? []).filter(pull => pull.draft)
  const queryError = pullsQuery.error
  const sessionExpired = queryError instanceof ApiError && queryError.status === 401
  const configurationMissing = queryError instanceof ApiError && queryError.payload?.code === 'github_not_configured'
  const mergeAll = useMutation({
    mutationFn: (input: MergePullRequestsInput) => apiClient<GitHubMergeReport>('/api/v1/github/pull-requests/merge-all', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
    onSuccess: result => {
      setReport(result)
      setConfirmOpen(false)
      void queryClient.invalidateQueries({ queryKey: ['github', 'pull-requests'] })
    },
  })

  const startMerge = () => {
    setReport(undefined)
    setConfirmOpen(true)
  }
  const confirmMerge = () => {
    mergeAll.mutate({
      pullRequests: mergeCandidates.map(pull => ({ number: pull.number, headSha: pull.headSha })),
    })
  }

  return (
    <>
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="GitHub pull requests"
        description="Review every open pull request targeting the protected base branch, then merge the eligible set with one controlled action."
        actions={(
          <>
            <button className="btn-secondary" onClick={() => void pullsQuery.refetch()} disabled={pullsQuery.isFetching}>
              <RefreshCw size={16} className={pullsQuery.isFetching ? 'animate-spin' : ''} /> Refresh
            </button>
            <button className="btn-primary" onClick={startMerge} disabled={!mergeCandidates.length || pullsQuery.isFetching}>
              <GitMerge size={16} /> Merge all open PRs
            </button>
          </>
        )}
      />

      {pullsQuery.data && (
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <Summary label="Repository" value={pullsQuery.data.repository} mono />
          <Summary label="Target branch" value={pullsQuery.data.baseBranch} mono />
          <Summary label="Merge method" value={pullsQuery.data.mergeMethod} />
        </div>
      )}

      {pullsQuery.error && (
        <section className="panel border-rose-200 bg-rose-50 p-5 text-rose-800">
          <div className="flex gap-3">
            <AlertTriangle className="mt-0.5 shrink-0" size={18} />
            <div className="flex-1">
              <h2 className="text-xs font-bold">{sessionExpired ? 'Your session has expired' : 'GitHub is not available'}</h2>
              <p className="mt-1 text-[10px] leading-5">{pullsQuery.error.message}</p>
              {sessionExpired && (
                <button className="btn-secondary mt-3" onClick={logout}>Sign in again</button>
              )}
              {configurationMissing && (
                <p className="mt-2 text-[10px] leading-5">
                  Configure <code className="font-mono">GITHUB_TOKEN</code>, <code className="font-mono">GITHUB_OWNER</code> and <code className="font-mono">GITHUB_REPO</code> in the API environment, then restart it.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {report && <MergeReport report={report} />}

      <section className="panel overflow-hidden">
        <header className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-xs font-bold">Open pull requests</h2>
            <p className="mt-1 text-[9px] text-slate-400">Only PRs targeting <code className="font-mono">{pullsQuery.data?.baseBranch ?? 'main'}</code> are shown.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-600">
            {pullsQuery.data?.pullRequests.length ?? 0} open
          </span>
        </header>

        {pullsQuery.isLoading && <div className="p-14 text-center text-[10px] text-slate-400">Loading pull requests...</div>}
        {pullsQuery.data?.pullRequests.length === 0 && (
          <div className="grid place-items-center px-5 py-14 text-center">
            <span className="grid size-12 place-items-center rounded-xl bg-emerald-50 text-brand"><CheckCircle2 size={22} /></span>
            <h3 className="mt-3 text-xs font-bold">Nothing waiting to merge</h3>
            <p className="mt-1 text-[10px] text-slate-400">There are no open pull requests targeting this branch.</p>
          </div>
        )}
        {!!pullsQuery.data?.pullRequests.length && (
          <div className="divide-y">
            {pullsQuery.data.pullRequests.map(pull => (
              <article className="flex items-start gap-3 px-5 py-4" key={pull.number}>
                <span className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg ${pull.draft ? 'bg-slate-100 text-slate-400' : 'bg-emerald-50 text-brand'}`}>
                  <GitPullRequest size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <a href={pull.htmlUrl} target="_blank" rel="noreferrer" className="truncate text-xs font-bold hover:text-brand hover:underline">
                      {pull.title}
                    </a>
                    <span className="font-mono text-[9px] text-slate-400">#{pull.number}</span>
                    {pull.draft && <span className="rounded bg-slate-100 px-2 py-0.5 text-[8px] font-bold uppercase tracking-wide text-slate-500">Draft - skipped</span>}
                  </div>
                  <p className="mt-1.5 truncate text-[9px] text-slate-400">
                    <span className="font-mono">{pull.headRef}</span> by {pull.author} · updated {new Date(pull.updatedAt).toLocaleString()}
                  </p>
                </div>
                <a className="icon-button shrink-0" href={pull.htmlUrl} target="_blank" rel="noreferrer" title={`Open PR #${pull.number} on GitHub`}>
                  <ExternalLink size={15} />
                </a>
              </article>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={confirmOpen}
        onClose={() => !mergeAll.isPending && setConfirmOpen(false)}
        title={`Merge ${mergeCandidates.length} pull request${mergeCandidates.length === 1 ? '' : 's'}?`}
        description={`Each pull request will be merged into ${pullsQuery.data?.baseBranch ?? 'main'} in oldest-first order.`}
        width="max-w-2xl"
      >
        <div className="p-6">
          <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
            <AlertTriangle className="mt-0.5 shrink-0" size={18} />
            <p className="text-[10px] leading-5">
              GitHub will still enforce branch protection, required reviews, checks, conflicts, and merge queues. A PR that changed since this preview will be skipped.
            </p>
          </div>
          <div className="mt-4 max-h-64 divide-y overflow-y-auto rounded-xl border">
            {mergeCandidates.map(pull => (
              <div className="flex items-center gap-3 px-4 py-3" key={pull.number}>
                <GitPullRequest size={15} className="shrink-0 text-brand" />
                <span className="min-w-0 flex-1 truncate text-[10px] font-semibold">{pull.title}</span>
                <span className="font-mono text-[9px] text-slate-400">#{pull.number}</span>
              </div>
            ))}
          </div>
          {!!drafts.length && <p className="mt-3 text-[9px] text-slate-400">{drafts.length} draft pull request{drafts.length === 1 ? ' is' : 's are'} excluded.</p>}
          {mergeAll.error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-[10px] text-rose-700">{mergeAll.error.message}</p>}
          <footer className="mt-6 flex justify-end gap-2 border-t pt-5">
            <button className="btn-secondary" onClick={() => setConfirmOpen(false)} disabled={mergeAll.isPending}>Cancel</button>
            <button className="btn-primary" onClick={confirmMerge} disabled={mergeAll.isPending}>
              <GitMerge size={16} /> {mergeAll.isPending ? 'Merging...' : `Merge ${mergeCandidates.length} PR${mergeCandidates.length === 1 ? '' : 's'}`}
            </button>
          </footer>
        </div>
      </Modal>
    </>
  )
}

function Summary({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <section className="panel p-4">
      <small className="text-[8px] font-bold uppercase tracking-wider text-slate-400">{label}</small>
      <strong className={`mt-1.5 block truncate text-xs ${mono ? 'font-mono' : 'capitalize'}`}>{value}</strong>
    </section>
  )
}

function MergeReport({ report }: { report: GitHubMergeReport }) {
  const merged = report.results.filter(result => result.merged).length
  return (
    <section className={`panel mb-4 overflow-hidden ${merged === report.results.length ? 'border-emerald-200' : 'border-amber-200'}`}>
      <header className="flex items-center gap-3 border-b px-5 py-4">
        {merged === report.results.length
          ? <CheckCircle2 size={18} className="text-emerald-600" />
          : <AlertTriangle size={18} className="text-amber-600" />}
        <div>
          <h2 className="text-xs font-bold">Merge run complete</h2>
          <p className="mt-1 text-[9px] text-slate-400">{merged} of {report.results.length} pull requests merged into {report.baseBranch}.</p>
        </div>
      </header>
      <div className="divide-y">
        {report.results.map(result => (
          <div className="flex items-start gap-3 px-5 py-3" key={result.number}>
            {result.merged
              ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />
              : <XCircle size={15} className="mt-0.5 shrink-0 text-rose-600" />}
            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold">#{result.number} {result.title}</p>
              <p className="mt-1 text-[9px] text-slate-400">{result.message}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
