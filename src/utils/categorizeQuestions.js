// Categorize questions by topic/data structure
export const categorizeQuestions = (questions) => {
  const topicMap = {
    'Arrays': {
      keywords: ['Array', 'Subarray', 'Sum', 'Product', 'Sort', 'Duplicate', 'Missing', 'Rotate', 'Merge', 'Move', 'Max Consecutive', 'Contains', 'Best Time', 'Jump', 'Container'],
      problems: [1, 26, 53, 66, 75, 88, 121, 122, 136, 137, 169, 217, 219, 229, 238, 260, 268, 283, 287, 300, 442, 448, 485, 540, 605, 905, 912, 918, 922, 1004, 1464, 1480, 1752, 2149, 3159, 11, 15, 34, 35, 41, 55, 128, 167, 215, 378, 410, 1985, 2951]
    },
    'Strings': {
      keywords: ['String', 'Parentheses', 'Palindrome', 'Anagram', 'Substring', 'Prefix', 'Word', 'Character'],
      problems: [8, 14, 58, 125, 151, 205, 242, 344, 392, 409, 451, 680, 796, 1021, 1614, 1662, 1781, 1903, 2390, 2124]
    },
    'Binary Trees': {
      keywords: ['Tree', 'Inorder', 'Preorder', 'Postorder', 'Level Order', 'Depth', 'Diameter'],
      problems: [94, 100, 101, 102, 103, 104, 110, 144, 145, 199, 222, 226, 236, 513, 543, 951, 965, 114]
    },
    'Binary Search Trees': {
      keywords: ['BST', 'Binary Search Tree'],
      problems: [96, 98, 108, 109, 450, 700, 701]
    },
    'Linked Lists': {
      keywords: ['Linked List', 'Node'],
      problems: [2, 19, 21, 141, 142, 148, 160, 206, 234, 328, 2095]
    },
    'Dynamic Programming': {
      keywords: ['Subsequence', 'Subarray', 'Climbing', 'Robber', 'Coin'],
      problems: [70, 198, 300, 322, 509, 1143]
    },
    'Stack': {
      keywords: ['Parentheses', 'Calculator', 'Temperature', 'Collision', 'Greater Element'],
      problems: [20, 224, 456, 503, 735, 739, 1021, 1614, 2390]
    },
    'Hash Table': {
      keywords: ['Two Sum', 'Anagram', 'Duplicate', 'Frequency', 'Majority'],
      problems: [1, 128, 169, 205, 217, 219, 229, 242, 347, 451]
    },
    'Binary Search': {
      keywords: ['Binary Search', 'Search', 'Rotated', 'Sqrt', 'Koko'],
      problems: [33, 34, 35, 69, 81, 153, 162, 278, 540, 704, 875, 1752]
    },
    'Two Pointers': {
      keywords: ['Two', 'Palindrome', 'Container', 'Sort Colors'],
      problems: [11, 15, 26, 42, 75, 125, 167, 283, 344, 680]
    },
    'Greedy': {
      keywords: ['Jump', 'Cookies', 'Lemonade', 'Stock'],
      problems: [55, 121, 122, 455, 605, 860]
    },
    'Backtracking': {
      keywords: ['Combination', 'Permutation', 'Subset', 'Generate'],
      problems: [22, 39, 40, 46, 47, 78, 90, 216]
    },
    'Sorting': {
      keywords: ['Sort'],
      problems: [75, 148, 215, 378, 451, 912, 922, 905]
    },
    'Bit Manipulation': {
      keywords: ['Single', 'XOR', 'Bit'],
      problems: [136, 137, 260, 268, 371]
    },
    'Sliding Window': {
      keywords: ['Substring', 'Subarray', 'Window', 'Consecutive'],
      problems: [239, 904, 1004]
    },
    'Math': {
      keywords: ['Number', 'Integer', 'Fibonacci', 'Pow', 'Sqrt', 'Swap'],
      problems: [2, 7, 9, 29, 50, 66, 69, 202, 204, 371, 412, 509, 670]
    },
    'Heap': {
      keywords: ['Kth', 'Median', 'Top K', 'Largest'],
      problems: [215, 295, 347, 378, 1985]
    },
    'Graphs': {
      keywords: ['Graph', 'Province', 'Island', 'Ladder', 'Network'],
      problems: [127, 547]
    },
    'Design': {
      keywords: ['Design', 'System', 'History', 'TinyURL', 'Min Stack'],
      problems: [155, 535, 933, 1472, 1603, 2043]
    },
    'Matrix': {
      keywords: ['Matrix', 'Grid'],
      problems: [73]
    },
    'Database': {
      keywords: ['Salary', 'SQL'],
      problems: [176]
    },
    'JavaScript': {
      keywords: ['Hello World Function'],
      problems: [2667]
    }
  }

  const categorized = {}
  const questionsByTopic = {}

  // Initialize categories
  Object.keys(topicMap).forEach(topic => {
    categorized[topic] = {
      total: 0,
      easy: 0,
      medium: 0,
      hard: 0,
      questions: []
    }
  })

  // Tag alias map from LeetCode payload topicTags to our topic names
  const tagAlias = {
    'Array': 'Arrays',
    'String': 'Strings',
    'Binary Tree': 'Binary Trees',
    'Tree': 'Binary Trees',
    'Binary Search Tree': 'Binary Search Trees',
    'Linked List': 'Linked Lists',
    'Doubly-Linked List': 'Linked Lists',
    'Dynamic Programming': 'Dynamic Programming',
    'Stack': 'Stack',
    'Monotonic Stack': 'Stack',
    'Hash Table': 'Hash Table',
    'Binary Search': 'Binary Search',
    'Two Pointers': 'Two Pointers',
    'Greedy': 'Greedy',
    'Backtracking': 'Backtracking',
    'Sorting': 'Sorting',
    'Bit Manipulation': 'Bit Manipulation',
    'Sliding Window': 'Sliding Window',
    'Math': 'Math',
    'Heap (Priority Queue)': 'Heap'
  }

  // Categorize each question
  questions.forEach(q => {
    let assigned = false

    // First, try to match by problem ID
    for (const [topic, data] of Object.entries(topicMap)) {
      if (data.problems && data.problems.includes(q.problem_id)) {
        categorized[topic].total++
        categorized[topic][q.difficulty.toLowerCase()]++
        categorized[topic].questions.push(q)
        assigned = true
        break
      }
    }

    // Next, try matching by topicTags from LeetCode payload
    if (!assigned && Array.isArray(q.topicTags) && q.topicTags.length > 0) {
      for (const tag of q.topicTags) {
        const mapped = tagAlias[tag]
        if (mapped && categorized[mapped]) {
          categorized[mapped].total++
          categorized[mapped][q.difficulty.toLowerCase()]++
          categorized[mapped].questions.push(q)
          assigned = true
          break
        }
      }
    }

    // If not matched by ID, try matching by keywords in title
    if (!assigned) {
      for (const [topic, data] of Object.entries(topicMap)) {
        const titleLower = q.title.toLowerCase()
        const matchesKeyword = data.keywords.some(keyword => 
          titleLower.includes(keyword.toLowerCase())
        )
        
        if (matchesKeyword) {
          categorized[topic].total++
          categorized[topic][q.difficulty.toLowerCase()]++
          categorized[topic].questions.push(q)
          assigned = true
          break
        }
      }
    }

    // If still not assigned, put in "Other"
    if (!assigned) {
      if (!categorized['Other']) {
        categorized['Other'] = {
          total: 0,
          easy: 0,
          medium: 0,
          hard: 0,
          questions: []
        }
      }
      categorized['Other'].total++
      categorized['Other'][q.difficulty.toLowerCase()]++
      categorized['Other'].questions.push(q)
    }
  })

  // Remove empty categories
  Object.keys(categorized).forEach(topic => {
    if (categorized[topic].total === 0) {
      delete categorized[topic]
    }
  })

  return categorized
}

// Topic metadata with icons and colors
export const topicMetadata = {
  'Arrays': { icon: '📊', color: 'from-blue-500 to-cyan-500', bgColor: 'bg-blue-500/20' },
  'Strings': { icon: '📝', color: 'from-purple-500 to-pink-500', bgColor: 'bg-purple-500/20' },
  'Binary Trees': { icon: '🌳', color: 'from-green-500 to-emerald-500', bgColor: 'bg-green-500/20' },
  'Binary Search Trees': { icon: '🔍', color: 'from-teal-500 to-cyan-500', bgColor: 'bg-teal-500/20' },
  'Linked Lists': { icon: '⛓️', color: 'from-indigo-500 to-purple-500', bgColor: 'bg-indigo-500/20' },
  'Dynamic Programming': { icon: '🎯', color: 'from-orange-500 to-red-500', bgColor: 'bg-orange-500/20' },
  'Stack': { icon: '📚', color: 'from-yellow-500 to-orange-500', bgColor: 'bg-yellow-500/20' },
  'Hash Table': { icon: '🗂️', color: 'from-pink-500 to-rose-500', bgColor: 'bg-pink-500/20' },
  'Binary Search': { icon: '🔎', color: 'from-blue-500 to-indigo-500', bgColor: 'bg-blue-500/20' },
  'Two Pointers': { icon: '👉', color: 'from-cyan-500 to-blue-500', bgColor: 'bg-cyan-500/20' },
  'Greedy': { icon: '💰', color: 'from-green-500 to-teal-500', bgColor: 'bg-green-500/20' },
  'Backtracking': { icon: '🔙', color: 'from-red-500 to-pink-500', bgColor: 'bg-red-500/20' },
  'Sorting': { icon: '🔢', color: 'from-violet-500 to-purple-500', bgColor: 'bg-violet-500/20' },
  'Bit Manipulation': { icon: '⚡', color: 'from-yellow-500 to-amber-500', bgColor: 'bg-yellow-500/20' },
  'Sliding Window': { icon: '🪟', color: 'from-sky-500 to-blue-500', bgColor: 'bg-sky-500/20' },
  'Math': { icon: '➗', color: 'from-emerald-500 to-green-500', bgColor: 'bg-emerald-500/20' },
  'Heap': { icon: '⛰️', color: 'from-orange-500 to-yellow-500', bgColor: 'bg-orange-500/20' },
  'Graphs': { icon: '🕸️', color: 'from-indigo-500 to-blue-500', bgColor: 'bg-indigo-500/20' },
  'Design': { icon: '🛠️', color: 'from-slate-500 to-zinc-600', bgColor: 'bg-slate-500/20' },
  'Matrix': { icon: '🔲', color: 'from-cyan-500 to-teal-500', bgColor: 'bg-cyan-500/20' },
  'Database': { icon: '🗄️', color: 'from-amber-500 to-orange-500', bgColor: 'bg-amber-500/20' },
  'JavaScript': { icon: '🟨', color: 'from-yellow-400 to-amber-500', bgColor: 'bg-yellow-400/20' },
  'Other': { icon: '📦', color: 'from-gray-500 to-slate-500', bgColor: 'bg-gray-500/20' }
}

