import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { ArrowRight } from "lucide-react";

interface BotSelectionProps {
  onSelectBot: (botType: string) => void;
}

export function BotSelection({ onSelectBot }: BotSelectionProps) {
  const botTypes = [
    {
      emoji: "🌀",
      name: "Brush Bot",
      description: "Simulates normal trading activity with randomized buys/sells",
      type: "brush"
    },
    {
      emoji: "📈",
      name: "Oscillation Bot",
      description: "Buys low, sells high within defined range",
      type: "oscillation"
    },
    {
      emoji: "🚀",
      name: "Target Lift Bot",
      description: "Gradually increases price to target",
      type: "target-lift"
    },
    {
      emoji: "💧",
      name: "Target Down Bot",
      description: "Gradually reduces price to target",
      type: "target-down"
    },
    {
      emoji: "🔨",
      name: "Bulldozer Bot",
      description: "Pulls price up daily by fixed rate",
      type: "bulldozer"
    },
    {
      emoji: "⚡",
      name: "Sharp Lift / Down Bot",
      description: "Aggressive moves in short interval",
      type: "sharp"
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1>Create a Bot</h1>
        <p className="text-muted-foreground">Choose a trading strategy</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {botTypes.map((bot) => (
          <Card key={bot.type} className="hover:border-primary transition-colors cursor-pointer group">
            <CardHeader>
              <div className="text-4xl mb-2">{bot.emoji}</div>
              <CardTitle>{bot.name}</CardTitle>
              <CardDescription>{bot.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                className="w-full group-hover:bg-primary"
                onClick={() => onSelectBot(bot.type)}
              >
                Configure Bot
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
