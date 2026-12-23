import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Building2,
  Search,
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Circle,
  Trophy,
  TrendingUp,
} from 'lucide-react'
import pyqData from '../../pyq.json'

const formatCompanyName = (slug) =>
  slug
    .split('-')
    .map(part => (part.length <= 2 ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)))
    .join(' ')

const getDifficultyClasses = (difficulty) => {
  switch (difficulty) {
    case 'Easy':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
    case 'Medium':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
    case 'Hard':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
    default:
      return 'bg-gray-500/15 text-gray-700 dark:text-gray-300 border-gray-500/30'
  }
}

export default function CompaniesView({ questions }) {
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('solved') // 'solved' | 'total' | 'pct' | 'name'
  const [detailSearch, setDetailSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All') // 'All' | 'Solved' | 'Unsolved'
  const [diffFilter, setDiffFilter] = useState('All')

  const { companyList, companyMap, totalSolvedMatched, totalPyqUnique } = useMemo(() => {
    const solvedMap = new Map()
    questions.forEach(q => solvedMap.set(q.problem_id, q))

    const map = {}
    const seenProblems = new Set()
    const matchedProblems = new Set()

    pyqData.forEach(entry => {
      const pid = Number(entry.problemNumber)
      if (!Number.isFinite(pid)) return
      const solvedItem = solvedMap.get(pid)
      const isSolved = Boolean(solvedItem)
      const url = (entry.url || '').trim()

      seenProblems.add(pid)
      if (isSolved) matchedProblems.add(pid)

      const problemObj = {
        problem_id: pid,
        title: entry.name,
        difficulty: entry.difficulty,
        url,
        companies: entry.companies || [],
        solved: isSolved,
        rating: solvedItem?.rating,
        rating_source: solvedItem?.rating_source,
        date: solvedItem?.date,
      }

      ;(entry.companies || []).forEach(slug => {
        if (!map[slug]) {
          map[slug] = {
            slug,
            name: formatCompanyName(slug),
            total: 0,
            solved: 0,
            easySolved: 0,
            mediumSolved: 0,
            hardSolved: 0,
            questions: [],
          }
        }
        const c = map[slug]
        c.total++
        if (isSolved) {
          c.solved++
          if (entry.difficulty === 'Easy') c.easySolved++
          else if (entry.difficulty === 'Medium') c.mediumSolved++
          else if (entry.difficulty === 'Hard') c.hardSolved++
        }
        c.questions.push(problemObj)
      })
    })

    const list = Object.values(map).map(c => ({
      ...c,
      pct: c.total ? (c.solved / c.total) * 100 : 0,
    }))

    return {
      companyList: list,
      companyMap: map,
      totalSolvedMatched: matchedProblems.size,
      totalPyqUnique: seenProblems.size,
    }
  }, [questions])

  const filteredCompanies = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    let list = q
      ? companyList.filter(c => c.name.toLowerCase().includes(q) || c.slug.includes(q))
      : [...companyList]

    list.sort((a, b) => {
      if (sortBy === 'total') return b.total - a.total
      if (sortBy === 'pct') return b.pct - a.pct || b.solved - a.solved
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      return b.solved - a.solved || b.total - a.total
    })

    return list
  }, [companyList, searchTerm, sortBy])

  const openCompany = (slug) => {
    setSelectedCompany(slug)
    setDetailSearch('')
    setStatusFilter('All')
    setDiffFilter('All')
  }

  // Dedicated Company Detail Page
  if (selectedCompany && companyMap[selectedCompany]) {
    const company = companyMap[selectedCompany]
    const pct = company.total ? ((company.solved / company.total) * 100).toFixed(1) : '0.0'
    const ratedSolved = company.questions.filter(q => q.solved && typeof q.rating === 'number')
    const avgElo = ratedSolved.length
      ? Math.round(ratedSolved.reduce((s, q) => s + q.rating, 0) / ratedSolved.length)
      : 0

    const detailList = company.questions
      .filter(q => statusFilter === 'All' || (statusFilter === 'Solved' ? q.solved : !q.solved))
      .filter(q => diffFilter === 'All' || q.difficulty === diffFilter)
      .filter(q => {
        if (!detailSearch.trim()) return true
        const s = detailSearch.toLowerCase()
        return q.title.toLowerCase().includes(s) || q.problem_id.toString().includes(s)
      })
      .sort((a, b) => {
        if (a.solved !== b.solved) return a.solved ? -1 : 1
        return a.problem_id - b.problem_id
      })

    return (
      <div className="space-y-6">
        <button
          onClick={() => setSelectedCompany(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-white/10 border border-gray-200 dark:border-white/15 text-sm font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/20 transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Companies
        </button>

        {/* Company Header Banner */}
        <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 rounded-2xl p-7 text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">{company.name}</h2>
                <p className="text-white/90 text-sm">
                  {company.solved} of {company.total} PYQ problems solved ({pct}%)
                </p>
              </div>
            </div>
            {avgElo > 0 && (
              <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 text-right">
                <p className="text-[11px] uppercase tracking-wider text-white/80">Avg Solved Elo</p>
                <p className="text-2xl font-bold font-mono">{avgElo}</p>
              </div>
            )}
          </div>

          <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden mb-5">
            <div
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/15 rounded-xl p-3">
              <p className="text-xs text-white/80">Easy Solved</p>
              <p className="text-2xl font-bold font-mono">{company.easySolved}</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3">
              <p className="text-xs text-white/80">Medium Solved</p>
              <p className="text-2xl font-bold font-mono">{company.mediumSolved}</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3">
              <p className="text-xs text-white/80">Hard Solved</p>
              <p className="text-2xl font-bold font-mono">{company.hardSolved}</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/90 dark:bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-gray-200 dark:border-white/15 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${company.name} problems...`}
              value={detailSearch}
              onChange={(e) => setDetailSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/15 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 text-sm bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/15 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="All" className="bg-white dark:bg-gray-900">All Status</option>
            <option value="Solved" className="bg-white dark:bg-gray-900">Solved Only</option>
            <option value="Unsolved" className="bg-white dark:bg-gray-900">Unsolved Only</option>
          </select>
          <select
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value)}
            className="px-3 py-2.5 text-sm bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/15 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="All" className="bg-white dark:bg-gray-900">All Difficulties</option>
            <option value="Easy" className="bg-white dark:bg-gray-900">Easy</option>
            <option value="Medium" className="bg-white dark:bg-gray-900">Medium</option>
            <option value="Hard" className="bg-white dark:bg-gray-900">Hard</option>
          </select>
        </div>

        {/* Questions List */}
        <div className="bg-white/90 dark:bg-white/5 backdrop-blur-xl rounded-2xl border border-gray-200 dark:border-white/15 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-white/10 border-b border-gray-200 dark:border-white/10 text-xs uppercase tracking-wider text-gray-500 dark:text-purple-200">
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">#</th>
                  <th className="py-3.5 px-4 font-semibold">Problem</th>
                  <th className="py-3.5 px-4 font-semibold">Difficulty</th>
                  <th className="py-3.5 px-4 font-semibold">Elo</th>
                  <th className="py-3.5 px-4 font-semibold">Also Asked At</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/10 text-sm">
                {detailList.map(q => (
                  <tr
                    key={q.problem_id}
                    className="hover:bg-purple-50/50 dark:hover:bg-white/5 transition-colors"
                  >
                    <td className="py-3 px-4">
                      {q.solved ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-purple-600 dark:text-purple-300">
                      {q.problem_id}
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                      {q.title}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-medium border ${getDifficultyClasses(q.difficulty)}`}>
                        {q.difficulty}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-gray-700 dark:text-gray-200 whitespace-nowrap">
                      {q.rating ? q.rating : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {q.companies
                          .filter(c => c !== selectedCompany)
                          .slice(0, 3)
                          .map(c => (
                            <span
                              key={c}
                              className="px-1.5 py-0.5 rounded text-[11px] bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300"
                            >
                              {formatCompanyName(c)}
                            </span>
                          ))}
                        {q.companies.length > 4 && (
                          <span className="px-1.5 py-0.5 rounded text-[11px] text-gray-400">
                            +{q.companies.length - 4}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {q.url && (
                        <a
                          href={q.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20 transition-colors"
                        >
                          Open <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  }

  const topCompany = [...companyList].sort((a, b) => b.solved - a.solved)[0]

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <motion.div
        className="bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-fuchsia-500/20 backdrop-blur-xl rounded-2xl p-7 border border-purple-400/30 shadow-lg"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
          <Building2 className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          Company-Wise PYQ Tracker
        </h2>
        <p className="text-sm text-gray-600 dark:text-purple-200 mb-6">
          Tallied directly from <code>pyq.json</code> against your {questions.length} solved problems.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/60 dark:bg-white/10 rounded-xl p-4">
            <p className="text-xs text-gray-600 dark:text-purple-200 mb-1">Companies Tracked</p>
            <p className="text-3xl font-bold font-mono text-gray-900 dark:text-white">{companyList.length}</p>
          </div>
          <div className="bg-white/60 dark:bg-white/10 rounded-xl p-4">
            <p className="text-xs text-gray-600 dark:text-purple-200 mb-1">PYQ Problems Solved</p>
            <p className="text-3xl font-bold font-mono text-gray-900 dark:text-white">
              {totalSolvedMatched}
              <span className="text-sm font-normal text-gray-500 dark:text-gray-400"> / {totalPyqUnique}</span>
            </p>
          </div>
          <div className="bg-white/60 dark:bg-white/10 rounded-xl p-4">
            <p className="text-xs text-gray-600 dark:text-purple-200 mb-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> PYQ Coverage
            </p>
            <p className="text-3xl font-bold font-mono text-gray-900 dark:text-white">
              {totalPyqUnique ? ((totalSolvedMatched / totalPyqUnique) * 100).toFixed(1) : '0.0'}%
            </p>
          </div>
          <div className="bg-white/60 dark:bg-white/10 rounded-xl p-4">
            <p className="text-xs text-gray-600 dark:text-purple-200 mb-1 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" /> Top Company
            </p>
            <p className="text-xl font-bold text-gray-900 dark:text-white truncate">{topCompany?.name || '—'}</p>
            <p className="text-xs text-gray-600 dark:text-purple-300 font-mono">
              {topCompany ? `${topCompany.solved} solved` : ''}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Search & Sort Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search companies (e.g. Amazon, Google, Uber)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-3 text-sm bg-white/90 dark:bg-white/10 border border-gray-200 dark:border-white/15 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-4 py-3 text-sm bg-white/90 dark:bg-white/10 border border-gray-200 dark:border-white/15 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="solved" className="bg-white dark:bg-gray-900">Sort: Most Solved</option>
          <option value="total" className="bg-white dark:bg-gray-900">Sort: Most PYQ</option>
          <option value="pct" className="bg-white dark:bg-gray-900">Sort: Highest Coverage %</option>
          <option value="name" className="bg-white dark:bg-gray-900">Sort: Name (A–Z)</option>
        </select>
      </div>

      {/* Companies Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCompanies.map(company => (
          <motion.button
            key={company.slug}
            onClick={() => openCompany(company.slug)}
            whileHover={{ y: -2 }}
            className="text-left bg-white/90 dark:bg-white/5 backdrop-blur-xl rounded-2xl p-5 border border-gray-200 dark:border-white/15 hover:border-purple-400/60 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">{company.name}</h3>
                <p className="text-xs font-mono text-gray-500 dark:text-purple-200">
                  {company.solved} / {company.total} solved
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-300">
                {company.pct.toFixed(0)}%
              </span>
            </div>

            <div className="w-full h-2 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                style={{ width: `${Math.min(company.pct, 100)}%` }}
              />
            </div>

            <div className="flex items-center gap-2 text-[11px] font-medium">
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                E {company.easySolved}
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                M {company.mediumSolved}
              </span>
              <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300">
                H {company.hardSolved}
              </span>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
