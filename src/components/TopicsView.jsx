import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp, BarChart3, PieChart, Search, ArrowLeft } from 'lucide-react'
import { categorizeQuestions, topicMetadata } from '../utils/categorizeQuestions'
import { Doughnut, Bar } from 'react-chartjs-2'

export default function TopicsView({ questions }) {
  const [expandedTopics, setExpandedTopics] = useState({})
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [topicSearch, setTopicSearch] = useState('')
  const [topicDiff, setTopicDiff] = useState('All')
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
    setTopicSearch('')
    setTopicDiff('All')
  }

  // Dedicated Topic Detail Page
  if (selectedTopic && categorized[selectedTopic]) {
    const data = categorized[selectedTopic]
    const metadata = topicMetadata[selectedTopic] || topicMetadata['Other']
    const detailQuestions = data.questions
      .filter(q => topicDiff === 'All' || q.difficulty === topicDiff)
      .filter(q =>
        !topicSearch.trim() ||
        q.title.toLowerCase().includes(topicSearch.toLowerCase()) ||
        q.problem_id.toString().includes(topicSearch)
      )
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))

    return (
      <div className="space-y-6">
        <button
          onClick={() => setSelectedTopic(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white dark:bg-white/10 border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/20 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Topics
        </button>

        <div className={`bg-gradient-to-br ${metadata.color} rounded-xl p-8 shadow-xl text-white`}>
          <div className="flex items-center gap-4 mb-4">
            <span className="text-5xl">{metadata.icon}</span>
            <div>
              <h2 className="text-3xl font-bold">{selectedTopic}</h2>
              <p className="text-white/90">{data.total} problems solved</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="bg-white/20 rounded-lg p-3">
              <p className="text-xs text-white/80">Easy</p>
              <p className="text-2xl font-bold">{data.easy}</p>
            </div>
            <div className="bg-white/20 rounded-lg p-3">
              <p className="text-xs text-white/80">Medium</p>
              <p className="text-2xl font-bold">{data.medium}</p>
            </div>
            <div className="bg-white/20 rounded-lg p-3">
              <p className="text-xs text-white/80">Hard</p>
              <p className="text-2xl font-bold">{data.hard}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-gray-300 dark:border-white/20 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
            <input
              type="text"
              placeholder={`Search inside ${selectedTopic}...`}
              value={topicSearch}
              onChange={(e) => setTopicSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select
            value={topicDiff}
            onChange={(e) => setTopicDiff(e.target.value)}
            className="px-4 py-2.5 bg-gray-100 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="All" className="bg-white dark:bg-gray-900">All Difficulties</option>
            <option value="Easy" className="bg-white dark:bg-gray-900">Easy</option>
            <option value="Medium" className="bg-white dark:bg-gray-900">Medium</option>
            <option value="Hard" className="bg-white dark:bg-gray-900">Hard</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {detailQuestions.map(q => (
            <div
              key={q.problem_id}
              className="bg-white dark:bg-white/10 rounded-xl p-4 border border-gray-300 dark:border-white/20 shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-purple-600 dark:text-purple-300 text-sm font-mono">#{q.problem_id}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  q.difficulty === 'Easy' ? 'bg-green-500/20 text-green-700 dark:text-green-300' :
                  q.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300' :
                  'bg-red-500/20 text-red-700 dark:text-red-300'
                }`}>
                  {q.difficulty}
                </span>
              </div>
              <h3 className="text-gray-900 dark:text-white font-semibold mb-2">{q.title}</h3>
              <div className="flex items-center justify-between text-xs text-gray-600 dark:text-purple-200">
                <span>{q.language || 'Java'}</span>
                <span>{(q.date || '').replace(/\./g, '-')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Prepare data for overall topic distribution chart
  const topicDistributionData = {
    labels: sortedTopics.map(([topic]) => topic),
    datasets: [{
      data: sortedTopics.map(([, data]) => data.total),
      backgroundColor: sortedTopics.map(([topic]) => {
        const colors = {
          'Arrays': 'rgba(59, 130, 246, 0.8)',
          'Strings': 'rgba(168, 85, 247, 0.8)',
          'Binary Trees': 'rgba(34, 197, 94, 0.8)',
          'Binary Search Trees': 'rgba(20, 184, 166, 0.8)',
          'Linked Lists': 'rgba(99, 102, 241, 0.8)',
          'Dynamic Programming': 'rgba(249, 115, 22, 0.8)',
          'Stack': 'rgba(234, 179, 8, 0.8)',
          'Hash Table': 'rgba(236, 72, 153, 0.8)',
          'Binary Search': 'rgba(59, 130, 246, 0.8)',
          'Two Pointers': 'rgba(6, 182, 212, 0.8)',
          'Greedy': 'rgba(16, 185, 129, 0.8)',
          'Backtracking': 'rgba(239, 68, 68, 0.8)',
          'Sorting': 'rgba(139, 92, 246, 0.8)',
          'Bit Manipulation': 'rgba(251, 191, 36, 0.8)',
          'Sliding Window': 'rgba(14, 165, 233, 0.8)',
          'Math': 'rgba(16, 185, 129, 0.8)',
          'Heap': 'rgba(249, 115, 22, 0.8)',
          'Other': 'rgba(107, 114, 128, 0.8)'
        }
        return colors[topic] || 'rgba(107, 114, 128, 0.8)'
      }),
      borderWidth: 2,
      borderColor: '#fff'
    }]
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <motion.div 
        className="bg-gradient-to-br from-purple-500/30 to-blue-500/30 backdrop-blur-lg rounded-xl p-8 border border-purple-400/30 shadow-xl"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-3">
          <BarChart3 className="w-8 h-8" />
          Topics Mastery
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <p className="text-gray-700 dark:text-purple-200 text-sm mb-1">Total Topics</p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">{sortedTopics.length}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <p className="text-gray-700 dark:text-purple-200 text-sm mb-1">Total Problems</p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">{questions.length}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <p className="text-gray-700 dark:text-purple-200 text-sm mb-1">Top Topic</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{sortedTopics[0]?.[0] || 'N/A'}</p>
            <p className="text-sm text-gray-700 dark:text-purple-300">{sortedTopics[0]?.[1].total} problems</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <p className="text-gray-700 dark:text-purple-200 text-sm mb-1">Avg per Topic</p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white">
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

