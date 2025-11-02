import { Code2, Trophy } from 'lucide-react'
import { motion } from 'framer-motion'
import ThemeToggle from './ThemeToggle'

export default function Header() {
  return (
    <header className="bg-white/10 dark:bg-white/10 backdrop-blur-lg border-b border-gray-300 dark:border-white/20 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <motion.div 
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div 
              className="bg-gradient-to-br from-green-400 to-blue-500 p-3 rounded-xl shadow-lg"
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.6 }}
            >
              <Code2 className="w-8 h-8 text-white" />
            </motion.div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">LeetCode Progress Tracker</h1>
              <p className="text-gray-700 dark:text-purple-200">Track your coding journey</p>
            </div>
          </motion.div>
          
          <motion.div 
            className="flex gap-4 items-center"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div 
              className="flex items-center gap-2 bg-white/20 dark:bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg shadow-md"
              whileHover={{ scale: 1.05 }}
            >
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="text-gray-900 dark:text-white font-medium">Keep Going!</span>
            </motion.div>
            <ThemeToggle />
          </motion.div>
        </div>
      </div>
    </header>
  )
}
