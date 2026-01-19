import { Button } from "@/components/ui/button";
import { Sword } from "lucide-react";
import { Link } from "react-router";

export function CallToAction() {
  return (
    <section className="relative flex items-center justify-center min-h-[60vh] grid-bg overflow-hidden">
      {/* Floating decorative elements */}
      <div
        className="absolute top-1/4 left-[10%] w-16 h-16 bg-primary/20 pixel-corners animate-float"
      />
      <div
        className="absolute bottom-1/4 right-[10%] w-10 h-10 bg-primary/30 pixel-corners animate-float"
        style={{ animationDelay: "1s" }}
      />

      <div className="text-center max-w-2xl px-4 z-10 space-y-8">
        <h2 className="text-4xl md:text-6xl font-pixel text-primary leading-tight">
          YOUR JOURNEY
          <br />
          AWAITS
        </h2>

        <p className="text-sm text-muted-foreground leading-relaxed font-pixel">
          Enter the realm where magic meets code.
          <br />
          Embark on quests, solve powerful logic challenges,
          <br />
          and forge your wizardly destiny.
        </p>

        <div className="pt-4 flex justify-center">
          <Link to="/game">
            <Button
              size="lg"
              className="pixel-border bg-primary hover:bg-primary/80 text-primary-foreground px-10 py-6 text-sm font-pixel hover:scale-105 transition-all"
            >
              <Sword className="w-5 h-5 mr-2" />
              START NOW
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
