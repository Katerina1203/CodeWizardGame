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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import CinematicPlayer from '@/components/GameElements/CinematicPlayer';

export default function AccountPage() {
  const user = useAtomValue(userAtom);
  const [selectedCharacter, setSelectedCharacter] = useAtom(selectedCharacterAtom);
  const setActiveCinematic = useSetAtom(activeCinematicAtom);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);
  const [cinematicsList, setCinematicsList] = useState<CinematicMeta[]>([]);
  const [cinematicsLoading, setCinematicsLoading] = useState(true);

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
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      {/* Header */}
      <header className="container mx-auto px-4 py-6 flex justify-between items-center border-b border-gray-700">
        <Link to="/" className="text-3xl font-['gameboy'] font-bold">
          Kaplay Code Mage
        </Link>
        <nav className="space-x-4">
          <Link to="/game" className="hover:text-gray-300">Play</Link>
          <Link to="/stats" className="hover:text-gray-300">Stats</Link>
          <Link to="/account" className="text-blue-400">Account</Link>
          <button onClick={() => logout()} className="hover:text-gray-300">
            Logout
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8 font-['gameboy']">Account Settings</h1>

        {/* Profile Information */}
        <Card className="bg-gray-800 border-gray-700 mb-6">
          <CardHeader>
            <CardTitle className="text-white">Profile Information</CardTitle>
            <CardDescription className="text-gray-400">
              Manage your personal information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-300">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={user?.email || ''}
                disabled
                className="bg-gray-700 border-gray-600 text-gray-300"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-300">
                Name
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Set your name"
                defaultValue={user?.name || ''}
                className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
              />
            </div>
          </CardContent>
        </Card>

        {/* Character Selection */}
        <Card className="bg-gray-800 border-gray-700 mb-6">
          <CardHeader>
            <CardTitle className="text-white">Character</CardTitle>
            <CardDescription className="text-gray-400">
              Choose your in-game character
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-6 justify-center">
              {AVAILABLE_CHARACTERS.map((character) => (
                <button
                  key={character}
                  onClick={() => handleCharacterSelect(character)}
                  disabled={isUpdating}
                  className={`
                    relative flex flex-col items-center p-4 rounded-lg transition-all duration-200
                    ${selectedCharacter === character
                      ? 'bg-blue-600/30 border-2 border-blue-500 shadow-lg shadow-blue-500/20'
                      : 'bg-gray-700 border-2 border-transparent hover:border-gray-500 hover:bg-gray-600'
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
                  <span className="text-white font-medium capitalize text-lg">
                    {character}
                  </span>
                  {selectedCharacter === character && (
                    <span className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                      Selected
                    </span>
                  )}
                </button>
              ))}
            </div>
            {updateMessage && (
              <p className={`text-center mt-4 ${updateMessage.includes('Failed') ? 'text-red-400' : 'text-green-400'}`}>
                {updateMessage}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Game Preferences */}
        <Card className="bg-gray-800 border-gray-700 mb-6">
          <CardHeader>
            <CardTitle className="text-white">Game Preferences</CardTitle>
            <CardDescription className="text-gray-400">
              Customize your gaming experience
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="sound-effects" className="text-white cursor-pointer">
                Sound Effects
              </Label>
              <Switch id="sound-effects" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="background-music" className="text-white cursor-pointer">
                Background Music
              </Label>
              <Switch id="background-music" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="show-hints" className="text-white cursor-pointer">
                Show Hints
              </Label>
              <Switch id="show-hints" defaultChecked />
            </div>
          </CardContent>
        </Card>

        {/* Cinematics / Story Replays */}
        <Card className="bg-gray-800 border-gray-700 mb-6">
          <CardHeader>
            <CardTitle className="text-white">Story & Tutorials</CardTitle>
            <CardDescription className="text-gray-400">
              Replay story cinematics and tutorials you've watched
            </CardDescription>
          </CardHeader>
          <CardContent>
            {cinematicsLoading ? (
              <div className="text-gray-400 text-center py-4">Loading...</div>
            ) : cinematicsList.length === 0 ? (
              <div className="text-gray-400 text-center py-4">
                No cinematics available yet
              </div>
            ) : (
              <div className="space-y-3">
                {cinematicsList.map((cinematic) => (
                  <div
                    key={cinematic.id}
                    className="flex items-center justify-between p-3 bg-gray-700 rounded-lg"
                  >
                    <div className="flex-1">
                      <h4 className="text-white font-medium">{cinematic.name}</h4>
                      {cinematic.description && (
                        <p className="text-gray-400 text-sm">{cinematic.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {cinematic.watched && (
                        <span className="text-green-400 text-sm">✓ Watched</span>
                      )}
                      <Button
                        onClick={() => handleReplayCinematic(cinematic.id)}
                        size="sm"
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        Replay
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Security */}
        <Card className="bg-gray-800 border-gray-700 mb-6">
          <CardHeader>
            <CardTitle className="text-white">Security</CardTitle>
            <CardDescription className="text-gray-400">
              Manage your account security
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Change Password
            </Button>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="bg-gray-800 border-red-700 mb-6">
          <CardHeader>
            <CardTitle className="text-red-400">Danger Zone</CardTitle>
            <CardDescription className="text-gray-400">
              Once you delete your account, there is no going back. Please be certain.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" className="bg-red-600 hover:bg-red-700 text-white">
              Delete Account
            </Button>
          </CardContent>
        </Card>

        {/* Back to Game */}
        <div className="text-center">
          <Link to="/game">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
              Back to Game
            </Button>
          </Link>
        </div>
      </main>

      {/* Cinematic Player (overlay for replays) */}
      <CinematicPlayer />
    </div>
  );
}
