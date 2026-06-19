import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, Map, Code2, Trophy, ListTodo, Timer, 
  Award, UserCircle, BarChart3, Download, LogOut, CheckCircle2, 
  Circle, Play, Pause, RotateCcw, ChevronDown, ChevronRight, 
  Plus, Briefcase
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar 
} from 'recharts';

// --- CONSTANTS & DATA ---
const ROADMAP_DATA = [
  { category: '1. Programming Foundations', topics: ['Python Basics', 'OOP', 'Collections', 'Exception Handling', 'File Handling'] },
  { category: '2. Complexity Analysis', topics: ['Big O', 'Theta', 'Omega', 'Amortized Analysis'] },
  { category: '3. Arrays', topics: ['Traversal', 'Prefix Sum', 'Difference Array', 'Sliding Window', 'Two Pointers', 'Kadane', 'Binary Search on Answer', '2D Arrays'] },
  { category: '4. Strings', topics: ['Hashing', 'Palindrome', 'KMP', 'Rabin Karp', 'Z Algorithm', 'Rolling Hash'] },
  { category: '5. Linked Lists', topics: ['Singly', 'Doubly', 'Reverse', 'Cycle Detection', 'Merge'] },
  { category: '6. Stack', topics: ['Monotonic Stack', 'Expression Evaluation', 'Next Greater Element'] },
  { category: '7. Queue', topics: ['Deque', 'Circular Queue', 'Monotonic Queue'] },
  { category: '8. Trees', topics: ['Traversals', 'BST', 'LCA', 'Diameter', 'Balanced Trees', 'Segment Tree', 'Fenwick Tree'] },
  { category: '9. Heap', topics: ['Min Heap', 'Max Heap', 'Top K', 'Median Stream'] },
  { category: '10. Graphs', topics: ['BFS', 'DFS', 'Topological Sort', 'Union Find', 'Dijkstra', 'Bellman Ford', 'Floyd Warshall', 'Prim', 'Kruskal', 'SCC', 'Bridges', 'Articulation Points'] },
  { category: '11. Greedy', topics: ['Intervals', 'Scheduling', 'Greedy Proofs'] },
  { category: '12. Backtracking', topics: ['Subsets', 'Permutations', 'N Queens', 'Sudoku'] },
  { category: '13. Dynamic Programming', topics: ['Memoization', 'Tabulation', 'Knapsack', 'LCS', 'LIS', 'Tree DP', 'Digit DP', 'Bitmask DP'] },
  { category: '14. Advanced', topics: ['Trie', 'Sparse Table', 'Suffix Array', 'Heavy Light Decomposition'] }
];
// --- AUTOMATED CONTEST GENERATOR (June 2026 to June 2028) ---
const generateContests = () => {
  const schedule = { leetcode: [], codeforces: [], codechef: [] };
  
  // Start from roughly today (June 19, 2026)
  const startDate = new Date('2026-06-19T00:00:00Z');
  const endDate = new Date('2028-06-30T00:00:00Z');
  
  // Starting IDs based on current real-world approximations for June 2026
  let lcWeekly = 403; 
  let lcBiweekly = 133;
  let ccStarters = 140;
  let cfRound = 955;

  let currentLcWeeklyDate = new Date('2026-06-21T00:00:00Z'); // Sunday
  let currentLcBiweeklyDate = new Date('2026-06-20T00:00:00Z'); // Saturday
  let currentCcDate = new Date('2026-06-24T00:00:00Z'); // Wednesday
  let currentCfDate = new Date('2026-06-23T00:00:00Z'); // Tuesday (Approximate)

  const formatDate = (date) => date.toISOString().split('T')[0];

  while (currentLcWeeklyDate <= endDate) {
    // LeetCode Weekly (Every Sunday)
    schedule.leetcode.push({ id: `lc-w-${lcWeekly}`, name: `Weekly Contest ${lcWeekly}`, date: formatDate(currentLcWeeklyDate) });
    lcWeekly++;
    currentLcWeeklyDate.setDate(currentLcWeeklyDate.getDate() + 7);

    // LeetCode Biweekly (Every other Saturday)
    if (lcWeekly % 2 !== 0) { // Simple toggle to do it every 14 days
      schedule.leetcode.push({ id: `lc-b-${lcBiweekly}`, name: `Biweekly Contest ${lcBiweekly}`, date: formatDate(currentLcBiweeklyDate) });
      lcBiweekly++;
      currentLcBiweeklyDate.setDate(currentLcBiweeklyDate.getDate() + 14);
    }

    // CodeChef Starters (Every Wednesday)
    schedule.codechef.push({ id: `cc-${ccStarters}`, name: `Starters ${ccStarters}`, date: formatDate(currentCcDate) });
    ccStarters++;
    currentCcDate.setDate(currentCcDate.getDate() + 7);

    // Codeforces (Placeholder: ~1 per week)
    schedule.codeforces.push({ id: `cf-${cfRound}`, name: `Round ${cfRound} (Div. 2/3)`, date: formatDate(currentCfDate) });
    cfRound++;
    currentCfDate.setDate(currentCfDate.getDate() + 7);
  }

  // Sort them so the closest dates are at the top
  Object.keys(schedule).forEach(key => {
    schedule[key].sort((a, b) => new Date(a.date) - new Date(b.date));
  });

  return schedule;
};

const AUTOMATED_SCHEDULE = generateContests();
const BLIND_75 = ["Two Sum", "Best Time to Buy and Sell Stock", "Contains Duplicate", "Product of Array Except Self", "Maximum Subarray", "Maximum Product Subarray", "Find Minimum in Rotated Sorted Array", "Search in Rotated Sorted Array", "3Sum", "Container With Most Water", "Sum of Two Integers", "Number of 1 Bits", "Counting Bits", "Missing Number", "Reverse Bits"];
const TOP_INTERVIEW_150 = ["Merge Sorted Array", "Remove Element", "Remove Duplicates from Sorted Array", "Majority Element", "Rotate Array", "Best Time to Buy and Sell Stock II", "Jump Game", "Jump Game II", "H-Index", "Insert Delete GetRandom O(1)"];

const DEFAULT_USER_DATA = {
  roadmapProgress: {},
  problems: [],
  contests: { 
    leetcode: { rating: 0, attended: 0, topPercent: 0 }, 
    codeforces: { rating: 0, maxRating: 0, title: 'Newbie' }, 
    codechef: { rating: 0, stars: 1 } 
  },
  contestChecklist: { leetcode: {}, codeforces: {}, codechef: {} },
  faangLists: { blind75: {}, top150: {} },
  studySessions: [],
  profile: { name: 'Anonymous Coder', targetCompany: 'Google', gradYear: '2025', github: '', linkedin: '' }
};

const UPCOMING_CONTESTS = {
  leetcode: [
    { id: 'lc-w400', name: 'Weekly Contest 400', date: 'June 21, 2026' },
    { id: 'lc-b133', name: 'Biweekly Contest 133', date: 'June 27, 2026' },
    { id: 'lc-w401', name: 'Weekly Contest 401', date: 'June 28, 2026' },
    { id: 'lc-w402', name: 'Weekly Contest 402', date: 'July 5, 2026' },
    { id: 'lc-b134', name: 'Biweekly Contest 134', date: 'July 11, 2026' },
  ],
  codeforces: [
    { id: 'cf-955', name: 'Round 955 (Div. 2)', date: 'June 23, 2026' },
    { id: 'cf-956', name: 'Round 956 (Div. 1 + 2)', date: 'June 26, 2026' },
    { id: 'cf-edu167', name: 'Educational Round 167', date: 'July 2, 2026' },
    { id: 'cf-957', name: 'Round 957 (Div. 3)', date: 'July 7, 2026' },
    { id: 'cf-958', name: 'Round 958 (Div. 2)', date: 'July 14, 2026' },
  ],
  codechef: [
    { id: 'cc-140', name: 'Starters 140', date: 'June 24, 2026' },
    { id: 'cc-141', name: 'Starters 141', date: 'July 1, 2026' },
    { id: 'cc-142', name: 'Starters 142', date: 'July 8, 2026' },
    { id: 'cc-143', name: 'Starters 143', date: 'July 15, 2026' },
    { id: 'cc-144', name: 'Starters 144', date: 'July 22, 2026' },
  ]
};


// --- HELPER COMPONENTS ---
const Card = ({ children, className = '' }) => (
  <div className={`bg-slate-900/60 backdrop-blur border border-slate-800 rounded-xl p-6 shadow-xl shadow-black/50 ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className = '', ...props }) => {
  const baseStyle = "flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 active:scale-95";
  const variants = {
    primary: "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white shadow-lg shadow-purple-900/20",
    secondary: "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700",
    danger: "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20",
  };
  return (
    <button onClick={onClick} className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// --- MAIN APPLICATION ---
export default function App() {
  const [userData, setUserData] = useState(DEFAULT_USER_DATA);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('landing');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const savedData = localStorage.getItem('myDsaTrackerData');
    const loginState = localStorage.getItem('myDsaTrackerLogin');
    
    if (savedData) {
      setUserData(JSON.parse(savedData));
    }
    if (loginState === 'true') {
      setIsLoggedIn(true);
      setActiveTab('dashboard');
    }
    setLoading(false);
  }, []);

  const updateData = (updates) => {
    const newData = { ...userData, ...updates };
    setUserData(newData);
    localStorage.setItem('myDsaTrackerData', JSON.stringify(newData));
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
    setActiveTab('dashboard');
    localStorage.setItem('myDsaTrackerLogin', 'true');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveTab('landing');
    localStorage.setItem('myDsaTrackerLogin', 'false');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-300 font-sans selection:bg-purple-500/30 overflow-hidden flex">
      {activeTab === 'landing' ? (
        <LandingPage onEnter={handleLogin} />
      ) : (
        <>
          <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />
          <main className="flex-1 h-screen overflow-y-auto overflow-x-hidden relative">
            <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-br from-purple-900/20 via-slate-900 to-transparent -z-10 blur-3xl pointer-events-none" />
            <div className="p-8 max-w-7xl mx-auto pb-24">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab === 'dashboard' && <Dashboard userData={userData} />}
                  {activeTab === 'roadmap' && <Roadmap userData={userData} updateData={updateData} />}
                  {activeTab === 'problems' && <ProblemTracker userData={userData} updateData={updateData} />}
                  {activeTab === 'contests' && <ContestTracker userData={userData} updateData={updateData} />}
                  {activeTab === 'faang' && <FaangPrep userData={userData} updateData={updateData} />}
                  {activeTab === 'study' && <StudyTimer userData={userData} updateData={updateData} />}
                  {activeTab === 'analytics' && <Analytics userData={userData} />}
                  {activeTab === 'achievements' && <Achievements userData={userData} />}
                  {activeTab === 'profile' && <Profile userData={userData} updateData={updateData} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </>
      )}
    </div>
  );
}

function LandingPage({ onEnter }) {
  return (
    <div className="w-full h-screen relative flex items-center justify-center overflow-hidden bg-slate-950">
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-slate-800/30 font-mono text-4xl select-none"
            initial={{ y: "110vh", x: Math.random() * 100 + "vw", opacity: Math.random() * 0.5 }}
            animate={{ y: "-10vh", rotate: Math.random() * 360 }}
            transition={{ duration: 10 + Math.random() * 10, repeat: Infinity, ease: "linear" }}
          >
            {['{}', '</>', '[]', '()', '=>'][Math.floor(Math.random() * 5)]}
          </motion.div>
        ))}
      </div>
      
      <div className="relative z-10 text-center max-w-3xl px-6">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }}>
          <h1 className="text-6xl md:text-8xl font-black mb-4 tracking-tighter bg-gradient-to-r from-blue-400 via-purple-500 to-indigo-400 bg-clip-text text-transparent">
            MY DSA TRACKER
          </h1>
          <h2 className="text-2xl md:text-3xl font-semibold text-slate-300 mb-8 tracking-wide">
            My Road to FAANG
          </h2>
          <p className="text-lg md:text-xl text-slate-400 italic mb-12 border-l-4 border-purple-500 pl-4 py-2 inline-block">
            "Small daily improvements become extraordinary results."
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={onEnter} className="text-lg px-8 py-4">
              Enter Dashboard <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function Sidebar({ activeTab, setActiveTab, onLogout }) {
  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'roadmap', icon: Map, label: 'DSA Roadmap' },
    { id: 'problems', icon: Code2, label: 'Problem Tracker' },
    { id: 'contests', icon: Trophy, label: 'Contest Tracker' },
    { id: 'faang', icon: ListTodo, label: 'FAANG Prep' },
    { id: 'study', icon: Timer, label: 'Study Session' },
    { id: 'achievements', icon: Award, label: 'Achievements' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
    { id: 'profile', icon: UserCircle, label: 'Profile' },
  ];

  return (
    <div className="w-64 bg-slate-900/50 backdrop-blur-md border-r border-slate-800 flex flex-col h-screen">
      <div className="p-6">
        <h1 className="text-xl font-black bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">ROAD TO FAANG</h1>
      </div>
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === item.id 
                  ? 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-purple-300 border border-purple-500/30' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <IconComponent className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>
      <div className="p-4 border-t border-slate-800">
        <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors">
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}

function Dashboard({ userData }) {
  const totalTopics = ROADMAP_DATA.reduce((acc, cat) => acc + cat.topics.length, 0);
  const completedTopics = Object.values(userData.roadmapProgress).filter(Boolean).length;
  const progressPercent = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);
  
  const totalHours = userData.studySessions.reduce((acc, curr) => acc + (curr.duration || 0), 0) / 3600;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white">Welcome back, {userData.profile.name.split(' ')[0]}</h2>
          <p className="text-slate-400 mt-1">Target: {userData.profile.targetCompany} • Class of {userData.profile.gradYear}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-400 uppercase tracking-wider font-semibold">Total Progress</p>
          <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
            {progressPercent}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Problems Solved" value={userData.problems.length} icon={Code2} color="blue" />
        <StatCard title="Topics Mastered" value={`${completedTopics}/${totalTopics}`} icon={Map} color="purple" />
        <StatCard title="Hours Studied" value={totalHours.toFixed(1)} icon={Timer} color="indigo" />
        <StatCard title="Current Streak" value="3 Days" icon={Award} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-2">
          <h3 className="text-xl font-bold mb-6 text-white">Recent Study Activity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userData.studySessions.slice(-7).map((s, i) => ({ name: `Session ${i+1}`, mins: s.duration / 60 }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                <Line type="monotone" dataKey="mins" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <h3 className="text-xl font-bold mb-4 text-white">Next Up</h3>
          <div className="space-y-4">
            {ROADMAP_DATA.map(cat => cat.topics).flat().filter(t => !userData.roadmapProgress[t]).slice(0, 5).map((topic, i) => (
              <div key={i} className="flex items-center gap-3 text-slate-300 bg-slate-800/50 p-3 rounded-lg">
                <Circle className="w-5 h-5 text-slate-500" />
                <span>{topic}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const colors = {
    blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    indigo: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    green: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  };
  return (
    <Card className="flex items-center gap-4">
      <div className={`p-4 rounded-xl border ${colors[color]}`}>
        <Icon className="w-8 h-8" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-400">{title}</p>
        <p className="text-2xl font-bold text-white">{value}</p>
      </div>
    </Card>
  );
}

function Roadmap({ userData, updateData }) {
  const [expandedCats, setExpandedCats] = useState({});

  const toggleCat = (cat) => setExpandedCats(prev => ({ ...prev, [cat]: !prev[cat] }));
  const toggleTopic = (topic) => {
    updateData({ roadmapProgress: { ...userData.roadmapProgress, [topic]: !userData.roadmapProgress[topic] } });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="mb-8 text-center">
        <h2 className="text-4xl font-black text-white mb-2">Master Data Structures</h2>
        <p className="text-slate-400">Track your progress through the complete CS curriculum.</p>
      </div>

      {ROADMAP_DATA.map((category, i) => {
        const catProgress = category.topics.filter(t => userData.roadmapProgress[t]).length;
        const isComplete = catProgress === category.topics.length;
        const isExpanded = expandedCats[category.category];

        return (
          <Card key={i} className={`transition-all duration-300 ${isComplete ? 'border-emerald-500/30 bg-emerald-900/10' : ''}`}>
            <button onClick={() => toggleCat(category.category)} className="w-full flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`p-2 rounded-lg ${isComplete ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                  {isComplete ? <CheckCircle2 className="w-6 h-6" /> : <Map className="w-6 h-6" />}
                </div>
                <h3 className="text-xl font-bold text-white text-left">{category.category}</h3>
              </div>
              <div className="flex items-center gap-4 text-slate-400">
                <span className="font-mono text-sm">{catProgress} / {category.topics.length}</span>
                {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
              </div>
            </button>

            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-slate-800">
                    {category.topics.map((topic, j) => {
                      const isChecked = !!userData.roadmapProgress[topic];
                      return (
                        <button
                          key={j}
                          onClick={() => toggleTopic(topic)}
                          className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
                            isChecked ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-slate-800/50 border-slate-700/50 text-slate-300 hover:bg-slate-700'
                          }`}
                        >
                          {isChecked ? <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-500" /> : <Circle className="w-5 h-5 flex-shrink-0 text-slate-500" />}
                          <span className="font-medium">{topic}</span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        );
      })}
    </div>
  );
}

function ProblemTracker({ userData, updateData }) {
  const [newProblem, setNewProblem] = useState({ name: '', platform: 'LeetCode', difficulty: 'Medium', notes: '' });

  const addProblem = (e) => {
    e.preventDefault();
    if (!newProblem.name) return;
    const problem = { ...newProblem, id: Date.now(), date: new Date().toISOString().split('T')[0] };
    updateData({ problems: [problem, ...userData.problems] });
    setNewProblem({ name: '', platform: 'LeetCode', difficulty: 'Medium', notes: '' });
  };

  const getDifficultyColor = (diff) => {
    if (diff === 'Easy') return 'text-emerald-400 bg-emerald-400/10';
    if (diff === 'Medium') return 'text-yellow-400 bg-yellow-400/10';
    return 'text-red-400 bg-red-400/10';
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white">Problem Tracker</h2>
      
      <Card>
        <form onSubmit={addProblem} className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm text-slate-400 mb-1">Problem Name</label>
            <input 
              type="text" value={newProblem.name} onChange={e => setNewProblem({...newProblem, name: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500" placeholder="e.g. Two Sum"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Platform</label>
            <select 
              value={newProblem.platform} onChange={e => setNewProblem({...newProblem, platform: e.target.value})}
              className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
            >
              {['LeetCode', 'Codeforces', 'CodeChef', 'AtCoder', 'HackerRank'].map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1">Difficulty</label>
            <select 
              value={newProblem.difficulty} onChange={e => setNewProblem({...newProblem, difficulty: e.target.value})}
              className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
            >
              <option>Easy</option><option>Medium</option><option>Hard</option>
            </select>
          </div>
          <Button type="submit"><Plus className="w-5 h-5" /> Add Problem</Button>
        </form>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="pb-3 px-4 font-medium">Date</th>
              <th className="pb-3 px-4 font-medium">Problem</th>
              <th className="pb-3 px-4 font-medium">Platform</th>
              <th className="pb-3 px-4 font-medium">Difficulty</th>
            </tr>
          </thead>
          <tbody>
            {userData.problems.map((p) => (
              <tr key={p.id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                <td className="py-4 px-4 text-slate-400 text-sm whitespace-nowrap">{p.date}</td>
                <td className="py-4 px-4 font-medium text-slate-200">{p.name}</td>
                <td className="py-4 px-4 text-slate-400">{p.platform}</td>
                <td className="py-4 px-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(p.difficulty)}`}>
                    {p.difficulty}
                  </span>
                </td>
              </tr>
            ))}
            {userData.problems.length === 0 && (
              <tr><td colSpan="4" className="py-8 text-center text-slate-500">No problems tracked yet.</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function ContestTracker({ userData, updateData }) {
  const [lcData, setLcData] = useState(userData.contests?.leetcode || { rating: 0, attended: 0, topPercent: 0 });
  const [cfData, setCfData] = useState(userData.contests?.codeforces || { rating: 0, maxRating: 0, title: 'Newbie' });
  const [ccData, setCcData] = useState(userData.contests?.codechef || { rating: 0, stars: 1 });

  const handleSaveStats = () => {
    updateData({ 
      contests: { leetcode: lcData, codeforces: cfData, codechef: ccData } 
    });
    alert("Stats updated successfully!");
  };

  // Safe fallback for the checkmarks memory
  const checklist = userData.contestChecklist || { leetcode: {}, codeforces: {}, codechef: {} };

  const toggleContest = (platform, contestId) => {
    const platformCheckmarks = checklist[platform] || {};
    
    updateData({
      contestChecklist: {
        ...checklist,
        [platform]: { ...platformCheckmarks, [contestId]: !platformCheckmarks[contestId] }
      }
    });
  };

  const renderChecklist = (platformName, platformKey, colorClass) => {
    const dataArray = AUTOMATED_SCHEDULE[platformKey] || [];
    
    return (
      <Card className="mt-6 border-slate-800 flex flex-col h-[500px]">
        <h4 className={`text-lg font-bold mb-2 ${colorClass}`}>{platformName} Schedule</h4>
        <p className="text-xs text-slate-500 mb-4 pb-2 border-b border-slate-800">Auto-generated through June 2028</p>
        
        <div className="space-y-3 overflow-y-auto pr-2 flex-1 scrollbar-thin scrollbar-thumb-slate-700">
          {dataArray.map((contest) => {
            const isChecked = !!checklist[platformKey]?.[contest.id];
            
            return (
              <button
                key={contest.id}
                onClick={() => toggleContest(platformKey, contest.id)}
                className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${
                  isChecked 
                    ? `bg-emerald-500/10 border-emerald-500/30 text-emerald-300 opacity-60 hover:opacity-100` 
                    : `bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800`
                }`}
              >
                <div className="flex items-center gap-3">
                  {isChecked ? <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-500" /> : <Circle className="w-5 h-5 flex-shrink-0 text-slate-500" />}
                  <span className="font-medium text-left text-sm">{contest.name}</span>
                </div>
                <span className={`text-xs font-mono whitespace-nowrap ${isChecked ? 'text-emerald-500/70' : 'text-slate-500'}`}>
                  {contest.date}
                </span>
              </button>
            )
          })}
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
       <div className="flex justify-between items-center">
         <h2 className="text-3xl font-bold text-white">Contest Profiles</h2>
         <Button onClick={handleSaveStats} variant="primary">Save Stats</Button>
       </div>

       {/* Top Row: The Stats Cards */}
       <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="border-orange-500/20">
            <h3 className="text-xl font-bold text-orange-400 mb-4">LeetCode</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Current Rating</label>
                <input type="number" value={lcData.rating} onChange={e => setLcData({...lcData, rating: Number(e.target.value)})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Contests Attended</label>
                <input type="number" value={lcData.attended} onChange={e => setLcData({...lcData, attended: Number(e.target.value)})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Global Top %</label>
                <input type="number" value={lcData.topPercent} onChange={e => setLcData({...lcData, topPercent: Number(e.target.value)})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
              </div>
            </div>
          </Card>
          
          <Card className="border-blue-500/20">
            <h3 className="text-xl font-bold text-blue-400 mb-4">Codeforces</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Current Rating</label>
                <input type="number" value={cfData.rating} onChange={e => setCfData({...cfData, rating: Number(e.target.value)})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Max Rating</label>
                <input type="number" value={cfData.maxRating} onChange={e => setCfData({...cfData, maxRating: Number(e.target.value)})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Current Title</label>
                <select value={cfData.title} onChange={e => setCfData({...cfData, title: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-blue-500">
                  <option>Newbie</option><option>Pupil</option><option>Specialist</option><option>Expert</option><option>Candidate Master</option><option>Master</option>
                </select>
              </div>
            </div>
          </Card>

          <Card className="border-amber-700/20">
            <h3 className="text-xl font-bold text-amber-600 mb-4">CodeChef</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Current Rating</label>
                <input type="number" value={ccData.rating} onChange={e => setCcData({...ccData, rating: Number(e.target.value)})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500" />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Stars</label>
                <select value={ccData.stars} onChange={e => setCcData({...ccData, stars: Number(e.target.value)})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500">
                  {[1,2,3,4,5,6,7].map(star => <option key={star} value={star}>{star} Star</option>)}
                </select>
              </div>
              <div className="pt-4 flex justify-between items-center border-t border-slate-800 mt-4">
                <span className="text-slate-400">Current Badge</span>
                <span className="font-mono text-xl text-white tracking-widest">
                  {'★'.repeat(ccData.stars)}
                </span>
              </div>
            </div>
          </Card>
       </div>

       {/* Bottom Section: The Checklists */}
       <div className="border-t border-slate-800 pt-8 mt-2">
         <div>
            <h3 className="text-2xl font-bold text-white mb-1">Master Schedule</h3>
            <p className="text-slate-400 text-sm">Stay consistent. Every contest brings you closer to your goal.</p>
         </div>

         <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
           {renderChecklist("LeetCode", "leetcode", "text-orange-400")}
           {renderChecklist("Codeforces", "codeforces", "text-blue-400")}
           {renderChecklist("CodeChef", "codechef", "text-amber-600")}
         </div>
       </div>

    </div>
  );
}

function FaangPrep({ userData, updateData }) {
  const toggleProblem = (list, problem) => {
    updateData({ 
      faangLists: { 
        ...userData.faangLists, 
        [list]: { 
          ...userData.faangLists[list], 
          [problem]: !userData.faangLists[list]?.[problem] 
        } 
      } 
    });
  };

  const renderList = (title, items, listKey) => {
    const completed = items.filter(i => userData.faangLists[listKey]?.[i]).length;
    return (
      <Card className="mb-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-white">{title}</h3>
          <span className="text-purple-400 font-mono bg-purple-500/10 px-3 py-1 rounded-full">
            {completed} / {items.length}
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {items.map((prob, i) => {
            const isChecked = !!userData.faangLists[listKey]?.[prob];
            return (
              <button
                key={i}
                onClick={() => toggleProblem(listKey, prob)}
                className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-colors ${
                  isChecked ? 'bg-purple-500/10 border-purple-500/30 text-purple-300' : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {isChecked ? <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-purple-500" /> : <Circle className="w-5 h-5 flex-shrink-0 text-slate-500" />}
                <span className="font-medium truncate">{prob}</span>
              </button>
            )
          })}
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white mb-6">Standard Interview Lists</h2>
      {renderList("Blind 75 (Top 15)", BLIND_75, 'blind75')}
      {renderList("Top Interview 150 (Subset)", TOP_INTERVIEW_150, 'top150')}
    </div>
  );
}

function StudyTimer({ userData, updateData }) {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [topic, setTopic] = useState('General DSA');

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      const session = { date: new Date().toISOString().split('T')[0], duration: 25 * 60, topic, id: Date.now() };
      updateData({ studySessions: [...userData.studySessions, session] });
      alert("Pomodoro Complete! Session logged.");
      setTimeLeft(25 * 60);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const secs = (timeLeft % 60).toString().padStart(2, '0');

  return (
    <div className="max-w-2xl mx-auto text-center space-y-8 mt-12">
      <h2 className="text-4xl font-bold text-white mb-2">Deep Work Zone</h2>
      <p className="text-slate-400">Focus on understanding, not just solving.</p>
      
      <Card className="py-16 relative overflow-hidden">
        {isActive && <motion.div className="absolute inset-0 bg-purple-500/5" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 2 }} />}
        <div className="text-8xl md:text-9xl font-black font-mono tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-500 relative z-10">
          {mins}:{secs}
        </div>
      </Card>

      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <input 
          type="text" value={topic} onChange={e => setTopic(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 w-64" placeholder="What are you studying?"
        />
        <Button onClick={() => setIsActive(!isActive)} variant={isActive ? 'danger' : 'primary'} className="px-8 py-3 text-lg">
          {isActive ? <><Pause className="w-5 h-5"/> Pause</> : <><Play className="w-5 h-5"/> Start Focus</>}
        </Button>
        <Button onClick={() => { setIsActive(false); setTimeLeft(25 * 60); }} variant="secondary" className="px-6 py-3 text-lg">
          <RotateCcw className="w-5 h-5" />
        </Button>
      </div>

      <div className="mt-12 text-left">
        <h3 className="text-xl font-bold text-white mb-4">Recent Sessions</h3>
        <div className="space-y-3">
          {userData.studySessions.slice(-5).reverse().map(s => (
            <div key={s.id} className="flex justify-between items-center bg-slate-900 p-4 rounded-lg border border-slate-800">
              <div>
                <p className="font-semibold text-slate-200">{s.topic}</p>
                <p className="text-sm text-slate-500">{s.date}</p>
              </div>
              <span className="text-purple-400 font-mono">{Math.round(s.duration / 60)} mins</span>
            </div>
          ))}
          {userData.studySessions.length === 0 && <p className="text-slate-500">No sessions logged yet.</p>}
        </div>
      </div>
    </div>
  );
}

// Custom Icons to bypass import issues
const Flame = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>;
const GithubIcon = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3-.3 6-1.5 6-6.5a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 5 3 6.2 6 6.5a4.8 4.8 0 0 0-1 3.2v4"/><path d="M9 18c-4.5 1.5-5-2.5-7-3"/></svg>;

function Achievements({ userData }) {
  const problemsSolved = userData.problems.length;
  const badges = [
    { title: "First Blood", desc: "Solve 1 problem", req: 1, icon: Code2, color: "text-blue-400 bg-blue-500/10 border-blue-500/30" },
    { title: "Warming Up", desc: "Solve 50 problems", req: 50, icon: Flame, color: "text-orange-400 bg-orange-500/10 border-orange-500/30" },
    { title: "Centurion", desc: "Solve 100 problems", req: 100, icon: Trophy, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30" },
    { title: "Graph Master", desc: "Master Graph topic", req: userData.roadmapProgress['BFS'] ? 1 : 2, icon: Map, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" },
    { title: "Grinder", desc: "10 Study Sessions", req: 10, current: userData.studySessions.length, icon: Timer, color: "text-purple-400 bg-purple-500/10 border-purple-500/30" },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-white mb-6">Hall of Fame</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {badges.map((b, i) => {
          const val = b.current !== undefined ? b.current : problemsSolved;
          const unlocked = val >= b.req;
          const Icon = b.icon;
          return (
            <Card key={i} className={`relative overflow-hidden ${unlocked ? b.color : 'opacity-50 grayscale'}`}>
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-full bg-slate-950/50 ${unlocked ? '' : 'text-slate-500'}`}>
                  <Icon className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">{b.title}</h3>
                  <p className="text-sm text-slate-400 mb-2">{b.desc}</p>
                  <div className="w-full bg-slate-950/50 rounded-full h-2">
                    <div className="bg-current h-2 rounded-full transition-all" style={{ width: `${Math.min(100, (val / b.req) * 100)}%` }} />
                  </div>
                </div>
              </div>
              {unlocked && <div className="absolute -right-4 -bottom-4 opacity-10"><Icon className="w-32 h-32" /></div>}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Analytics({ userData }) {
  const difficultyData = useMemo(() => {
    const counts = { Easy: 0, Medium: 0, Hard: 0 };
    userData.problems.forEach(p => { if (counts[p.difficulty] !== undefined) counts[p.difficulty]++; });
    return Object.keys(counts).map(k => ({ name: k, value: counts[k] }));
  }, [userData.problems]);

  const COLORS = ['#10b981', '#facc15', '#f43f5e'];

  const exportCSV = () => {
    const header = "Name,Platform,Difficulty,Date\n";
    const rows = userData.problems.map(p => `${p.name},${p.platform},${p.difficulty},${p.date}`).join("\n");
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dsa_progress.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-white">Analytics</h2>
        <Button onClick={exportCSV} variant="secondary"><Download className="w-4 h-4"/> Export CSV</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-xl font-bold text-white mb-6">Problems by Difficulty</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={difficultyData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {difficultyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {difficultyData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-slate-400">{d.name} ({d.value})</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-xl font-bold text-white mb-6">Study Hours (Past Week)</h3>
           <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userData.studySessions.slice(-7).map((s, i) => ({ name: `Day ${i+1}`, hours: s.duration / 3600 }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} cursor={{fill: '#1e293b'}} />
                <Bar dataKey="hours" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Profile({ userData, updateData }) {
  const [profile, setProfile] = useState(userData.profile);

  const saveProfile = () => {
    updateData({ profile });
    alert("Profile saved successfully.");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold text-white mb-6">Your Profile</h2>
      <Card>
        <div className="flex items-center gap-6 mb-8">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-4xl font-bold text-white shadow-lg">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">{profile.name}</h3>
            <p className="text-slate-400">Software Engineer Track</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Full Name</label>
              <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg px-3">
                <UserCircle className="w-5 h-5 text-slate-500" />
                <input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full bg-transparent px-3 py-2 text-white focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Target Company</label>
              <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg px-3">
                <Briefcase className="w-5 h-5 text-slate-500" />
                <input type="text" value={profile.targetCompany} onChange={e => setProfile({...profile, targetCompany: e.target.value})} className="w-full bg-transparent px-3 py-2 text-white focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Graduation Year</label>
              <input type="text" value={profile.gradYear} onChange={e => setProfile({...profile, gradYear: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500" />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">GitHub Username</label>
               <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg px-3">
                <GithubIcon className="w-5 h-5 text-slate-500" />
                <input type="text" value={profile.github} onChange={e => setProfile({...profile, github: e.target.value})} className="w-full bg-transparent px-3 py-2 text-white focus:outline-none" placeholder="torvalds" />
              </div>
            </div>
          </div>
          <div className="pt-4 flex justify-end">
             <Button onClick={saveProfile}>Save Changes</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}