import { Link, useNavigate } from 'react-router';
import { useAtomValue } from 'jotai';
import { isAuthenticatedAtom } from '@/store';

import Hero from '@/components/Hero';
import { Features } from '@/components/Features';
import { CallToAction } from '@/components/CallToAction';
import { Footer } from '@/components/Footer';

export default function HomePage() {
  const isAuthenticated = useAtomValue(isAuthenticatedAtom);
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-background">
      <Hero />
      <Features />
      <CallToAction />
      <Footer />
    </main>
  );
}

// <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
//       {/* Header */}
//       <header className="container mx-auto px-4 py-6 flex justify-between items-center">
//         <h1 className="text-3xl font-['gameboy'] font-bold">Kaplay Code Mage</h1>
//         <nav className="space-x-4">
//           {isAuthenticated ? (
//             <>
//               <Link to="/game" className="hover:text-gray-300">Play</Link>
//               <Link to="/stats" className="hover:text-gray-300">Stats</Link>
//               <Link to="/account" className="hover:text-gray-300">Account</Link>
//             </>
//           ) : (
//             <Link to="/login" className="hover:text-gray-300">Login</Link>
//           )}
//         </nav>
//       </header>

//       {/* Hero Section */}
//       <main className="container mx-auto px-4 py-20 text-center">
//         <h2 className="text-6xl font-bold mb-6 font-['gameboy']">
//           Learn to Code by Playing
//         </h2>
//         <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
//           Embark on a magical adventure where you solve coding challenges to help NPCs.
//           Master JavaScript while exploring a pixelated world filled with quests.
//         </p>

//         {/* CTA Button */}
//         <div className="space-x-4">
//           {isAuthenticated ? (
//             <button
//               onClick={() => navigate('/game')}
//               className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors"
//             >
//               Continue Playing
//             </button>
//           ) : (
//             <>
//               <button
//                 onClick={() => navigate('/login')}
//                 className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors"
//               >
//                 Start Your Journey
//               </button>
//               <button
//                 onClick={() => navigate('/login')}
//                 className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-4 px-8 rounded-lg text-lg transition-colors"
//               >
//                 Login
//               </button>
//             </>
//           )}
//         </div>

//         {/* Features */}
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20">
//           <div className="bg-gray-800 p-6 rounded-lg">
//             <h3 className="text-2xl font-bold mb-4">Interactive Quests</h3>
//             <p className="text-gray-400">
//               Meet NPCs who need your coding skills to solve their problems.
//               Each quest teaches you new programming concepts.
//             </p>
//           </div>
//           <div className="bg-gray-800 p-6 rounded-lg">
//             <h3 className="text-2xl font-bold mb-4">Real-Time Feedback</h3>
//             <p className="text-gray-400">
//               Write code in an integrated editor and see results instantly.
//               Learn from your mistakes and improve your skills.
//             </p>
//           </div>
//           <div className="bg-gray-800 p-6 rounded-lg">
//             <h3 className="text-2xl font-bold mb-4">Track Progress</h3>
//             <p className="text-gray-400">
//               Monitor your learning journey with detailed statistics.
//               See how many quests you've completed and skills you've mastered.
//             </p>
//           </div>
//         </div>
//       </main>

//       {/* Footer */}
//       <footer className="container mx-auto px-4 py-8 text-center text-gray-400 mt-20">
//         <p>&copy; 2026 Kaplay Code Mage. Learn, Play, Code.</p>
//       </footer>
//     </div>
