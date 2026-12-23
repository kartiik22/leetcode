import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import questionsData from '../questions_solved.json'
import Dashboard from './components/Dashboard'
import CalendarView from './components/CalendarView'
import YearlyStats from './components/YearlyStats'
import Milestones from './components/Milestones'
import Header from './components/Header'
import QuestionsList from './components/QuestionsList'
import TopicsView from './components/TopicsView'
import CompaniesView from './components/CompaniesView'

function App() {
  const [activeTab, setActiveTab] = useState('dashboard')

  const stats = useMemo(() => {
    const totalQuestions = questionsData.length
    const easyCount = questionsData.filter(q => q.difficulty === 'Easy').length
    const mediumCount = questionsData.filter(q => q.difficulty === 'Medium').length
    const hardCount = questionsData.filter(q => q.difficulty === 'Hard').length
    
    // Group by date
    const dateMap = {}
    questionsData.forEach(q => {
      const date = q.date.replace(/\./g, '-')
      if (!dateMap[date]) {
        dateMap[date] = []
      }
      dateMap[date].push(q)
    })

    // Group by year
    const yearMap = {}
    questionsData.forEach(q => {
      const year = q.date.split('.')[0]
      if (!yearMap[year]) {
        yearMap[year] = {
          total: 0,
          easy: 0,
          medium: 0,
          hard: 0,
          questions: []
        }
      }
      yearMap[year].total++
      yearMap[year][q.difficulty.toLowerCase()]++
      yearMap[year].questions.push(q)
    })

    // Languages used
    const languageMap = {}
    questionsData.forEach(q => {
      if (q.language) {
        languageMap[q.language] = (languageMap[q.language] || 0) + 1
      }
    })

    return {
      totalQuestions,
      easyCount,
      mediumCount,
      hardCount,
      dateMap,
      yearMap,
      languageMap,
      questions: questionsData
    }
  }, [])

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'topics', label: 'Topics' },
    { id: 'companies', label: 'Companies' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'yearly', label: 'Yearly' },
    { id: 'milestones', label: 'Milestones' },
    { id: 'questions', label: 'Questions' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 dark:from-black dark:via-gray-900 dark:to-gray-800 transition-colors duration-500">
      <Header />
      
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
        {/* Tab Navigation */}
        <motion.div 
          className="flex flex-nowrap overflow-x-auto gap-1.5 sm:gap-2 mb-6 sm:mb-8 bg-white/20 dark:bg-white/10 backdrop-blur-lg rounded-xl p-1.5 sm:p-2 shadow-lg border border-gray-300 dark:border-white/20 no-scrollbar"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {tabs.map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap shrink-0 px-3.5 py-2 sm:px-6 sm:py-3 text-sm sm:text-base rounded-lg font-semibold transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-gray-800 text-purple-600 dark:text-purple-400 shadow-lg sm:scale-105'
                  : 'text-gray-700 dark:text-white hover:bg-white/30 dark:hover:bg-white/20'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {tab.label}
            </motion.button>
          ))}
        </motion.div>

        {/* Content with animation */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {activeTab === 'dashboard' && <Dashboard stats={stats} />}
            {activeTab === 'topics' && <TopicsView questions={stats.questions} />}
            {activeTab === 'companies' && <CompaniesView questions={stats.questions} />}
            {activeTab === 'calendar' && <CalendarView stats={stats} />}
            {activeTab === 'yearly' && <YearlyStats stats={stats} />}
            {activeTab === 'milestones' && <Milestones stats={stats} />}
            {activeTab === 'questions' && <QuestionsList questions={stats.questions} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default App
