import { Button } from "@/components/ui/button";
import { Sword, Play, Sparkles } from "lucide-react";
import { Link } from "react-router";

export default function Hero() {
  return (
    <section className="relative z-0 min-h-screen flex items-center justify-center overflow-hidden grid-bg">
      {/* Floating decorative elements */}
      <div
        className="absolute top-1/4 right-[15%] w-12 h-12 bg-primary/30 pixel-corners animate-float"
        style={{ animationDelay: "0.5s" }}
      />
      <div
        className="absolute bottom-1/3 left-[10%] w-8 h-8 bg-primary/20 pixel-corners animate-float"
        style={{ animationDelay: "1.5s" }}
      />

      <div className="relative z-10 container px-4 py-20 text-center">
        <div className="flex flex-col items-center space-y-8 animate-slide-up">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 pixel-border px-6 py-3 bg-background/50">
            <Sparkles className="w-4 h-4 text-primary animate-pixel-pulse" />
            <span className="text-sm text-primary tracking-wider font-pixel">
              NOW AVAILABLE
            </span>
          </div>

          {/* Title */}
          <h1 className="font-pixel text-5xl md:text-7xl lg:text-8xl text-primary pixel-glow text-center leading-tight tracking-wide">
            CODE
            <br />
            WIZARD
          </h1>

          {/* Description */}
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed font-pixel text-sm">
            Embark on an epic medieval adventure
            <br />
            through pixelated kingdoms. Battle fierce
            <br />
            monsters, discover ancient treasures,
            <br />
            and become the wizard of legend.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link to="/game">
              <Button
                size="lg"
                className="font-pixel text-xs px-8 py-6 pixel-border bg-primary hover:bg-primary/80 text-primary-foreground"
              >
                <Sword className="w-5 h-5 mr-2" />
                START ADVENTURE
              </Button>
            </Link>
            <Button
              size="lg"
              variant="outline"
              className="font-pixel text-xs px-8 py-6 pixel-border bg-transparent hover:bg-secondary border-primary text-foreground"
            >
              <Play className="w-5 h-5 mr-2" />
              WATCH TRAILER
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-12 max-w-xl mx-auto">
            {[
              { label: "PLAYERS", value: "50K+" },
              { label: "QUESTS", value: "100+" },
              { label: "RATED", value: "5★" },
            ].map((stat, index) => (
              <div
                key={index}
                className="text-center animate-float"
                style={{ animationDelay: `${index * 0.3}s` }}
              >
                <div className="font-pixel text-3xl md:text-4xl text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
