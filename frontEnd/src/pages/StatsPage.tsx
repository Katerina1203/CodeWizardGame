import { Link } from 'react-router';
import { useAtomValue } from 'jotai';
import { useQuery } from '@tanstack/react-query';
import { userAtom } from '@/store';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/auth';
import { fetchUserStats, fetchLeaderboard, fetchQuests } from '@/lib/api';
import {
  Gamepad2,
  Sword,
  Shield,
  Crown,
  Trophy,
  Target,
  Flame,
  Star,
  Lock,
  Unlock,
  Play,
  User,
  BarChart3,
  LogOut,
  ChevronLeft,
  Zap,
  Medal,
  Users,
  Sparkles,
} from 'lucide-react';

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
    if (ratio >= 1) return { level: 'MASTERED', color: 'bg-primary text-primary-foreground' };
    if (ratio >= 0.6) return { level: 'ADVANCED', color: 'bg-primary/60 text-foreground' };
    if (ratio >= 0.3) return { level: 'LEARNING', color: 'bg-secondary text-foreground' };
    return { level: 'BEGINNER', color: 'bg-muted text-muted-foreground' };
  };

  if (statsLoading) {
    return (
      <div className="min-h-screen grid-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/20 pixel-corners flex items-center justify-center mx-auto mb-4 animate-float">
            <Gamepad2 className="w-8 h-8 text-primary" />
          </div>
          <p className="text-muted-foreground font-pixel">Loading stats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid-bg">
      {/* Header */}
      <header className="border-b-2 border-primary/30">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xl font-pixel text-primary">CODE WIZARD</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link to="/game">
              <button className="flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary transition-colors">
                <Play className="w-4 h-4" />
                <span className="text-sm">Play</span>
              </button>
            </Link>
            <Link to="/stats">
              <button className="flex items-center gap-2 px-3 py-2 text-primary">
                <BarChart3 className="w-4 h-4" />
                <span className="text-sm font-pixel">Stats</span>
              </button>
            </Link>
            <Link to="/account">
              <button className="flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary transition-colors">
                <User className="w-4 h-4" />
                <span className="text-sm">Account</span>
              </button>
            </Link>
            <button
              onClick={() => logout()}
              className="flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-destructive transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Logout</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Page Title */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/game">
            <button className="w-10 h-10 bg-card pixel-border flex items-center justify-center hover:bg-card/80 transition-colors">
              <ChevronLeft className="w-5 h-5 text-primary" />
            </button>
          </Link>
          <div>
            <h1 className="text-3xl font-pixel text-primary">WIZARD STATS</h1>
            <p className="text-muted-foreground text-sm">
              Welcome back, <span className="text-primary">{user?.name || user?.email || 'Code Mage'}</span>!
            </p>
          </div>
        </div>

        {/* Level & XP Card */}
        <section className="pixel-border bg-card/80 p-6 mb-6 relative">
          <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-primary/20 pixel-corners flex items-center justify-center">
                  <span className="text-4xl font-pixel text-primary">{stats?.level ?? 1}</span>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-pixel">LEVEL</p>
                  <p className="text-foreground text-lg">Wizard Rank</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs font-pixel">TOTAL XP</p>
                <p className="text-3xl font-pixel text-primary">{stats?.totalXp ?? 0}</p>
              </div>
            </div>

            {/* XP Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress to Level {(stats?.level ?? 1) + 1}</span>
                <span>{xpInCurrentLevel} / {xpNeededForNext} XP</span>
              </div>
              <div className="w-full h-4 bg-background pixel-corners overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${xpProgress}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Quests Completed */}
          <div className="pixel-border bg-card/80 p-4 relative">
            <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs text-muted-foreground font-pixel">QUESTS</span>
              </div>
              <p className="text-2xl font-pixel text-primary mb-2">
                {stats?.questsCompleted ?? 0}<span className="text-muted-foreground text-lg">/{totalQuests}</span>
              </p>
              <div className="w-full h-2 bg-background pixel-corners overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: totalQuests > 0 ? `${((stats?.questsCompleted ?? 0) / totalQuests) * 100}%` : '0%' }}
                />
              </div>
            </div>
          </div>

          {/* Perfect Solutions */}
          <div className="pixel-border bg-card/80 p-4 relative">
            <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                  <Star className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs text-muted-foreground font-pixel">PERFECT</span>
              </div>
              <p className="text-2xl font-pixel text-primary">{stats?.perfectSolutions ?? 0}</p>
              <p className="text-xs text-muted-foreground">First-try solutions</p>
            </div>
          </div>

          {/* Current Streak */}
          <div className="pixel-border bg-card/80 p-4 relative">
            <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                  <Flame className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs text-muted-foreground font-pixel">STREAK</span>
              </div>
              <p className="text-2xl font-pixel text-primary">{stats?.currentStreak ?? 0} <span className="text-sm text-muted-foreground">days</span></p>
              <p className="text-xs text-muted-foreground">Best: {stats?.longestStreak ?? 0} days</p>
            </div>
          </div>

          {/* Achievements */}
          <div className="pixel-border bg-card/80 p-4 relative">
            <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs text-muted-foreground font-pixel">TROPHIES</span>
              </div>
              <p className="text-2xl font-pixel text-primary">
                {achievements.filter(a => a.unlocked).length}<span className="text-muted-foreground text-lg">/{achievements.length}</span>
              </p>
              <p className="text-xs text-muted-foreground">Unlocked</p>
            </div>
          </div>
        </div>

        {/* Skills Section */}
        {Object.keys(skillProgress).length > 0 && (
          <section className="pixel-border bg-card/80 p-6 mb-6 relative">
            <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                  <Zap className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-pixel text-lg text-primary">SKILL PROGRESS</h2>
                  <p className="text-muted-foreground text-xs">Master programming concepts</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {Object.entries(skillProgress).map(([id, skill]) => {
                  const { level, color } = getSkillLevel(skill.completed, skill.total);
                  const progress = skill.total > 0 ? (skill.completed / skill.total) * 100 : 0;
                  return (
                    <div key={id} className="pixel-border bg-background/50 p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-foreground text-sm">
                          {skill.icon && <span className="mr-2">{skill.icon}</span>}
                          {skill.name}
                        </span>
                        <span className={`text-xs font-pixel px-2 py-1 pixel-corners ${color}`}>
                          {level}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-background pixel-corners overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{skill.completed}/{skill.total} completed</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Achievements Section */}
        <section className="pixel-border bg-card/80 p-6 mb-6 relative">
          <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                <Medal className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="font-pixel text-lg text-primary">ACHIEVEMENTS</h2>
                <p className="text-muted-foreground text-xs">Unlock rewards as you progress</p>
              </div>
            </div>

            <div className="space-y-2">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className={`flex items-center gap-4 p-3 pixel-border bg-background/50 ${!achievement.unlocked ? 'opacity-50' : ''}`}
                >
                  <div className="w-12 h-12 bg-primary/20 pixel-corners flex items-center justify-center text-2xl shrink-0">
                    {achievement.icon || '🎯'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground font-pixel text-sm truncate">{achievement.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{achievement.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    {achievement.xpReward > 0 && (
                      <p className="text-primary text-sm font-pixel">+{achievement.xpReward} XP</p>
                    )}
                    <span className={`inline-flex items-center gap-1 text-xs font-pixel px-2 py-1 pixel-corners ${
                      achievement.unlocked ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                    }`}>
                      {achievement.unlocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                      {achievement.unlocked ? 'UNLOCKED' : 'LOCKED'}
                    </span>
                  </div>
                </div>
              ))}
              {achievements.length === 0 && (
                <div className="text-center py-8">
                  <Sparkles className="w-8 h-8 text-primary/30 mx-auto mb-2" />
                  <p className="text-muted-foreground font-pixel text-sm">No achievements yet</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Leaderboard Section */}
        {leaderboard.length > 0 && (
          <section className="pixel-border bg-card/80 p-6 mb-6 relative">
            <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-pixel text-lg text-primary">LEADERBOARD</h2>
                  <p className="text-muted-foreground text-xs">Top wizards by XP</p>
                </div>
              </div>

              <div className="space-y-2">
                {leaderboard.map((entry, index) => {
                  const isCurrentUser = entry.userId === user?.id;
                  const rankIcon = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : null;

                  return (
                    <div
                      key={entry.userId}
                      className={`flex items-center gap-4 p-3 pixel-border ${
                        isCurrentUser ? 'bg-primary/20 border-primary' : 'bg-background/50'
                      }`}
                    >
                      <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center shrink-0">
                        {rankIcon ? (
                          <span className="text-xl">{rankIcon}</span>
                        ) : (
                          <span className="font-pixel text-primary">#{entry.rank}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-pixel text-sm truncate ${isCurrentUser ? 'text-primary' : 'text-foreground'}`}>
                          {entry.name}
                          {isCurrentUser && <span className="text-xs ml-2">(You)</span>}
                        </p>
                        <p className="text-xs text-muted-foreground">Level {entry.level}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-primary font-pixel">{entry.totalXp} XP</p>
                        <p className="text-xs text-muted-foreground">{entry.questsCompleted} quests</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Back to Game */}
        <div className="flex justify-center gap-4">
          <Link to="/game">
            <Button className="bg-primary hover:bg-primary/80 text-primary-foreground font-pixel px-8 h-12 pixel-border">
              <Play className="w-5 h-5 mr-2" />
              BACK TO GAME
            </Button>
          </Link>
        </div>

        {/* Bottom decorative icons */}
        <div className="flex justify-center gap-6 mt-12 py-4">
          <Sword className="w-5 h-5 text-primary/30" />
          <Shield className="w-5 h-5 text-primary/30" />
          <Crown className="w-5 h-5 text-primary/30" />
        </div>
      </main>
    </div>
  );
}
