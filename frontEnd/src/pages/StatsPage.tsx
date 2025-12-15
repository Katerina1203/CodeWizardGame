import { Link } from 'react-router';
import { useAtomValue } from 'jotai';
import { useQuery } from '@tanstack/react-query';
import { userAtom } from '@/store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/auth';
import { fetchUserStats, fetchLeaderboard, fetchQuests } from '@/lib/api';

export default function StatsPage() {
  const user = useAtomValue(userAtom);

  // Fetch user stats from API
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats'],
    queryFn: fetchUserStats,
    retry: 1,
  });

  // Fetch quests to get total count
  const { data: questsData } = useQuery({
    queryKey: ['quests'],
    queryFn: fetchQuests,
    retry: 1,
  });

  // Fetch leaderboard
  const { data: leaderboardData } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => fetchLeaderboard(5),
    retry: 1,
  });

  const stats = statsData?.stats;
  const achievements = statsData?.achievements ?? [];
  const totalQuests = questsData?.quests?.length ?? 0;
  const leaderboard = leaderboardData?.leaderboard ?? [];

  // Calculate XP progress to next level
  const getXpForNextLevel = (level: number) => {
    if (level <= 3) return [0, 100, 250, 500][level] ?? 500;
    return 500 * (level - 2);
  };
  
  const currentLevelXp = stats?.level ? getXpForNextLevel(stats.level) : 100;
  const nextLevelXp = stats?.level ? getXpForNextLevel(stats.level + 1) : 100;
  const xpInCurrentLevel = (stats?.totalXp ?? 0) - currentLevelXp;
  const xpNeededForNext = nextLevelXp - currentLevelXp;
  const xpProgress = Math.min(100, (xpInCurrentLevel / xpNeededForNext) * 100);

  // Get skill categories from quests
  const skillProgress = questsData?.quests?.reduce((acc, quest) => {
    if (quest.skillCategory) {
      const cat = quest.skillCategory;
      if (!acc[cat.id]) {
        acc[cat.id] = { name: cat.name, icon: cat.icon, completed: 0, total: 0 };
      }
      acc[cat.id].total++;
      if (quest.status === 'completed') {
        acc[cat.id].completed++;
      }
    }
    return acc;
  }, {} as Record<string, { name: string; icon?: string; completed: number; total: number }>) ?? {};

  const getSkillLevel = (completed: number, total: number) => {
    const ratio = total > 0 ? completed / total : 0;
    if (ratio >= 1) return { level: 'Mastered', color: 'bg-green-600' };
    if (ratio >= 0.6) return { level: 'Advanced', color: 'bg-blue-600' };
    if (ratio >= 0.3) return { level: 'Intermediate', color: 'bg-yellow-600' };
    return { level: 'Beginner', color: 'bg-gray-600' };
  };

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4"></div>
          <p>Loading your stats...</p>
        </div>
      </div>
    );
  }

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

        {/* Level & XP Card */}
        <Card className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border-purple-500/30 mb-8">
          <CardContent className="py-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-purple-300 text-sm">Level</p>
                <p className="text-5xl font-bold text-white">{stats?.level ?? 1}</p>
              </div>
              <div className="text-right">
                <p className="text-purple-300 text-sm">Total XP</p>
                <p className="text-3xl font-bold text-yellow-400">{stats?.totalXp ?? 0}</p>
              </div>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${xpProgress}%` }}
              />
            </div>
            <p className="text-gray-400 text-sm mt-2">
              {xpInCurrentLevel} / {xpNeededForNext} XP to Level {(stats?.level ?? 1) + 1}
            </p>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-gray-400">Quests Completed</CardDescription>
              <CardTitle className="text-3xl text-white">
                {stats?.questsCompleted ?? 0}/{totalQuests}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: totalQuests > 0 ? `${((stats?.questsCompleted ?? 0) / totalQuests) * 100}%` : '0%' }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-gray-400">Perfect Solutions</CardDescription>
              <CardTitle className="text-3xl text-white">{stats?.perfectSolutions ?? 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400">First-try accepted</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-gray-400">Current Streak</CardDescription>
              <CardTitle className="text-3xl text-white">{stats?.currentStreak ?? 0} days</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400">Longest: {stats?.longestStreak ?? 0} days</p>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader className="pb-3">
              <CardDescription className="text-gray-400">Achievements</CardDescription>
              <CardTitle className="text-3xl text-white">
                {achievements.filter(a => a.unlocked).length}/{achievements.length}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-400">Unlocked</p>
            </CardContent>
          </Card>
        </div>

        {/* Skills Section */}
        {Object.keys(skillProgress).length > 0 && (
          <Card className="bg-gray-800 border-gray-700 mb-8">
            <CardHeader>
              <CardTitle className="text-white">Skill Progress</CardTitle>
              <CardDescription className="text-gray-400">
                Track your mastery of programming concepts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(skillProgress).map(([id, skill]) => {
                  const { level, color } = getSkillLevel(skill.completed, skill.total);
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between p-3 bg-gray-700 rounded-lg"
                    >
                      <span className="text-white font-medium">
                        {skill.icon && <span className="mr-2">{skill.icon}</span>}
                        {skill.name}
                      </span>
                      <Badge className={`${color} text-white border-0`}>{level}</Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Achievements Section */}
        <Card className="bg-gray-800 border-gray-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Achievements</CardTitle>
            <CardDescription className="text-gray-400">
              Unlock achievements as you progress
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`flex items-center space-x-4 p-3 bg-gray-700 rounded-lg ${!achievement.unlocked ? 'opacity-60' : ''}`}
                >
                  <div className="text-2xl">{achievement.icon || '🎯'}</div>
                  <div className="flex-1">
                    <p className="text-white font-medium">{achievement.name}</p>
                    <p className="text-sm text-gray-400">{achievement.description}</p>
                  </div>
                  <div className="text-right">
                    {achievement.xpReward > 0 && (
                      <p className="text-yellow-400 text-sm">+{achievement.xpReward} XP</p>
                    )}
                    <Badge className={achievement.unlocked ? 'bg-green-600 text-white border-0' : 'bg-gray-600 text-white border-0'}>
                      {achievement.unlocked ? 'Unlocked' : 'Locked'}
                    </Badge>
                  </div>
                </div>
              ))}
              {achievements.length === 0 && (
                <p className="text-gray-400 text-center py-4">No achievements available yet.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard Section */}
        {leaderboard.length > 0 && (
          <Card className="bg-gray-800 border-gray-700 mb-8">
            <CardHeader>
              <CardTitle className="text-white">Leaderboard</CardTitle>
              <CardDescription className="text-gray-400">
                Top players by XP
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {leaderboard.map((entry, index) => (
                  <div
                    key={entry.userId}
                    className={`flex items-center space-x-4 p-3 rounded-lg ${
                      entry.userId === user?.id ? 'bg-blue-900/30 border border-blue-500/50' : 'bg-gray-700'
                    }`}
                  >
                    <div className="w-8 text-center">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${entry.rank}`}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-medium">{entry.name}</p>
                      <p className="text-sm text-gray-400">Level {entry.level}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-yellow-400 font-bold">{entry.totalXp} XP</p>
                      <p className="text-sm text-gray-400">{entry.questsCompleted} quests</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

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
