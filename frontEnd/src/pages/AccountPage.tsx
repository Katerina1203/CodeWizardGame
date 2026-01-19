import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import {
  userAtom,
  selectedCharacterAtom,
  AVAILABLE_CHARACTERS,
  activeCinematicAtom,
  type CharacterType,
  type CinematicMeta,
} from '@/store';
import { logout } from '@/lib/auth';
import { fetchCharacter, updateCharacter, fetchCinematics, fetchCinematicById } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import CinematicPlayer from '@/components/GameElements/CinematicPlayer';
import {
  User,
  Mail,
  Gamepad2,
  Shield,
  Sword,
  Crown,
  Volume2,
  Music,
  Lightbulb,
  KeyRound,
  Trash2,
  Play,
  Check,
  Film,
  Settings,
  Home,
  BarChart3,
  LogOut,
  ChevronLeft,
} from 'lucide-react';

export default function AccountPage() {
  const user = useAtomValue(userAtom);
  const [selectedCharacter, setSelectedCharacter] = useAtom(selectedCharacterAtom);
  const setActiveCinematic = useSetAtom(activeCinematicAtom);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);
  const [cinematicsList, setCinematicsList] = useState<CinematicMeta[]>([]);
  const [cinematicsLoading, setCinematicsLoading] = useState(true);

  // Preferences state
  const [soundEffects, setSoundEffects] = useState(true);
  const [backgroundMusic, setBackgroundMusic] = useState(true);
  const [showHints, setShowHints] = useState(true);

  // Fetch current character on mount
  useEffect(() => {
    const loadCharacter = async () => {
      try {
        const { character } = await fetchCharacter();
        setSelectedCharacter(character);
      } catch (error) {
        console.error('Failed to fetch character:', error);
      }
    };
    loadCharacter();
  }, [setSelectedCharacter]);

  // Fetch cinematics list on mount
  useEffect(() => {
    const loadCinematics = async () => {
      try {
        const { cinematics } = await fetchCinematics();
        setCinematicsList(cinematics);
      } catch (error) {
        console.error('Failed to fetch cinematics:', error);
      } finally {
        setCinematicsLoading(false);
      }
    };
    loadCinematics();
  }, []);

  // Handler to replay a cinematic
  const handleReplayCinematic = async (cinematicId: string) => {
    try {
      const cinematic = await fetchCinematicById(cinematicId);
      setActiveCinematic(cinematic);
    } catch (error) {
      console.error('Failed to load cinematic:', error);
    }
  };

  // Thumbnail paths for character previews
  const characterThumbnails: Record<CharacterType, string> = {
    hero: '/thumbnails/Big_hero_idle.png',
    princess: '/thumbnails/princess_hello.png',
    "bear-mask-boy": '/thumbnails/masked_boy.png',
    girl: '/thumbnails/girl.png',
    person: '/thumbnails/apprentice.png',
    witch: '/thumbnails/red_sorceress.png',
  };

  const handleCharacterSelect = async (character: CharacterType) => {
    if (character === selectedCharacter || isUpdating) return;

    setIsUpdating(true);
    setUpdateMessage(null);

    try {
      await updateCharacter(character);
      setSelectedCharacter(character);
      setUpdateMessage('Character updated!');
      setTimeout(() => setUpdateMessage(null), 2000);
    } catch (error) {
      console.error('Failed to update character:', error);
      setUpdateMessage('Failed to update character');
    } finally {
      setIsUpdating(false);
    }
  };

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
              <button className="flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary transition-colors">
                <BarChart3 className="w-4 h-4" />
                <span className="text-sm">Stats</span>
              </button>
            </Link>
            <Link to="/account">
              <button className="flex items-center gap-2 px-3 py-2 text-primary">
                <User className="w-4 h-4" />
                <span className="text-sm font-pixel">Account</span>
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
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Page Title */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/game">
            <button className="w-10 h-10 bg-card pixel-border flex items-center justify-center hover:bg-card/80 transition-colors">
              <ChevronLeft className="w-5 h-5 text-primary" />
            </button>
          </Link>
          <div>
            <h1 className="text-3xl font-pixel text-primary">SETTINGS</h1>
            <p className="text-muted-foreground text-sm">Manage your wizard profile</p>
          </div>
        </div>

        {/* Profile Information */}
        <section className="pixel-border bg-card/80 p-6 mb-6 relative">
          <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="font-pixel text-lg text-primary">PROFILE</h2>
                <p className="text-muted-foreground text-xs">Your wizard identity</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-pixel text-foreground">
                  <Mail className="w-4 h-4 text-primary" />
                  EMAIL
                </label>
                <Input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="bg-background/50 border-2 border-primary/30 text-muted-foreground h-12 font-pixel text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-pixel text-foreground">
                  <User className="w-4 h-4 text-primary" />
                  WIZARD NAME
                </label>
                <Input
                  type="text"
                  placeholder="Enter your name"
                  defaultValue={user?.name || ''}
                  className="bg-background/80 border-2 border-primary/50 text-foreground placeholder:text-muted-foreground focus:border-primary h-12 font-pixel text-sm"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Character Selection */}
        <section className="pixel-border bg-card/80 p-6 mb-6 relative">
          <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                <Sword className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="font-pixel text-lg text-primary">CHARACTER</h2>
                <p className="text-muted-foreground text-xs">Choose your avatar</p>
              </div>
            </div>

            <div className="flex gap-6 justify-center">
              {AVAILABLE_CHARACTERS.map((character) => (
                <button
                  key={character}
                  onClick={() => handleCharacterSelect(character)}
                  disabled={isUpdating}
                  className={`
                    relative flex flex-col items-center p-4 transition-all
                    ${selectedCharacter === character
                      ? 'pixel-border bg-primary/20'
                      : 'pixel-border bg-background/50 hover:bg-background/80'
                    }
                    ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                >
                  <div className="w-24 h-32 flex items-center justify-center mb-2">
                    <img
                      src={characterThumbnails[character]}
                      alt={character}
                      className="max-w-full max-h-full object-contain"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  </div>
                  <span className="text-foreground font-pixel text-sm capitalize">
                    {character}
                  </span>
                  {selectedCharacter === character && (
                    <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs px-2 py-1 font-pixel pixel-corners">
                      SELECTED
                    </span>
                  )}
                </button>
              ))}
            </div>
            {updateMessage && (
              <p className={`text-center mt-4 font-pixel text-sm ${updateMessage.includes('Failed') ? 'text-destructive' : 'text-primary'}`}>
                {updateMessage}
              </p>
            )}
          </div>
        </section>

        {/* Game Preferences */}
        <section className="pixel-border bg-card/80 p-6 mb-6 relative">
          <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                <Settings className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="font-pixel text-lg text-primary">PREFERENCES</h2>
                <p className="text-muted-foreground text-xs">Customize your experience</p>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => setSoundEffects(!soundEffects)}
                className="w-full flex items-center justify-between p-3 pixel-border bg-background/50 hover:bg-background/80 transition-colors"
              >
                <span className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-primary" />
                  <span className="font-pixel text-sm text-foreground">SOUND EFFECTS</span>
                </span>
                <div className={`w-12 h-6 pixel-corners flex items-center px-1 transition-colors ${soundEffects ? 'bg-primary' : 'bg-muted'}`}>
                  <div className={`w-4 h-4 bg-foreground pixel-corners transition-transform ${soundEffects ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
              </button>

              <button
                onClick={() => setBackgroundMusic(!backgroundMusic)}
                className="w-full flex items-center justify-between p-3 pixel-border bg-background/50 hover:bg-background/80 transition-colors"
              >
                <span className="flex items-center gap-3">
                  <Music className="w-5 h-5 text-primary" />
                  <span className="font-pixel text-sm text-foreground">BACKGROUND MUSIC</span>
                </span>
                <div className={`w-12 h-6 pixel-corners flex items-center px-1 transition-colors ${backgroundMusic ? 'bg-primary' : 'bg-muted'}`}>
                  <div className={`w-4 h-4 bg-foreground pixel-corners transition-transform ${backgroundMusic ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
              </button>

              <button
                onClick={() => setShowHints(!showHints)}
                className="w-full flex items-center justify-between p-3 pixel-border bg-background/50 hover:bg-background/80 transition-colors"
              >
                <span className="flex items-center gap-3">
                  <Lightbulb className="w-5 h-5 text-primary" />
                  <span className="font-pixel text-sm text-foreground">SHOW HINTS</span>
                </span>
                <div className={`w-12 h-6 pixel-corners flex items-center px-1 transition-colors ${showHints ? 'bg-primary' : 'bg-muted'}`}>
                  <div className={`w-4 h-4 bg-foreground pixel-corners transition-transform ${showHints ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>
              </button>
            </div>
          </div>
        </section>

        {/* Story & Tutorials */}
        <section className="pixel-border bg-card/80 p-6 mb-6 relative">
          <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                <Film className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="font-pixel text-lg text-primary">STORY & TUTORIALS</h2>
                <p className="text-muted-foreground text-xs">Replay cinematics you've watched</p>
              </div>
            </div>

            {cinematicsLoading ? (
              <div className="text-muted-foreground text-center py-4 font-pixel text-sm">Loading...</div>
            ) : cinematicsList.length === 0 ? (
              <div className="text-muted-foreground text-center py-4 font-pixel text-sm">
                No cinematics available yet
              </div>
            ) : (
              <div className="space-y-2">
                {cinematicsList.map((cinematic) => (
                  <div
                    key={cinematic.id}
                    className="flex items-center justify-between p-3 pixel-border bg-background/50"
                  >
                    <div className="flex-1">
                      <h4 className="text-foreground font-pixel text-sm">{cinematic.name}</h4>
                      {cinematic.description && (
                        <p className="text-muted-foreground text-xs">{cinematic.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {cinematic.watched && (
                        <span className="flex items-center gap-1 text-primary text-xs">
                          <Check className="w-3 h-3" />
                          Watched
                        </span>
                      )}
                      <Button
                        onClick={() => handleReplayCinematic(cinematic.id)}
                        size="sm"
                        className="bg-primary hover:bg-primary/80 text-primary-foreground font-pixel text-xs pixel-border"
                      >
                        <Play className="w-3 h-3 mr-1" />
                        REPLAY
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Security */}
        <section className="pixel-border bg-card/80 p-6 mb-6 relative">
          <div className="absolute inset-2 border border-primary/20 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="font-pixel text-lg text-primary">SECURITY</h2>
                <p className="text-muted-foreground text-xs">Protect your account</p>
              </div>
            </div>

            <Button className="bg-secondary hover:bg-secondary/80 text-foreground font-pixel text-sm pixel-border">
              <KeyRound className="w-4 h-4 mr-2" />
              CHANGE PASSWORD
            </Button>
          </div>
        </section>

        {/* Danger Zone */}
        <section className="pixel-border border-destructive bg-card/80 p-6 mb-6 relative">
          <div className="absolute inset-2 border border-destructive/20 pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-destructive/20 pixel-corners flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <h2 className="font-pixel text-lg text-destructive">DANGER ZONE</h2>
                <p className="text-muted-foreground text-xs">Irreversible actions</p>
              </div>
            </div>

            <Button className="bg-destructive/20 hover:bg-destructive/30 text-destructive font-pixel text-sm pixel-border border-destructive">
              <Trash2 className="w-4 h-4 mr-2" />
              DELETE ACCOUNT
            </Button>
          </div>
        </section>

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

      {/* Cinematic Player (overlay for replays) */}
      <CinematicPlayer />
    </div>
  );
}
