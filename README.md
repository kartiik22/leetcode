# 🚀 LeetCode Progress Tracker

A beautiful, full-featured React dashboard to visualize and track your LeetCode problem-solving journey with **Light/Dark Mode** support and smooth animations!

## ✨ Features

- **🎨 Light/Dark Theme Toggle**: Beautiful theme switching with animated sun/moon icon transition
- **✍️ Premium Fonts**: Inter and Poppins fonts for a modern, professional look
- **🎭 Smooth Animations**: Framer Motion powered animations throughout the app
- **📊 Comprehensive Dashboard**: View total problems solved, difficulty breakdown, language distribution, and recent activity
- **📅 Calendar Heatmap**: GitHub-style calendar showing your daily coding activity across all years (2024-present)
- **📈 Year-wise Statistics**: Detailed year-over-year comparison with growth trends and monthly breakdowns
- **🏆 Milestones & Achievements**: Track your progress with unlocked achievements and upcoming goals
- **🔍 Questions List**: Searchable and filterable list of all solved problems with detailed information
- **💫 Responsive Design**: Works beautifully on desktop, tablet, and mobile devices

## 🛠️ Tech Stack

- **React 18** - Modern UI library
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling with dark mode support
- **Framer Motion** - Smooth, production-ready animations
- **Recharts** - Beautiful, customizable charts
- **React Calendar Heatmap** - GitHub-style contribution calendar
- **Lucide React** - Beautiful icon library
- **Date-fns** - Modern date utility library

## 🚀 Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```
   
   Then open [http://localhost:5173](http://localhost:5173) in your browser

3. **Build for production:**
   ```bash
   npm run build
   ```

4. **Preview production build:**
   ```bash
   npm run preview
   ```

## 🎨 Theme Features

### Dark Mode (Default)
- Pure black background with deep blue gradients
- High contrast for better readability at night
- Purple and blue accent colors
- Smooth transitions between themes

### Light Mode
- Clean white and light gray backgrounds
- Darker text for optimal readability
- Maintains all the visual hierarchy
- Professional, modern appearance

### Toggle Animation
- Animated sun/moon icon rotation
- Smooth color transitions across all components
- Persists your preference in localStorage
- Instant visual feedback

## 📁 Project Structure

```
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx      # Main dashboard with stats
│   │   ├── CalendarView.jsx   # Calendar heatmap view
│   │   ├── YearlyStats.jsx    # Year-wise statistics
│   │   ├── Milestones.jsx     # Achievements & milestones
│   │   ├── QuestionsList.jsx  # Searchable questions list
│   │   ├── Header.jsx         # App header with theme toggle
│   │   └── ThemeToggle.jsx    # Theme switcher component
│   ├── context/
│   │   └── ThemeContext.jsx   # Theme state management
│   ├── App.jsx                # Main app component
│   ├── main.jsx               # App entry point
│   └── index.css              # Global styles & theme variables
├── questions_solved.json      # Your LeetCode data
└── package.json
```

## 🎯 Features Breakdown

### Dashboard Tab
- Total problems solved with difficulty breakdown
- Animated stat cards with hover effects
- Pie chart for difficulty distribution
- Bar chart for languages used
- Line chart showing recent activity (last 30 days)
- Quick stats cards for active days, average per day, and best streak

### Calendar Tab
- Year-wise GitHub-style heatmap showing daily activity
- Monthly breakdown for each year
- Color-coded intensity based on questions solved per day
- Hover tooltips showing exact counts
- Smooth animations on load

### Yearly Tab
- Year-over-year comparison charts
- Stacked bar chart showing difficulty distribution per year
- Progress trend area chart
- Detailed breakdown cards for each year with progress bars
- Animated transitions

### Milestones Tab
- Achievement cards for unlocked milestones with gradient borders
- Progress tracking for upcoming goals with animated progress bars
- Journey highlights summary
- Categories: Total, Difficulty, Consistency, Diversity, Longevity, Productivity
- Hover effects and smooth animations

### Questions Tab
- Searchable list of all problems in real-time
- Filter by difficulty with dropdown
- Sort by date, difficulty, or problem ID
- Detailed cards showing runtime, memory, language, and status
- Staggered animation on load for visual appeal

## 🎨 Customization

### Theme Colors
Edit `tailwind.config.js` to customize colors:
```javascript
colors: {
  'leetcode-easy': '#00b8a3',
  'leetcode-medium': '#ffc01e',
  'leetcode-hard': '#ef4743',
}
```

### Fonts
Fonts are loaded from Google Fonts in `index.html`:
- **Inter**: Main UI font (300-900 weights)
- **Poppins**: Headings and display text (400-900 weights)

### Global Styles
Modify `src/index.css` for:
- Theme transitions
- Scrollbar styling (separate for light/dark)
- Calendar heatmap colors
- Custom animations

### Animation Timing
Adjust Framer Motion transitions in individual components:
```javascript
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3, delay: 0.1 }}
>
```

## 📊 Data Format

The app reads from `questions_solved.json` with the following structure:

```json
[
  {
    "problem_id": 860,
    "title": "Lemonade Change",
    "difficulty": "Easy",
    "status": "Accepted",
    "language": "Java",
    "runtime": "2 ms",
    "memory": "55.8 MB",
    "date": "2025.09.15"
  }
]
```

## 🎯 Keyboard Shortcuts

- Switch between tabs with number keys (planned feature)
- Press `T` to toggle theme (planned feature)
- Press `/` to focus search in Questions tab (planned feature)

## 📈 Performance

- **Fast Initial Load**: Vite's optimized bundling
- **Smooth 60fps Animations**: Hardware-accelerated with Framer Motion
- **Optimized Re-renders**: React.memo and useMemo throughout
- **Lazy Loading**: Components load only when needed
- **Small Bundle Size**: Tree-shaking removes unused code

## 🌐 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📝 License

MIT

---

**Built with ❤️ for tracking your coding journey!**

Enjoy the beautiful animations and seamless theme switching! 🎨✨
