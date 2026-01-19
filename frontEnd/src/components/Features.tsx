import { Sword, Map, Scroll, Sparkles, Terminal, Brain } from "lucide-react"

const features = [
  {
    icon: Terminal,
    title: "Code-Driven Quests",
    description:
      "Solve puzzles and complete missions by writing simple code. Each quest introduces a new programming concept.",
  },
  {
    icon: Map,
    title: "Open World Adventure",
    description:
      "Explore vast medieval lands — from enchanted forests to ancient castles — where every location hides a challenge.",
  },
  {
    icon: Brain,
    title: "Learn While You Play",
    description:
      "Master the fundamentals of programming through fun, story-driven gameplay designed for all skill levels.",
  },
  {
    icon: Sparkles,
    title: "Magic of Logic",
    description:
      "Cast spells and control the world by using code blocks and commands inspired by real programming languages.",
  },
  {
    icon: Scroll,
    title: "Interactive Story",
    description:
      "Follow an evolving narrative that adapts to the code you write — every decision shapes your journey.",
  },
  {
    icon: Sword,
    title: "Combat with Algorithms",
    description:
      "Battle creatures by designing attack patterns and smart combat routines. Think like a programmer to win.",
  },
]

export function Features() {
  return (
    <section className="py-20 px-4 grid-bg">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="font-pixel text-3xl md:text-5xl mb-4 text-primary">
            GAME FEATURES
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Experience classic RPG gameplay with modern polish
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={index}
              className="pixel-border bg-card/50 p-6 hover:bg-card/80 transition-all hover:scale-[1.02] group"
            >
              <div className="flex flex-col items-center text-center gap-4">
                <div className="w-16 h-16 bg-primary/20 pixel-corners flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-sm font-pixel text-primary">{feature.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
