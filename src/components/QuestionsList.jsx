import { useState, useMemo } from 'react'
import { Search, Filter, Clock, Zap, Tag } from 'lucide-react'
import { motion } from 'framer-motion'
import { categorizeQuestions } from '../utils/categorizeQuestions'

export default function QuestionsList({ questions }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState('All')
  const [topicFilter, setTopicFilter] = useState('All')
  const [sortBy, setSortBy] = useState('date')

  const { topicNames, questionTopicMap } = useMemo(() => {
    const categorized = categorizeQuestions(questions)
    const map = {}
    Object.entries(categorized).forEach(([topic, data]) => {
      data.questions.forEach(q => {
        map[q.problem_id] = topic
      })
    })
    return {
      topicNames: Object.keys(categorized).sort(),
      questionTopicMap: map
    }
  }, [questions])

  let filteredQuestions = [...questions]

  // Apply search filter
  if (searchTerm) {
    filteredQuestions = filteredQuestions.filter(q =>
      q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.problem_id.toString().includes(searchTerm)
    )
  }

  // Apply difficulty filter
  if (difficultyFilter !== 'All') {
    filteredQuestions = filteredQuestions.filter(q => q.difficulty === difficultyFilter)
  }

  // Apply topic filter
  if (topicFilter !== 'All') {
    filteredQuestions = filteredQuestions.filter(q => questionTopicMap[q.problem_id] === topicFilter)
  }

  // Apply sorting
  if (sortBy === 'date') {
    filteredQuestions.sort((a, b) => b.date.localeCompare(a.date))
  } else if (sortBy === 'difficulty') {
    const diffOrder = { 'Easy': 1, 'Medium': 2, 'Hard': 3 }
    filteredQuestions.sort((a, b) => diffOrder[a.difficulty] - diffOrder[b.difficulty])
  } else if (sortBy === 'id') {
    filteredQuestions.sort((a, b) => a.problem_id - b.problem_id)
  } else if (sortBy === 'rating') {
    filteredQuestions.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  }

  const getDifficultyColor = (difficulty) => {
    switch(difficulty) {
      case 'Easy': return 'bg-green-500/20 text-green-700 dark:text-green-300 border-green-500/30'
      case 'Medium': return 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border-yellow-500/30'
      case 'Hard': return 'bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/30'
      default: return 'bg-gray-500/20 text-gray-700 dark:text-gray-300 border-gray-500/30'
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters and Search */}
      <motion.div 
        className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-gray-300 dark:border-white/20 shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
            <input
              type="text"
              placeholder="Search problems..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Difficulty Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer"
            >
              <option value="All" className="bg-white dark:bg-gray-900">All Difficulties</option>
              <option value="Easy" className="bg-white dark:bg-gray-900">Easy</option>
              <option value="Medium" className="bg-white dark:bg-gray-900">Medium</option>
              <option value="Hard" className="bg-white dark:bg-gray-900">Hard</option>
            </select>
          </div>

          {/* Topic Filter */}
          <div className="relative">
            <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer"
            >
              <option value="All" className="bg-white dark:bg-gray-900">All Topics</option>
              {topicNames.map(topic => (
                <option key={topic} value={topic} className="bg-white dark:bg-gray-900">{topic}</option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-4 py-3 bg-gray-100 dark:bg-white/10 border border-gray-300 dark:border-white/20 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none cursor-pointer"
          >
            <option value="date" className="bg-white dark:bg-gray-900">Sort by Date</option>
            <option value="difficulty" className="bg-white dark:bg-gray-900">Sort by Difficulty</option>
            <option value="rating" className="bg-white dark:bg-gray-900">Sort by Elo Rating</option>
            <option value="id" className="bg-white dark:bg-gray-900">Sort by Problem ID</option>
          </select>
        </div>

        <div className="mt-4 flex items-center gap-4 text-sm text-gray-700 dark:text-purple-200">
          <span>Showing {filteredQuestions.length} of {questions.length} problems</span>
        </div>
      </motion.div>

      {/* Questions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredQuestions.map((question, idx) => (
          <motion.div
            key={idx}
            className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-5 border border-gray-300 dark:border-white/20 hover:bg-gray-50 dark:hover:bg-white/15 transition-all shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.02 }}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="flex items-center flex-wrap gap-2 mb-2">
                  <span className="text-purple-600 dark:text-purple-300 text-sm font-mono">#{question.problem_id}</span>
                  <span className={`px-2 py-1 rounded-md text-xs font-medium border ${getDifficultyColor(question.difficulty)}`}>
                    {question.difficulty}
                  </span>
                  {questionTopicMap[question.problem_id] && (
                    <span className="px-2 py-1 rounded-md text-xs font-medium bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                      {questionTopicMap[question.problem_id]}
                    </span>
                  )}
                  {question.rating && (
                    <span className="px-2 py-1 rounded-md text-xs font-mono font-medium bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                      Elo {question.rating}
                    </span>
                  )}
                </div>
                <h3 className="text-gray-900 dark:text-white font-semibold text-lg mb-2">{question.title}</h3>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-gray-100 dark:bg-white/5 rounded-lg p-2">
                <p className="text-gray-600 dark:text-purple-300 text-xs mb-1">Language</p>
                <p className="text-gray-900 dark:text-white font-medium">{question.language || '—'}</p>
              </div>
              <div className="bg-gray-100 dark:bg-white/5 rounded-lg p-2">
                <p className="text-gray-600 dark:text-purple-300 text-xs mb-1">Date</p>
                <p className="text-gray-900 dark:text-white font-medium">{question.date.replace(/\./g, '-')}</p>
              </div>
            </div>

            {(question.runtime || question.memory) && (
              <div className="mt-3 flex items-center gap-4 text-sm">
                {question.runtime && (
                  <div className="flex items-center gap-1 text-green-600 dark:text-green-300">
                    <Clock className="w-4 h-4" />
                    <span>{question.runtime}</span>
                  </div>
                )}
                {question.memory && (
                  <div className="flex items-center gap-1 text-blue-600 dark:text-blue-300">
                    <Zap className="w-4 h-4" />
                    <span>{question.memory}</span>
                  </div>
                )}
              </div>
            )}

            {question.status && (
              <div className="mt-3">
                <span className="inline-block px-3 py-1 bg-green-500/20 text-green-700 dark:text-green-300 rounded-full text-xs font-medium border border-green-500/30">
                  ✓ {question.status}
                </span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {filteredQuestions.length === 0 && (
        <motion.div 
          className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-12 border border-gray-300 dark:border-white/20 text-center shadow-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p className="text-gray-700 dark:text-purple-200 text-lg">No problems found matching your criteria</p>
        </motion.div>
      )}
    </div>
  )
}
