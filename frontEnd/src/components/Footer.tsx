import { Sword } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-card border-t-2 border-primary py-12">
      <div className="container px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 justify-items-center text-center">
          <div className="space-y-4">
            <div className="flex items-center gap-2 justify-center">
              <div className="w-8 h-8 bg-primary pixel-corners flex items-center justify-center">
                <Sword className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-sm font-pixel text-primary">Code Wizard</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-[200px]">
              An epic medieval RPG adventure in classic pixel art style
            </p>
          </div>

          <div>
            <h3 className="text-xs font-pixel text-primary mb-4">GAME</h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Story</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Characters</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-pixel text-primary mb-4">COMMUNITY</h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Discord</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Forums</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Wiki</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-pixel text-primary mb-4">SUPPORT</h3>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><a href="#" className="hover:text-primary transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Press Kit</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-center">
          <p className="text-xs text-muted-foreground">
            © 2025 Code Wizard. All rights reserved.
          </p>
          <div className="flex gap-6 text-xs text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
