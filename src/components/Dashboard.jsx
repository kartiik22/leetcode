import { TrendingUp, Award, Code, Calendar, Clock, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

export default function Dashboard({ stats }) {
  // Get cumulative timeline data from first question onwards
  const getTimelineData = () => {
    // Find the earliest date from your data
    const allDates = Object.keys(stats.dateMap).sort()
    if (allDates.length === 0) return { dates: [], counts: [] }
    
    const firstDate = allDates[0] // Format: "YYYY-MM-DD"
    const startDate = new Date(firstDate)
    const endDate = new Date()
    const dates = []
    const cumulativeCounts = []
    
    // Create a map of all dates with counts
    const dateCountMap = {}
    Object.entries(stats.dateMap).forEach(([date, questions]) => {
      dateCountMap[date] = questions.length
    })
    
    // Generate timeline data with cumulative sum
    let currentDate = new Date(startDate)
    let cumulativeTotal = 0
    
    while (currentDate <= endDate) {
      const dateStr = currentDate.toISOString().split('T')[0]
      const formattedDate = dateStr.split('-').join('-')
      
      // Add count for this date to cumulative total
      const dailyCount = dateCountMap[formattedDate] || 0
      cumulativeTotal += dailyCount
      
      // Format date for display
      const month = currentDate.toLocaleString('default', { month: 'short' })
      const day = currentDate.getDate()
      dates.push(`${month} ${day}`)
      cumulativeCounts.push(cumulativeTotal)
      
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1)
    }
    
    // Sample data to show every 7th day for better readability, always including the latest day
    const sampledDates = []
    const sampledCounts = []
    for (let i = 0; i < dates.length; i += 7) {
      sampledDates.push(dates[i])
      sampledCounts.push(cumulativeCounts[i])
    }
    const lastIdx = dates.length - 1
    if (lastIdx >= 0 && lastIdx % 7 !== 0) {
      sampledDates.push(dates[lastIdx])
      sampledCounts.push(cumulativeCounts[lastIdx])
    }
    
    return { dates: sampledDates, counts: sampledCounts }
  }

  const timelineData = getTimelineData()

  // Chart.js default font settings
  ChartJS.defaults.font.family = "'Inter', sans-serif"
  ChartJS.defaults.font.size = 12
  ChartJS.defaults.color = '#9ca3af'

  const difficultyData = [stats.easyCount, stats.mediumCount, stats.hardCount]
  const languageData = Object.entries(stats.languageMap).map(([name, value]) => ({
    name,
    value
  }))

  const StatCard = ({ icon: Icon, title, value, subtitle, color }) => (
    <motion.div 
      className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-gray-300 dark:border-white/20 hover:bg-gray-50 dark:hover:bg-white/20 transition-all duration-200 shadow-lg"
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 dark:text-purple-200 text-sm font-medium mb-1">{title}</p>
          <p className={`text-4xl font-bold ${color} mb-2`}>{value}</p>
          {subtitle && <p className="text-gray-500 dark:text-purple-300 text-xs">{subtitle}</p>}
        </div>
        <div className={`${color.replace('text', 'bg')}/20 p-3 rounded-lg`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </motion.div>
  )

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Code}
          title="Total Problems"
          value={stats.totalQuestions}
          subtitle="Keep solving!"
          color="text-blue-400"
        />
        <StatCard
          icon={Award}
          title="Easy Problems"
          value={stats.easyCount}
          subtitle={`${((stats.easyCount / stats.totalQuestions) * 100).toFixed(1)}% of total`}
          color="text-green-400"
        />
        <StatCard
          icon={TrendingUp}
          title="Medium Problems"
          value={stats.mediumCount}
          subtitle={`${((stats.mediumCount / stats.totalQuestions) * 100).toFixed(1)}% of total`}
          color="text-yellow-400"
        />
        <StatCard
          icon={Zap}
          title="Hard Problems"
          value={stats.hardCount}
          subtitle={`${((stats.hardCount / stats.totalQuestions) * 100).toFixed(1)}% of total`}
          color="text-red-400"
        />
      </div>

      {/* Full Timeline Chart - 2024 to Present */}
      <motion.div 
        className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-gray-300 dark:border-white/20 shadow-lg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Calendar className="w-6 h-6" />
              Complete Journey Timeline
            </h3>
            <p className="text-sm text-gray-600 dark:text-purple-300 mt-1">
              {Object.keys(stats.dateMap).sort()[0]} - Present
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="text-sm text-gray-600 dark:text-purple-300">
              {Object.keys(stats.dateMap).length} active days
            </div>
            <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
              Total: {stats.totalQuestions} problems
            </div>
          </div>
        </div>
        <div className="h-[400px]">
          <Line
            data={{
              labels: timelineData.dates,
              datasets: [
                {
                  label: 'Cumulative Problems Solved',
                  data: timelineData.counts,
                  borderColor: 'rgb(59, 130, 246)',
                  backgroundColor: 'rgba(59, 130, 246, 0.1)',
                  fill: true,
                  tension: 0.4,
                  pointRadius: 3,
                  pointHoverRadius: 6,
                  pointBackgroundColor: 'rgb(59, 130, 246)',
                  pointBorderColor: '#fff',
                  pointBorderWidth: 2,
                  borderWidth: 3
                }
              ]
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: true,
                  position: 'top',
                  labels: {
                    font: {
                      family: "'Inter', sans-serif",
                      size: 14,
                      weight: '600'
                    },
                    color: getComputedStyle(document.documentElement).getPropertyValue('--chart-text') || '#9ca3af',
                    padding: 15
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
                  cornerRadius: 8,
                  displayColors: true,
                  callbacks: {
                    label: function(context) {
                      return 'Total: ' + context.parsed.y + ' problems solved';
                    }
                  }
                }
              },
              scales: {
                x: {
                  grid: {
                    color: 'rgba(156, 163, 175, 0.1)',
                    drawBorder: false
                  },
                  ticks: {
                    font: {
                      family: "'Inter', sans-serif",
                      size: 11
                    },
                    color: '#9ca3af',
                    maxRotation: 45,
                    minRotation: 45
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
                    color: '#9ca3af',
                    stepSize: 1
                  }
                }
              },
              interaction: {
                mode: 'index',
                intersect: false
              }
            }}
          />
        </div>
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Difficulty Distribution */}
        <motion.div 
          className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-gray-300 dark:border-white/20 shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Award className="w-5 h-5" />
            Difficulty Distribution
          </h3>
          <div className="h-[300px] flex items-center justify-center">
            <Doughnut
              data={{
                labels: ['Easy', 'Medium', 'Hard'],
                datasets: [
                  {
                    data: difficultyData,
                    backgroundColor: [
                      'rgba(0, 184, 163, 0.8)',
                      'rgba(255, 192, 30, 0.8)',
                      'rgba(239, 71, 67, 0.8)'
                    ],
                    borderColor: [
                      'rgba(0, 184, 163, 1)',
                      'rgba(255, 192, 30, 1)',
                      'rgba(239, 71, 67, 1)'
                    ],
                    borderWidth: 2,
                    hoverOffset: 10
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: {
                      font: {
                        family: "'Inter', sans-serif",
                        size: 13,
                        weight: '600'
                      },
                      color: '#9ca3af',
                      padding: 15,
                      usePointStyle: true,
                      pointStyle: 'circle'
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
                }
              }}
            />
          </div>
        </motion.div>

        {/* Language Distribution */}
        <motion.div 
          className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-gray-300 dark:border-white/20 shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Code className="w-5 h-5" />
            Languages Used
          </h3>
          <div className="h-[300px]">
            <Bar
              data={{
                labels: languageData.map(l => l.name),
                datasets: [
                  {
                    label: 'Problems Solved',
                    data: languageData.map(l => l.value),
                    backgroundColor: 'rgba(139, 92, 246, 0.8)',
                    borderColor: 'rgba(139, 92, 246, 1)',
                    borderWidth: 2,
                    borderRadius: 8,
                    hoverBackgroundColor: 'rgba(139, 92, 246, 1)'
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
                      color: '#9ca3af',
                      stepSize: 10
                    }
                  }
                }
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div 
          className="bg-gradient-to-br from-green-500/20 to-green-600/20 backdrop-blur-lg rounded-xl p-6 border border-green-400/30 shadow-lg"
          whileHover={{ scale: 1.03 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-green-500/30 p-2 rounded-lg">
              <Clock className="w-5 h-5 text-green-600 dark:text-green-300" />
            </div>
            <h4 className="text-gray-900 dark:text-white font-semibold">Active Days</h4>
          </div>
          <p className="text-3xl font-bold text-green-600 dark:text-green-300">{Object.keys(stats.dateMap).length}</p>
          <p className="text-green-700 dark:text-green-200 text-sm mt-1">Days with activity</p>
        </motion.div>

        <motion.div 
          className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-lg rounded-xl p-6 border border-blue-400/30 shadow-lg"
          whileHover={{ scale: 1.03 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-500/30 p-2 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-300" />
            </div>
            <h4 className="text-gray-900 dark:text-white font-semibold">Average per Day</h4>
          </div>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-300">
            {(stats.totalQuestions / Object.keys(stats.dateMap).length).toFixed(1)}
          </p>
          <p className="text-blue-700 dark:text-blue-200 text-sm mt-1">Questions per active day</p>
        </motion.div>

        <motion.div 
          className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 backdrop-blur-lg rounded-xl p-6 border border-purple-400/30 shadow-lg"
          whileHover={{ scale: 1.03 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-purple-500/30 p-2 rounded-lg">
              <Award className="w-5 h-5 text-purple-600 dark:text-purple-300" />
            </div>
            <h4 className="text-gray-900 dark:text-white font-semibold">Best Streak</h4>
          </div>
          <p className="text-3xl font-bold text-purple-600 dark:text-purple-300">
            {Math.max(...Object.values(stats.dateMap).map(q => q.length))}
          </p>
          <p className="text-purple-700 dark:text-purple-200 text-sm mt-1">Questions in one day</p>
        </motion.div>
      </div>
    </div>
  )
}
