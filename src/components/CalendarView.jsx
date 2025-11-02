import CalendarHeatmap from 'react-calendar-heatmap'
import 'react-calendar-heatmap/dist/styles.css'
import { Calendar as CalendarIcon } from 'lucide-react'
import { motion } from 'framer-motion'

export default function CalendarView({ stats }) {
  const getClassForValue = (value) => {
    if (!value) return 'color-empty'
    if (value.count === 1) return 'color-scale-1'
    if (value.count === 2) return 'color-scale-2'
    if (value.count === 3) return 'color-scale-3'
    if (value.count === 4) return 'color-scale-4'
    return 'color-scale-5'
  }

  const years = Object.keys(stats.yearMap).sort().reverse()

  return (
    <div className="space-y-8">
      {years.map((year, yearIndex) => {
        const yearStart = new Date(`${year}-01-01`)
        const yearEnd = new Date(`${year}-12-31`)
        
        const yearData = Object.entries(stats.dateMap)
          .filter(([date]) => date.startsWith(year))
          .map(([date, questions]) => ({
            date: date,
            count: questions.length
          }))

        const yearStats = stats.yearMap[year]
        const monthlyData = {}
        
        yearStats.questions.forEach(q => {
          const month = q.date.split('.')[1]
          monthlyData[month] = (monthlyData[month] || 0) + 1
        })

        return (
          <motion.div 
            key={year} 
            className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-gray-300 dark:border-white/20 shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: yearIndex * 0.1 }}
          >
            <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <CalendarIcon className="w-6 h-6" />
                {year} Activity
              </h3>
              <div className="flex gap-4 text-sm flex-wrap">
                <div className="text-gray-900 dark:text-white">
                  <span className="text-gray-600 dark:text-purple-300">Total: </span>
                  <span className="font-bold">{yearStats.total}</span>
                </div>
                <div className="text-gray-900 dark:text-white">
                  <span className="text-green-600 dark:text-green-300">Easy: </span>
                  <span className="font-bold">{yearStats.easy}</span>
                </div>
                <div className="text-gray-900 dark:text-white">
                  <span className="text-yellow-600 dark:text-yellow-300">Medium: </span>
                  <span className="font-bold">{yearStats.medium}</span>
                </div>
                <div className="text-gray-900 dark:text-white">
                  <span className="text-red-600 dark:text-red-300">Hard: </span>
                  <span className="font-bold">{yearStats.hard}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-100 dark:bg-gray-900/50 rounded-lg p-6 overflow-x-auto">
              <CalendarHeatmap
                startDate={yearStart}
                endDate={yearEnd}
                values={yearData}
                classForValue={getClassForValue}
                tooltipDataAttrs={(value) => {
                  if (!value || !value.date) {
                    return null
                  }
                  return {
                    'data-tip': `${value.date}: ${value.count} question${value.count !== 1 ? 's' : ''}`
                  }
                }}
                showWeekdayLabels={true}
              />
            </div>

            {/* Monthly breakdown */}
            <div className="mt-6 grid grid-cols-6 md:grid-cols-12 gap-2">
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, idx) => {
                const monthNum = String(idx + 1).padStart(2, '0')
                const count = monthlyData[monthNum] || 0
                return (
                  <motion.div 
                    key={month} 
                    className="bg-gray-100 dark:bg-white/5 backdrop-blur-sm rounded-lg p-3 text-center"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    <p className="text-gray-600 dark:text-purple-300 text-xs font-medium mb-1">{month}</p>
                    <p className="text-gray-900 dark:text-white text-lg font-bold">{count}</p>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )
      })}

      {/* Legend */}
      <motion.div 
        className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-gray-300 dark:border-white/20 shadow-lg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <span className="text-gray-900 dark:text-white text-sm font-medium">Less</span>
          <div className="flex gap-1">
            <div className="w-4 h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#9ae6b4' }}></div>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#68d391' }}></div>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#48bb78' }}></div>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#38a169' }}></div>
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#2f855a' }}></div>
          </div>
          <span className="text-gray-900 dark:text-white text-sm font-medium">More</span>
        </div>
      </motion.div>
    </div>
  )
}
