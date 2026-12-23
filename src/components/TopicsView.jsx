import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, BarChart3, PieChart, Search, ArrowLeft } from 'lucide-react'
import { categorizeQuestions, topicMetadata } from '../utils/categorizeQuestions'
import { Doughnut, Bar } from 'react-chartjs-2'
import QuestionsList from './QuestionsList'

export default function TopicsView({ questions }) {
  const [expandedTopics, setExpandedTopics] = useState({})
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'

  const categorized = useMemo(() => categorizeQuestions(questions), [questions])
  
  // Sort topics by total questions
  const sortedTopics = Object.entries(categorized).sort((a, b) => b[1].total - a[1].total)

  const filteredTopics = useMemo(() => {
    if (!searchTerm.trim()) return sortedTopics
    const q = searchTerm.toLowerCase()
    return sortedTopics.filter(([topic, data]) =>
      topic.toLowerCase().includes(q) ||
      data.questions.some(prob =>
        prob.title.toLowerCase().includes(q) || prob.problem_id.toString().includes(q)
      )
    )
  }, [sortedTopics, searchTerm])

  const toggleTopic = (topic) => {
    setSelectedTopic(topic)
  }

  // Dedicated Topic Detail Page (reuses full TanStack Table QuestionsList)
  if (selectedTopic && categorized[selectedTopic]) {
    const data = categorized[selectedTopic]
    const metadata = topicMetadata[selectedTopic] || topicMetadata['Other']
    const rated = data.questions.filter(q => typeof q.rating === 'number')
    const avgElo = rated.length
      ? Math.round(rated.reduce((sum, q) => sum + q.rating, 0) / rated.length)
      : 0

    return (
      <div className="space-y-6">
        <button
          onClick={() => setSelectedTopic(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-white/10 border border-gray-200 dark:border-white/15 text-sm font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-white/20 transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Topics
        </button>

        <div className={`bg-gradient-to-br ${metadata.color} rounded-2xl p-7 shadow-lg text-white`}>
          <div className="flex items-center gap-4 mb-5">
            <span className="text-4xl">{metadata.icon}</span>
            <div>
              <h2 className="text-3xl font-bold">{selectedTopic}</h2>
              <p className="text-white/90 text-sm">{data.total} problems solved</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3.5">
              <p className="text-xs text-white/80">Easy</p>
              <p className="text-2xl font-bold font-mono">{data.easy}</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3.5">
              <p className="text-xs text-white/80">Medium</p>
              <p className="text-2xl font-bold font-mono">{data.medium}</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3.5">
              <p className="text-xs text-white/80">Hard</p>
              <p className="text-2xl font-bold font-mono">{data.hard}</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3.5">
              <p className="text-xs text-white/80">Avg Elo</p>
              <p className="text-2xl font-bold font-mono">{avgElo}</p>
            </div>
          </div>
        </div>

        <QuestionsList questions={data.questions} />
      </div>
    )
  }

  // Prepare data for overall topic distribution chart (refined muted palette)
  const palette = [
    '#6366f1', '#8b5cf6', '#10b981', '#14b8a6', '#3b82f6', '#f59e0b',
    '#64748b', '#a855f7', '#0ea5e9', '#06b6d4', '#22c55e', '#f43f5e',
    '#4f46e5', '#eab308', '#38bdf8', '#2dd4bf', '#fb923c', '#818cf8',
    '#71717a', '#0891b2', '#d97706', '#ca8a04',
  ]
  const topicDistributionData = {
    labels: sortedTopics.map(([topic]) => topic),
    datasets: [{
      data: sortedTopics.map(([, data]) => data.total),
      backgroundColor: sortedTopics.map((_, i) => palette[i % palette.length]),
      borderWidth: 1,
      borderColor: 'rgba(15, 23, 42, 0.35)'
    }]
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <motion.div 
        className="bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl p-7 border border-gray-200 dark:border-white/10 shadow-sm"
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-3">
          <BarChart3 className="w-7 h-7 text-indigo-500" />
          Topics Mastery
        </h2>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Click any topic to explore all solved problems, Elo ratings, and company tags.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-4">
            <p className="text-gray-500 dark:text-slate-400 text-xs uppercase tracking-wider mb-1">Total Topics</p>
            <p className="text-3xl font-bold font-mono text-gray-900 dark:text-white">{sortedTopics.length}</p>
          </div>
          <div className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-4">
            <p className="text-gray-500 dark:text-slate-400 text-xs uppercase tracking-wider mb-1">Total Problems</p>
            <p className="text-3xl font-bold font-mono text-gray-900 dark:text-white">{questions.length}</p>
          </div>
          <div className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-4">
            <p className="text-gray-500 dark:text-slate-400 text-xs uppercase tracking-wider mb-1">Top Topic</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{sortedTopics[0]?.[0] || 'N/A'}</p>
            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">{sortedTopics[0]?.[1].total} problems</p>
          </div>
          <div className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-4">
            <p className="text-gray-500 dark:text-slate-400 text-xs uppercase tracking-wider mb-1">Avg per Topic</p>
            <p className="text-3xl font-bold font-mono text-gray-900 dark:text-white">
              {(questions.length / sortedTopics.length).toFixed(1)}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Topic Distribution Chart */}
      <motion.div 
        className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-gray-300 dark:border-white/20 shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <PieChart className="w-5 h-5" />
          Topic Distribution
        </h3>
        <div className="h-[350px] flex items-center justify-center">
          <Doughnut
            data={topicDistributionData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'right',
                  labels: {
                    font: {
                      family: "'Inter', sans-serif",
                      size: 11
                    },
                    color: '#9ca3af',
                    padding: 10,
                    usePointStyle: true
                  }
                },
                tooltip: {
                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                  titleFont: {
                    family: "'Poppins', sans-serif",
                    size: 13,
                    weight: 'bold'
                  },
                  bodyFont: {
                    family: "'Inter', sans-serif",
                    size: 12
                  },
                  padding: 10,
                  cornerRadius: 8
                }
              }
            }}
          />
        </div>
      </motion.div>

      {/* Search Topics */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
        <input
          type="text"
          placeholder="Search topics or problems..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-xl text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>

      {/* Topics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTopics.map(([topic, data], index) => {
          const metadata = topicMetadata[topic] || topicMetadata['Other']
          const isExpanded = expandedTopics[topic]
          
          return (
            <motion.div
              key={topic}
              className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl border border-gray-300 dark:border-white/20 overflow-hidden shadow-lg hover:shadow-xl transition-all"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.02 }}
            >
              {/* Topic Header */}
              <div 
                className={`bg-gradient-to-br ${metadata.color} p-4 cursor-pointer`}
                onClick={() => toggleTopic(topic)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{metadata.icon}</span>
                    <div>
                      <h3 className="text-lg font-bold text-white">{topic}</h3>
                      <p className="text-sm text-white/80">{data.total} problems</p>
                    </div>
                  </div>
                  <motion.div
                    animate={{ rotate: isExpanded ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ChevronDown className="w-6 h-6 text-white" />
                  </motion.div>
                </div>
              </div>

              {/* Topic Stats */}
              <div className="p-4">
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="text-center bg-green-500/10 rounded-lg p-2">
                    <p className="text-xs text-green-700 dark:text-green-300 font-medium">Easy</p>
                    <p className="text-2xl font-bold text-green-700 dark:text-green-300">{data.easy}</p>
                  </div>
                  <div className="text-center bg-yellow-500/10 rounded-lg p-2">
                    <p className="text-xs text-yellow-700 dark:text-yellow-300 font-medium">Medium</p>
                    <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{data.medium}</p>
                  </div>
                  <div className="text-center bg-red-500/10 rounded-lg p-2">
                    <p className="text-xs text-red-700 dark:text-red-300 font-medium">Hard</p>
                    <p className="text-2xl font-bold text-red-700 dark:text-red-300">{data.hard}</p>
                  </div>
                </div>

                {/* Progress Bars */}
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600 dark:text-gray-400">Easy</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {data.total > 0 ? ((data.easy / data.total) * 100).toFixed(0) : 0}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                      <div 
                        className="bg-green-500 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${data.total > 0 ? (data.easy / data.total) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600 dark:text-gray-400">Medium</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {data.total > 0 ? ((data.medium / data.total) * 100).toFixed(0) : 0}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                      <div 
                        className="bg-yellow-500 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${data.total > 0 ? (data.medium / data.total) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-600 dark:text-gray-400">Hard</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {data.total > 0 ? ((data.hard / data.total) * 100).toFixed(0) : 0}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                      <div 
                        className="bg-red-500 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${data.total > 0 ? (data.hard / data.total) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Expanded Questions List */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-4 pt-4 border-t border-gray-200 dark:border-white/10"
                    >
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                        Problems ({data.questions.length})
                      </h4>
                      <div className="max-h-48 overflow-y-auto space-y-1 pr-2">
                        {data.questions.map((q, idx) => (
                          <div 
                            key={idx}
                            className="text-xs p-2 bg-gray-100 dark:bg-white/5 rounded flex items-center justify-between"
                          >
                            <span className="text-gray-900 dark:text-white truncate flex-1">
                              #{q.problem_id} {q.title}
                            </span>
                            <span className={`ml-2 px-2 py-0.5 rounded text-xs font-medium ${
                              q.difficulty === 'Easy' ? 'bg-green-500/20 text-green-700 dark:text-green-300' :
                              q.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300' :
                              'bg-red-500/20 text-red-700 dark:text-red-300'
                            }`}>
                              {q.difficulty[0]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

