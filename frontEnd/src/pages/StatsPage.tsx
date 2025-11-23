import { Link } from 'react-router';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/auth';

export default function StatsPage() {
  const user = useAtomValue(userAtom);

  // Mock stats data - will be replaced with real data from backend later
  const stats = {
    questsCompleted: 12,
    totalQuests: 30,
    skillsLearned: 8,
    totalSkills: 20,
    codeLinesSolved: 247,
    perfectSolutions: 5,
    timeSpent: '4h 32m',
    currentStreak: 5,
  };

  const skills = [
    { name: 'Variables', level: 'Mastered', color: 'bg-green-600' },
    { name: 'Functions', level: 'Advanced', color: 'bg-blue-600' },
    { name: 'Arrays', level: 'Intermediate', color: 'bg-yellow-600' },
    { name: 'Objects', level: 'Beginner', color: 'bg-gray-600' },
    { name: 'Loops', level: 'Advanced', color: 'bg-blue-600' },
    { name: 'Conditionals', level: 'Mastered', color: 'bg-green-600' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex justify-between items-center border-b border-gray-700">
        <Link to="/" className="text-3xl font-['gameboy'] font-bold">
          Kaplay Code Mage
        </Link>
        <nav className="space-x-4">
          <Link to="/game" className="hover:text-gray-300">
            Play
          </Link>
          <Link to="/stats" className="text-blue-400">
            Stats
          </Link>
          <Link to="/account" className="hover:text-gray-300">
            Account
          </Link>
          <button onClick={() => logout()} className="hover:text-gray-300">
            Logout
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 font-['gameboy']">Your Progress</h1>
          <p className="text-gray-400">
            Welcome back, {user?.name || user?.email || 'Code Mage'}!
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-gray-400">Quests Completed</CardDescription>
              <CardTitle className="text-3xl text-white">
                {stats.questsCompleted}/{stats.totalQuests}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${(stats.questsCompleted / stats.totalQuests) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-gray-400">Skills Learned</CardDescription>
              <CardTitle className="text-3xl text-white">
                {stats.skillsLearned}/{stats.totalSkills}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full"
                  style={{ width: `${(stats.skillsLearned / stats.totalSkills) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-gray-400">Code Lines</CardDescription>
              <CardTitle className="text-3xl text-white">{stats.codeLinesSolved}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400">{stats.perfectSolutions} perfect solutions</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-gray-400">Current Streak</CardDescription>
              <CardTitle className="text-3xl text-white">{stats.currentStreak} days</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400">Time spent: {stats.timeSpent}</p>
            </CardContent>
          </Card>
        </div>

        {/* Skills Section */}
        <Card className="bg-gray-800 border-gray-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Skill Progress</CardTitle>
            <CardDescription className="text-gray-400">
              Track your mastery of programming concepts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {skills.map((skill) => (
                <div
                  key={skill.name}
                  className="flex items-center justify-between p-3 bg-gray-700 rounded-lg"
                >
                  <span className="text-white font-medium">{skill.name}</span>
                  <Badge className={`${skill.color} text-white border-0`}>{skill.level}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Achievements Section */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Recent Achievements</CardTitle>
            <CardDescription className="text-gray-400">
              Unlock achievements as you progress
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-4 p-3 bg-gray-700 rounded-lg">
                <div className="text-2xl">🏆</div>
                <div className="flex-1">
                  <p className="text-white font-medium">First Quest Complete</p>
                  <p className="text-sm text-gray-400">Completed your first coding quest</p>
                </div>
                <Badge className="bg-green-600 text-white border-0">Unlocked</Badge>
              </div>

              <div className="flex items-center space-x-4 p-3 bg-gray-700 rounded-lg">
                <div className="text-2xl">⭐</div>
                <div className="flex-1">
                  <p className="text-white font-medium">Perfect Solution</p>
                  <p className="text-sm text-gray-400">Solved a quest with optimal code</p>
                </div>
                <Badge className="bg-green-600 text-white border-0">Unlocked</Badge>
              </div>

              <div className="flex items-center space-x-4 p-3 bg-gray-700 rounded-lg opacity-60">
                <div className="text-2xl">🔥</div>
                <div className="flex-1">
                  <p className="text-white font-medium">7-Day Streak</p>
                  <p className="text-sm text-gray-400">Practice coding for 7 days in a row</p>
                </div>
                <Badge className="bg-gray-600 text-white border-0">Locked</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back to Game */}
        <div className="text-center mt-8">
          <Link to="/game">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
              Back to Game
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
