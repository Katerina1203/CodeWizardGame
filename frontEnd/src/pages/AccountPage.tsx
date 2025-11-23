import { Link } from 'react-router';
import { useAtomValue } from 'jotai';
import { userAtom } from '@/store';
import { logout } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';

export default function AccountPage() {
  const user = useAtomValue(userAtom);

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
    </div>
  );
}
