import { Trophy, Target, Star, Zap, Award, TrendingUp, Flame, Code } from 'lucide-react'

export default function Milestones({ stats }) {
  const milestones = []

  // Total questions milestones
  const totalMilestones = [10, 25, 50, 100, 150, 200, 250, 300]
  totalMilestones.forEach(milestone => {
    if (stats.totalQuestions >= milestone) {
      milestones.push({
        title: `${milestone} Problems Solved!`,
        description: `You've solved ${milestone} problems total`,
        icon: Trophy,
        color: 'from-yellow-500 to-orange-500',
        achieved: true,
        category: 'total'
      })
    }
  })

  // Difficulty milestones
  if (stats.hardCount >= 10) {
    milestones.push({
      title: 'Hard Problem Master',
      description: `Conquered ${stats.hardCount} hard problems`,
      icon: Zap,
      color: 'from-red-500 to-pink-500',
      achieved: true,
      category: 'difficulty'
    })
  }

  if (stats.mediumCount >= 50) {
    milestones.push({
      title: 'Medium Expert',
      description: `Solved ${stats.mediumCount} medium problems`,
      icon: Star,
      color: 'from-yellow-500 to-yellow-600',
      achieved: true,
      category: 'difficulty'
    })
  }

  if (stats.easyCount >= 50) {
    milestones.push({
      title: 'Fundamentals Champion',
      description: `Mastered ${stats.easyCount} easy problems`,
      icon: Award,
      color: 'from-green-500 to-green-600',
      achieved: true,
      category: 'difficulty'
    })
  }

  // Consistency milestones
  const activeDays = Object.keys(stats.dateMap).length
  if (activeDays >= 30) {
    milestones.push({
      title: 'Consistent Coder',
      description: `Active for ${activeDays} days`,
      icon: Flame,
      color: 'from-orange-500 to-red-500',
      achieved: true,
      category: 'consistency'
    })
  }

  // Language diversity
  const languageCount = Object.keys(stats.languageMap).length
  if (languageCount >= 2) {
    milestones.push({
      title: 'Polyglot Programmer',
      description: `Used ${languageCount} programming languages`,
      icon: Code,
      color: 'from-purple-500 to-indigo-500',
      achieved: true,
      category: 'diversity'
    })
  }

  // Year-based milestones
  const years = Object.keys(stats.yearMap)
  if (years.length >= 2) {
    milestones.push({
      title: 'Long-term Learner',
      description: `Coding journey spans ${years.length} years`,
      icon: TrendingUp,
      color: 'from-blue-500 to-cyan-500',
      achieved: true,
      category: 'longevity'
    })
  }

  // Best day milestone
  const maxInDay = Math.max(...Object.values(stats.dateMap).map(q => q.length))
  if (maxInDay >= 5) {
    milestones.push({
      title: 'Productive Day Champion',
      description: `Solved ${maxInDay} problems in a single day`,
      icon: Target,
      color: 'from-pink-500 to-purple-500',
      achieved: true,
      category: 'productivity'
    })
  }

  // Upcoming milestones
  const upcomingMilestones = []
  
  const nextTotalMilestone = totalMilestones.find(m => m > stats.totalQuestions)
  if (nextTotalMilestone) {
    upcomingMilestones.push({
      title: `${nextTotalMilestone} Problems`,
      description: `${nextTotalMilestone - stats.totalQuestions} problems to go`,
      icon: Trophy,
      color: 'from-gray-500 to-gray-600',
      achieved: false,
      progress: (stats.totalQuestions / nextTotalMilestone) * 100
    })
  }

  if (stats.hardCount < 25) {
    upcomingMilestones.push({
      title: '25 Hard Problems',
      description: `${25 - stats.hardCount} more hard problems`,
      icon: Zap,
      color: 'from-gray-500 to-gray-600',
      achieved: false,
      progress: (stats.hardCount / 25) * 100
    })
  }

  if (activeDays < 100) {
    upcomingMilestones.push({
      title: '100 Active Days',
      description: `${100 - activeDays} more days to go`,
      icon: Flame,
      color: 'from-gray-500 to-gray-600',
      achieved: false,
      progress: (activeDays / 100) * 100
    })
  }

  return (
    <div className="space-y-6">
      {/* Achieved Milestones */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
          <Trophy className="w-8 h-8 text-yellow-400" />
          Achievements Unlocked ({milestones.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {milestones.map((milestone, idx) => {
            const Icon = milestone.icon
            return (
              <div
                key={idx}
                className={`bg-gradient-to-br ${milestone.color} p-1 rounded-xl hover:scale-105 transition-all duration-200`}
              >
                <div className="bg-gray-900/90 backdrop-blur-lg rounded-lg p-6 h-full">
                  <div className="flex items-start gap-4">
                    <div className={`bg-gradient-to-br ${milestone.color} p-3 rounded-xl`}>
                      <Icon className="w-6 h-6 text-gray-900 dark:text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-1">{milestone.title}</h3>
                      <p className="text-gray-300 text-sm">{milestone.description}</p>
                      <div className="mt-3">
                        <span className="inline-block px-3 py-1 bg-white dark:bg-white/10 rounded-full text-xs text-gray-900 dark:text-white font-medium">
                          {milestone.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Upcoming Milestones */}
      {upcomingMilestones.length > 0 && (
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
            <Target className="w-8 h-8 text-blue-400" />
            Next Goals
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingMilestones.map((milestone, idx) => {
              const Icon = milestone.icon
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-gray-300 dark:border-white/20 hover:bg-white/15 transition-all"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="bg-white dark:bg-white/10 p-3 rounded-xl">
                      <Icon className="w-6 h-6 text-gray-300" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-1">{milestone.title}</h3>
                      <p className="text-gray-300 text-sm">{milestone.description}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Progress</span>
                      <span className="text-gray-900 dark:text-white font-medium">{milestone.progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${milestone.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Stats Summary */}
      <div className="bg-white dark:bg-white/10 backdrop-blur-lg rounded-xl p-8 border border-gray-300 dark:border-white/20">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Journey Highlights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="bg-gradient-to-br from-yellow-500 to-orange-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
              <Trophy className="w-8 h-8 text-gray-900 dark:text-white" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{milestones.length}</p>
            <p className="text-purple-200 text-sm">Achievements</p>
          </div>
          <div className="text-center">
            <div className="bg-gradient-to-br from-green-500 to-emerald-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
              <Code className="w-8 h-8 text-gray-900 dark:text-white" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{stats.totalQuestions}</p>
            <p className="text-purple-200 text-sm">Total Solved</p>
          </div>
          <div className="text-center">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
              <Flame className="w-8 h-8 text-gray-900 dark:text-white" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{activeDays}</p>
            <p className="text-purple-200 text-sm">Active Days</p>
          </div>
          <div className="text-center">
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
              <Star className="w-8 h-8 text-gray-900 dark:text-white" />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{maxInDay}</p>
            <p className="text-purple-200 text-sm">Best Day</p>
          </div>
        </div>
      </div>
    </div>
  )
}

