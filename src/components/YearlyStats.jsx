import { TrendingUp, Calendar, Award } from 'lucide-react'
import { motion } from 'framer-motion'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

export default function YearlyStats({ stats }) {
  const years = Object.keys(stats.yearMap).sort()
  
  const yearlyComparison = years.map(year => ({
    year,
    total: stats.yearMap[year].total,
    easy: stats.yearMap[year].easy,
    medium: stats.yearMap[year].medium,
    hard: stats.yearMap[year].hard
  }))

  const currentYear = new Date().getFullYear().toString()
  const currentYearData = stats.yearMap[currentYear]

  return (
    <div className="space-y-6">
      {/* Current Year Highlight */}
      {currentYearData && (
        <motion.div 
          className="bg-gradient-to-br from-purple-500/30 to-pink-500/30 backdrop-blur-lg rounded-xl p-8 border border-purple-400/30 shadow-xl"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
            <Calendar className="w-8 h-8" />
            {currentYear} Progress
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <motion.div 
              className="bg-white/10 backdrop-blur-sm rounded-lg p-4"
              whileHover={{ scale: 1.05 }}
            >
              <p className="text-gray-700 dark:text-purple-200 text-sm mb-1">Total Solved</p>
              <p className="text-4xl font-bold text-gray-900 dark:text-white">{currentYearData.total}</p>
            </motion.div>
            <motion.div 
              className="bg-green-500/20 backdrop-blur-sm rounded-lg p-4"
              whileHover={{ scale: 1.05 }}
            >
              <p className="text-green-700 dark:text-green-200 text-sm mb-1">Easy</p>
              <p className="text-4xl font-bold text-green-700 dark:text-green-300">{currentYearData.easy}</p>
            </motion.div>
            <motion.div 
              className="bg-yellow-500/20 backdrop-blur-sm rounded-lg p-4"
              whileHover={{ scale: 1.05 }}
            >
              <p className="text-yellow-700 dark:text-yellow-200 text-sm mb-1">Medium</p>
              <p className="text-4xl font-bold text-yellow-700 dark:text-yellow-300">{currentYearData.medium}</p>
            </motion.div>
            <motion.div 
              className="bg-red-500/20 backdrop-blur-sm rounded-lg p-4"
              whileHover={{ scale: 1.05 }}
            >
              <p className="text-red-700 dark:text-red-200 text-sm mb-1">Hard</p>
              <p className="text-4xl font-bold text-red-700 dark:text-red-300">{currentYearData.hard}</p>
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* Year-over-Year Comparison */}
      <motion.div 
        className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-gray-300 dark:border-white/20 shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <TrendingUp className="w-6 h-6" />
          Year-over-Year Growth
        </h3>
        <div className="h-[400px]">
          <Bar
            data={{
              labels: yearlyComparison.map(y => y.year),
              datasets: [
                {
                  label: 'Easy',
                  data: yearlyComparison.map(y => y.easy),
                  backgroundColor: 'rgba(0, 184, 163, 0.8)',
                  borderColor: 'rgba(0, 184, 163, 1)',
                  borderWidth: 2,
                  borderRadius: 8
                },
                {
                  label: 'Medium',
                  data: yearlyComparison.map(y => y.medium),
                  backgroundColor: 'rgba(255, 192, 30, 0.8)',
                  borderColor: 'rgba(255, 192, 30, 1)',
                  borderWidth: 2,
                  borderRadius: 8
                },
                {
                  label: 'Hard',
                  data: yearlyComparison.map(y => y.hard),
                  backgroundColor: 'rgba(239, 71, 67, 0.8)',
                  borderColor: 'rgba(239, 71, 67, 1)',
                  borderWidth: 2,
                  borderRadius: 8
                }
              ]
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'top',
                  labels: {
                    font: {
                      family: "'Inter', sans-serif",
                      size: 13,
                      weight: '600'
                    },
                    color: '#9ca3af',
                    padding: 15,
                    usePointStyle: true
                  }
                },
                tooltip: {
                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                  titleFont: {
                    family: "'Poppins', sans-serif",
                    size: 14,
                    weight: 'bold'
                  },
                  bodyFont: {
                    family: "'Inter', sans-serif",
                    size: 13
                  },
                  padding: 12,
                  cornerRadius: 8
                }
              },
              scales: {
                x: {
                  stacked: true,
                  grid: {
                    display: false
                  },
                  ticks: {
                    font: {
                      family: "'Inter', sans-serif",
                      size: 12,
                      weight: '600'
                    },
                    color: '#9ca3af'
                  }
                },
                y: {
                  stacked: true,
                  beginAtZero: true,
                  grid: {
                    color: 'rgba(156, 163, 175, 0.1)',
                    drawBorder: false
                  },
                  ticks: {
                    font: {
                      family: "'Inter', sans-serif",
                      size: 11
                    },
                    color: '#9ca3af'
                  }
                }
              }
            }}
          />
        </div>
      </motion.div>

      {/* Trend Line */}
      <motion.div 
        className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-gray-300 dark:border-white/20 shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
          <Award className="w-6 h-6" />
          Progress Trend
        </h3>
        <div className="h-[300px]">
          <Line
            data={{
              labels: yearlyComparison.map(y => y.year),
              datasets: [
                {
                  label: 'Total Problems',
                  data: yearlyComparison.map(y => y.total),
                  borderColor: 'rgb(139, 92, 246)',
                  backgroundColor: 'rgba(139, 92, 246, 0.2)',
                  fill: true,
                  tension: 0.4,
                  pointRadius: 6,
                  pointHoverRadius: 8,
                  pointBackgroundColor: 'rgb(139, 92, 246)',
                  pointBorderColor: '#fff',
                  pointBorderWidth: 3,
                  borderWidth: 3
                }
              ]
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: false
                },
                tooltip: {
                  backgroundColor: 'rgba(0, 0, 0, 0.8)',
                  titleFont: {
                    family: "'Poppins', sans-serif",
                    size: 14,
                    weight: 'bold'
                  },
                  bodyFont: {
                    family: "'Inter', sans-serif",
                    size: 13
                  },
                  padding: 12,
                  cornerRadius: 8
                }
              },
              scales: {
                x: {
                  grid: {
                    display: false
                  },
                  ticks: {
                    font: {
                      family: "'Inter', sans-serif",
                      size: 12,
                      weight: '600'
                    },
                    color: '#9ca3af'
                  }
                },
                y: {
                  beginAtZero: true,
                  grid: {
                    color: 'rgba(156, 163, 175, 0.1)',
                    drawBorder: false
                  },
                  ticks: {
                    font: {
                      family: "'Inter', sans-serif",
                      size: 11
                    },
                    color: '#9ca3af'
                  }
                }
              }
            }}
          />
        </div>
      </motion.div>

      {/* Detailed Yearly Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {years.map((year, index) => {
          const yearData = stats.yearMap[year]
          const easyPct = ((yearData.easy / yearData.total) * 100).toFixed(1)
          const mediumPct = ((yearData.medium / yearData.total) * 100).toFixed(1)
          const hardPct = ((yearData.hard / yearData.total) * 100).toFixed(1)

          return (
            <motion.div 
              key={year} 
              className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-gray-300 dark:border-white/20 hover:bg-gray-50 dark:hover:bg-white/20 transition-all shadow-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              whileHover={{ scale: 1.03 }}
            >
              <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{year}</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700 dark:text-purple-200">Total Problems</span>
                    <span className="text-gray-900 dark:text-white font-bold">{yearData.total}</span>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-green-700 dark:text-green-300">Easy</span>
                    <span className="text-gray-900 dark:text-white">{yearData.easy} ({easyPct}%)</span>
                  </div>
                  <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full transition-all duration-500" style={{ width: `${easyPct}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-yellow-700 dark:text-yellow-300">Medium</span>
                    <span className="text-gray-900 dark:text-white">{yearData.medium} ({mediumPct}%)</span>
                  </div>
                  <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full transition-all duration-500" style={{ width: `${mediumPct}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-red-700 dark:text-red-300">Hard</span>
                    <span className="text-gray-900 dark:text-white">{yearData.hard} ({hardPct}%)</span>
                  </div>
                  <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-red-500 h-2 rounded-full transition-all duration-500" style={{ width: `${hardPct}%` }}></div>
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
