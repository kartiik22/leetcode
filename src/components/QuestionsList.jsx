import { useState, useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
} from '@tanstack/react-table'
import {
  Search,
  Filter,
  Tag,
  LayoutGrid,
  Table2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Zap,
  RotateCcw,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { categorizeQuestions } from '../utils/categorizeQuestions'
import pyqData from '../../pyq.json'

const formatCompanyName = (slug) =>
  slug
    .split('-')
    .map(part => (part.length <= 2 ? part.toUpperCase() : part[0].toUpperCase() + part.slice(1)))
    .join(' ')

const DIFF_ORDER = { Easy: 1, Medium: 2, Hard: 3 }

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

const getRatingClasses = (rating) => {
  if (rating >= 1850) return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
  if (rating >= 1500) return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
  if (rating >= 1250) return 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30'
  return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
}

export default function QuestionsList({ questions }) {
  const [globalFilter, setGlobalFilter] = useState('')
  const [columnFilters, setColumnFilters] = useState([])
  const [sorting, setSorting] = useState([{ id: 'date', desc: true }])
  const [viewMode, setViewMode] = useState('table') // 'table' | 'cards'
  const [expandedCompanies, setExpandedCompanies] = useState({})

  const toggleCompanies = (pid) => {
    setExpandedCompanies(prev => ({ ...prev, [pid]: !prev[pid] }))
  }

  const { topicNames, companyNames, enrichedData } = useMemo(() => {
    const categorized = categorizeQuestions(questions)
    const topicsByPid = {}
    Object.entries(categorized).forEach(([topic, data]) => {
      data.questions.forEach(q => {
        if (!topicsByPid[q.problem_id]) topicsByPid[q.problem_id] = []
        topicsByPid[q.problem_id].push(topic)
      })
    })
    const pyqMap = new Map()
    pyqData.forEach(entry => {
      const pid = Number(entry.problemNumber)
      if (Number.isFinite(pid)) pyqMap.set(pid, entry.companies || [])
    })
    const allCompanies = new Set()
    const enriched = questions.map(q => {
      const companies = pyqMap.get(q.problem_id) || []
      companies.forEach(c => allCompanies.add(c))
      const topics = topicsByPid[q.problem_id] || ['Other']
      return {
        ...q,
        topic: topics[0],
        topics,
        topicsText: topics.join(' '),
        companies,
        companiesText: companies.map(formatCompanyName).join(' '),
        language: q.language || 'Java',
        dateFormatted: (q.date || '').replace(/\./g, '-'),
        rating_source: q.rating_source || 'estimated',
      }
    })
    return {
      topicNames: Object.keys(categorized).sort(),
      companyNames: Array.from(allCompanies).sort(),
      enrichedData: enriched,
    }
  }, [questions])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'problem_id',
        header: '#',
        cell: ({ getValue }) => (
          <span className="font-mono text-xs text-purple-600 dark:text-purple-300">
            {getValue()}
          </span>
        ),
      },
      {
        accessorKey: 'title',
        header: 'Problem',
        cell: ({ getValue }) => (
          <span className="font-medium text-gray-900 dark:text-white">{getValue()}</span>
        ),
      },
      {
        accessorKey: 'topic',
        header: 'Topic',
        filterFn: (row, _columnId, filterValue) => {
          if (!filterValue) return true
          return (row.original.topics || []).includes(filterValue)
        },
        cell: ({ row }) => {
          const list = row.original.topics || []
          return (
            <div className="flex flex-wrap gap-1 max-w-[200px]">
              {list.slice(0, 2).map(t => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded-md text-xs font-medium bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20"
                >
                  {t}
                </span>
              ))}
              {list.length > 2 && (
                <span className="text-[11px] text-gray-400 font-mono">+{list.length - 2}</span>
              )}
            </div>
          )
        },
      },
      {
        accessorKey: 'companies',
        header: 'Companies',
        enableSorting: false,
        filterFn: (row, _columnId, filterValue) => {
          if (!filterValue) return true
          return (row.original.companies || []).includes(filterValue)
        },
        cell: ({ getValue, row }) => {
          const list = getValue() || []
          if (list.length === 0) return <span className="text-xs text-gray-400">—</span>
          const pid = row.original.problem_id
          const isExpanded = Boolean(expandedCompanies[pid])
          const visible = isExpanded ? list : list.slice(0, 4)
          return (
            <div className="flex flex-wrap items-center gap-1 max-w-[320px]">
              {visible.map(slug => (
                <span
                  key={slug}
                  className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20"
                >
                  {formatCompanyName(slug)}
                </span>
              ))}
              {list.length > 4 && (
                <button
                  type="button"
                  onClick={() => toggleCompanies(pid)}
                  className="px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-300 hover:bg-purple-500/25 transition-colors cursor-pointer"
                >
                  {isExpanded ? 'Show less' : `+${list.length - 4} more`}
                </button>
              )}
            </div>
          )
        },
      },
      {
        accessorKey: 'difficulty',
        header: 'Difficulty',
        filterFn: 'equals',
        sortingFn: (a, b) =>
          (DIFF_ORDER[a.original.difficulty] || 0) - (DIFF_ORDER[b.original.difficulty] || 0),
        cell: ({ getValue }) => (
          <span className={`px-2 py-0.5 rounded-md text-xs font-medium border ${getDifficultyClasses(getValue())}`}>
            {getValue()}
          </span>
        ),
      },
      {
        accessorKey: 'rating',
        header: 'Elo Rating',
        cell: ({ row }) => {
          const rating = row.original.rating
          const source = row.original.rating_source
          if (!rating) return '—'
          return (
            <span className="inline-flex items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded-md text-xs font-mono font-semibold border ${getRatingClasses(rating)}`}>
                {rating}
              </span>
              <span className="text-[10px] uppercase tracking-wide text-gray-400">
                {source === 'zerotrac' ? 'ZT' : 'EST'}
              </span>
            </span>
          )
        },
      },
      {
        accessorKey: 'rating_source',
        header: 'Source',
        filterFn: 'equals',
        enableSorting: false,
        cell: ({ getValue }) => (
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {getValue() === 'zerotrac' ? 'Zerotrac' : 'Estimated'}
          </span>
        ),
      },
      {
        accessorKey: 'language',
        header: 'Language',
        cell: ({ getValue }) => (
          <span className="text-xs text-gray-600 dark:text-gray-300">{getValue()}</span>
        ),
      },
      {
        accessorKey: 'date',
        header: 'Date',
        cell: ({ row }) => (
          <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
            {row.original.dateFormatted}
          </span>
        ),
      },
    ],
    [expandedCompanies]
  )

  const table = useReactTable({
    data: enrichedData,
    columns,
    state: {
      globalFilter,
      columnFilters,
      sorting,
    },
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: 50 },
      columnVisibility: { rating_source: false },
    },
  })

  const filteredRows = table.getFilteredRowModel().rows
  const summary = useMemo(() => {
    const total = filteredRows.length
    const easy = filteredRows.filter(r => r.original.difficulty === 'Easy').length
    const medium = filteredRows.filter(r => r.original.difficulty === 'Medium').length
    const hard = filteredRows.filter(r => r.original.difficulty === 'Hard').length
    const rated = filteredRows.filter(r => typeof r.original.rating === 'number')
    const avgElo = rated.length
      ? Math.round(rated.reduce((sum, r) => sum + r.original.rating, 0) / rated.length)
      : 0
    return { total, easy, medium, hard, avgElo }
  }, [filteredRows])

  const hasActiveFilters = globalFilter !== '' || columnFilters.length > 0

  const resetFilters = () => {
    setGlobalFilter('')
    setColumnFilters([])
  }

  return (
    <div className="space-y-6">
      {/* Toolbar & Filters */}
      <motion.div
        className="bg-white/90 dark:bg-white/5 backdrop-blur-xl rounded-2xl p-5 border border-gray-200 dark:border-white/15 shadow-sm"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Global Search */}
          <div className="relative md:col-span-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search ID, problem, or topic..."
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/15 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Difficulty Column Filter */}
          <div className="relative md:col-span-2">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <select
              value={table.getColumn('difficulty')?.getFilterValue() ?? ''}
              onChange={(e) =>
                table.getColumn('difficulty')?.setFilterValue(e.target.value || undefined)
              }
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/15 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer"
            >
              <option value="" className="bg-white dark:bg-gray-900">All Difficulties</option>
              <option value="Easy" className="bg-white dark:bg-gray-900">Easy</option>
              <option value="Medium" className="bg-white dark:bg-gray-900">Medium</option>
              <option value="Hard" className="bg-white dark:bg-gray-900">Hard</option>
            </select>
          </div>

          {/* Topic Column Filter */}
          <div className="relative md:col-span-3">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <select
              value={table.getColumn('topic')?.getFilterValue() ?? ''}
              onChange={(e) =>
                table.getColumn('topic')?.setFilterValue(e.target.value || undefined)
              }
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/15 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer"
            >
              <option value="" className="bg-white dark:bg-gray-900">All Topics</option>
              {topicNames.map(topic => (
                <option key={topic} value={topic} className="bg-white dark:bg-gray-900">{topic}</option>
              ))}
            </select>
          </div>

          {/* Rating Source Filter */}
          <div className="md:col-span-2">
            <select
              value={table.getColumn('rating_source')?.getFilterValue() ?? ''}
              onChange={(e) =>
                table.getColumn('rating_source')?.setFilterValue(e.target.value || undefined)
              }
              className="w-full px-3 py-2.5 text-sm bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/15 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer"
            >
              <option value="" className="bg-white dark:bg-gray-900">All Ratings</option>
              <option value="zerotrac" className="bg-white dark:bg-gray-900">Zerotrac Only</option>
              <option value="estimated" className="bg-white dark:bg-gray-900">Estimated Only</option>
            </select>
          </div>

          {/* View Toggle */}
          <div className="md:col-span-1 flex items-center bg-gray-100 dark:bg-white/10 rounded-xl p-1 border border-gray-200 dark:border-white/15">
            <button
              onClick={() => setViewMode('table')}
              title="Table View"
              className={`flex-1 flex items-center justify-center py-1.5 rounded-lg transition-all ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-purple-600 text-purple-600 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Table2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              title="Cards View"
              className={`flex-1 flex items-center justify-center py-1.5 rounded-lg transition-all ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-purple-600 text-purple-600 dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Summary Pills + Reset */}
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-200 font-medium">
              Showing {summary.total} / {questions.length}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium">
              Easy {summary.easy}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-medium">
              Medium {summary.medium}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 font-medium">
              Hard {summary.hard}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 font-mono font-medium">
              Avg Elo {summary.avgElo}
            </span>
          </div>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-gray-700 dark:text-gray-200 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              Reset filters
            </button>
          )}
        </div>
      </motion.div>

      {/* Data Table View (TanStack Table) */}
      {viewMode === 'table' ? (
        <div className="bg-white/90 dark:bg-white/5 backdrop-blur-xl rounded-2xl border border-gray-200 dark:border-white/15 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                {table.getHeaderGroups().map(headerGroup => (
                  <tr
                    key={headerGroup.id}
                    className="bg-gray-50 dark:bg-white/10 border-b border-gray-200 dark:border-white/10 text-xs uppercase tracking-wider text-gray-500 dark:text-purple-200"
                  >
                    {headerGroup.headers.map(header => {
                      const canSort = header.column.getCanSort()
                      const sorted = header.column.getIsSorted()
                      return (
                        <th
                          key={header.id}
                          onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                          className={`py-3.5 px-4 font-semibold whitespace-nowrap ${
                            canSort ? 'cursor-pointer select-none hover:text-purple-600 dark:hover:text-white' : ''
                          }`}
                        >
                          <span className="inline-flex items-center gap-1">
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            {canSort && (
                              sorted === 'asc' ? <ArrowUp className="w-3 h-3 text-purple-500" /> :
                              sorted === 'desc' ? <ArrowDown className="w-3 h-3 text-purple-500" /> :
                              <ArrowUpDown className="w-3 h-3 opacity-40" />
                            )}
                          </span>
                        </th>
                      )
                    })}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/10 text-sm">
                {table.getRowModel().rows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-gray-500 dark:text-gray-400">
                      No problems match your filters.
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map(row => (
                    <tr
                      key={row.id}
                      className="hover:bg-purple-50/50 dark:hover:bg-white/5 transition-colors"
                    >
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="py-3 px-4 whitespace-nowrap">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-4 py-3 border-t border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-300">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={table.getState().pagination.pageSize}
                onChange={(e) => table.setPageSize(Number(e.target.value))}
                className="px-2 py-1 rounded-lg bg-white dark:bg-white/10 border border-gray-200 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {[15, 25, 50, 100, 202].map(size => (
                  <option key={size} value={size} className="bg-white dark:bg-gray-900">
                    {size}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span>
                Page <strong>{table.getState().pagination.pageIndex + 1}</strong> of{' '}
                <strong>{table.getPageCount() || 1}</strong>
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-white/10 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-white/20"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-white/10 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-white/20"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {table.getRowModel().rows.map(row => {
            const q = row.original
            return (
              <div
                key={q.problem_id}
                className="bg-white/90 dark:bg-white/5 backdrop-blur-xl rounded-2xl p-5 border border-gray-200 dark:border-white/15 hover:border-purple-400/50 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-purple-600 dark:text-purple-300 text-xs font-mono font-semibold">
                      #{q.problem_id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-medium border ${getDifficultyClasses(q.difficulty)}`}>
                        {q.difficulty}
                      </span>
                      {q.rating && (
                        <span className={`px-2 py-0.5 rounded-md text-xs font-mono font-semibold border ${getRatingClasses(q.rating)}`}>
                          {q.rating}
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="text-gray-900 dark:text-white font-semibold text-base leading-snug mb-3">
                    {q.title}
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-purple-200/80 pt-3 border-t border-gray-100 dark:border-white/10">
                    <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 font-medium">
                      {q.topic}
                    </span>
                    <span className="font-medium">{q.language}</span>
                    <span className="font-mono">{q.dateFormatted}</span>
                  </div>

                  {q.companies?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      {(expandedCompanies[q.problem_id] ? q.companies : q.companies.slice(0, 4)).map(slug => (
                        <span
                          key={slug}
                          className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20"
                        >
                          {formatCompanyName(slug)}
                        </span>
                      ))}
                      {q.companies.length > 4 && (
                        <button
                          type="button"
                          onClick={() => toggleCompanies(q.problem_id)}
                          className="px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-purple-500/15 text-purple-700 dark:text-purple-300 hover:bg-purple-500/25 transition-colors cursor-pointer"
                        >
                          {expandedCompanies[q.problem_id] ? 'Show less' : `+${q.companies.length - 4} more`}
                        </button>
                      )}
                    </div>
                  )}

                  {(q.runtime || q.memory) && (
                    <div className="flex items-center gap-4 text-xs">
                      {q.runtime && (
                        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-300">
                          <Clock className="w-3.5 h-3.5" />
                          {q.runtime}
                        </span>
                      )}
                      {q.memory && (
                        <span className="flex items-center gap-1 text-sky-600 dark:text-sky-300">
                          <Zap className="w-3.5 h-3.5" />
                          {q.memory}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
