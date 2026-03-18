import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface BotConfigProps {
  botType: string;
  onBack?: () => void;
}

export function BotConfig({botType,onBack }:BotConfigProps) {
  const [formData, setFormData] = useState<Record<string, string>>({});

  const botConfigs: Record<string, {
    title: string;
    subtitle: string;
    fields: Array<{
      name: string;
      label: string;
      type: string;
      placeholder: string;
      options?: string[];
    }>;
    tips: string[];
  }> = {
    "natural-brush": {
      title: "Natural Brush",
      subtitle: "Add Volume Naturally",
      fields: [
        { name: "volumeRange", label: "Volume Range per Order (Token)", type: "text", placeholder: "e.g., 100-500" },
        { name: "pieces", label: "Number of Pieces", type: "number", placeholder: "10" },
        { name: "interval", label: "Interval Time (seconds)", type: "number", placeholder: "30" },
        { name: "priceThreshold", label: "Price Difference Alarm Threshold", type: "number", placeholder: "0.5" }
      ],
      tips: [
        "Buys and sells with same size to increase volume naturally",
        "Price vibrates between Sell 1 and Buy 1",
        "Stop if price difference below threshold"
      ]
    },
    "random-brush": {
      title: "Random Brush",
      subtitle: "Add Random Volume",
      fields: [
        { name: "volumeRange", label: "Volume Range per Order (Token)", type: "text", placeholder: "e.g., 100-500" },
        { name: "pieces", label: "Number of Pieces", type: "number", placeholder: "10" },
        { name: "interval", label: "Interval Time (seconds)", type: "number", placeholder: "30" },
        { name: "priceThreshold", label: "Price Difference Alarm Threshold", type: "number", placeholder: "0.5" }
      ],
      tips: [
        "Price is random between Sell 1 and Buy 1",
        "Stops automatically when market spread is too small"
      ]
    },
    "steady-brush": {
      title: "Steady Brush",
      subtitle: "Volume via Sine Function",
      fields: [
        { name: "volumeRange", label: "Volume Range per Order (Token)", type: "text", placeholder: "e.g., 100-500" },
        { name: "pieces", label: "Number of Pieces", type: "number", placeholder: "10" },
        { name: "interval", label: "Interval Time (seconds)", type: "number", placeholder: "30" },
        { name: "priceThreshold", label: "Price Difference Alarm Threshold", type: "number", placeholder: "0.5" }
      ],
      tips: [
        "Simulates smooth natural order waves using sine function"
      ]
    },
    "depth": {
      title: "Depth",
      subtitle: "Add Order Spread and Liquidity",
      fields: [
        { name: "buyVolume", label: "Volume Range (Buy Orders)", type: "text", placeholder: "e.g., 100-500" },
        { name: "sellVolume", label: "Volume Range (Sell Orders)", type: "text", placeholder: "e.g., 100-500" },
        { name: "buyRange", label: "Buy Range (% below benchmark)", type: "number", placeholder: "2" },
        { name: "sellRange", label: "Sell Range (% above benchmark)", type: "number", placeholder: "2" },
        { name: "duration", label: "Duration (seconds)", type: "number", placeholder: "60" },
        { name: "buyOrders", label: "Number of Buy Orders", type: "number", placeholder: "5" },
        { name: "sellOrders", label: "Number of Sell Orders", type: "number", placeholder: "5" },
        { name: "benchmark", label: "Benchmark Price Mode", type: "select", placeholder: "Select mode", options: ["Current Price", "Fixed Price", "Swap Price"] }
      ],
      tips: [
        "Avoid too short durations and large sizes",
        "Recommended for liquidity enhancement"
      ]
    },
    "flash": {
      title: "Flash",
      subtitle: "Activate Order Book",
      fields: [
        { name: "flashInterval", label: "Flash Interval (seconds)", type: "number", placeholder: "10" },
        { name: "volumeRange", label: "Volume Range per Flash Order", type: "text", placeholder: "e.g., 50-200" },
        { name: "flashOrders", label: "Number of Flash Orders", type: "number", placeholder: "3" },
        { name: "gearRange", label: "Order Gear Range", type: "text", placeholder: "1-5" }
      ],
      tips: [
        "Avoid too short intervals to prevent exchange frequency limits"
      ]
    },
    "target-lift": {
      title: "Target Lift",
      subtitle: "Raise Price to Target",
      fields: [
        { name: "remarkName", label: "Remark Name", type: "text", placeholder: "My Lift Bot" },
        { name: "moneyLimit", label: "Money Limit (USDT)", type: "number", placeholder: "10000" },
        { name: "volumeRange", label: "Volume Range per Order", type: "text", placeholder: "e.g., 100-500" },
        { name: "fluctuation", label: "Fluctuation Range (±%)", type: "number", placeholder: "1" },
        { name: "maxSpread", label: "Max Spread Rate", type: "number", placeholder: "0.5" },
        { name: "duration", label: "Duration (minutes)", type: "number", placeholder: "60" },
        { name: "targetPrice", label: "Target Price", type: "number", placeholder: "1.50" }
      ],
      tips: [
        "Don't set volume or money limit too low",
        "Set smooth time interval for natural price movement"
      ]
    },
    "target-down": {
      title: "Target Down",
      subtitle: "Lower Price to Target",
      fields: [
        { name: "remarkName", label: "Remark Name", type: "text", placeholder: "My Down Bot" },
        { name: "moneyLimit", label: "Money Limit (USDT)", type: "number", placeholder: "10000" },
        { name: "volumeRange", label: "Volume Range per Order", type: "text", placeholder: "e.g., 100-500" },
        { name: "fluctuation", label: "Fluctuation Range (±%)", type: "number", placeholder: "1" },
        { name: "maxSpread", label: "Max Spread Rate", type: "number", placeholder: "0.5" },
        { name: "duration", label: "Duration (minutes)", type: "number", placeholder: "60" },
        { name: "targetPrice", label: "Target Price", type: "number", placeholder: "0.80" }
      ],
      tips: [
        "Don't set volume or money limit too low",
        "Set smooth time interval for natural price movement"
      ]
    },
    "oscillation": {
      title: "Oscillation",
      subtitle: "Create Wave Movement",
      fields: [
        { name: "remarkName", label: "Remark Name", type: "text", placeholder: "My Oscillation Bot" },
        { name: "moneyLimit", label: "Money Limit (USDT)", type: "number", placeholder: "10000" },
        { name: "volumeRange", label: "Volume Range", type: "text", placeholder: "e.g., 100-500" },
        { name: "fluctuation", label: "Fluctuation Range (±%)", type: "number", placeholder: "2" },
        { name: "maxSpread", label: "Max Spread Rate", type: "number", placeholder: "0.5" },
        { name: "duration", label: "Duration (minutes)", type: "number", placeholder: "120" },
        { name: "targetPrice", label: "Target Price (current price)", type: "number", placeholder: "1.00" }
      ],
      tips: [
        "Best for steady market motion simulation",
        "Target price should equal current price for oscillation"
      ]
    },
    "combined-follow": {
      title: "Combined Follow Mode",
      subtitle: "Follow Multiple Prices",
      fields: [
        { name: "priceA", label: "Price A Source", type: "select", placeholder: "Select source", options: ["Pancake", "BTC", "ETH", "BNB", "External API"] },
        { name: "priceB", label: "Price B Source", type: "select", placeholder: "Select source", options: ["Pancake", "BTC", "ETH", "BNB", "External API"] },
        { name: "operation", label: "Operation", type: "select", placeholder: "Select operation", options: ["+", "-", "×", "÷"] },
        { name: "ratio", label: "Ratio Multiplier", type: "number", placeholder: "1.0" },
        { name: "orderCount", label: "Order Count", type: "number", placeholder: "5" },
        { name: "volumeRange", label: "Volume Range per Order", type: "text", placeholder: "e.g., 100-500" },
        { name: "refreshInterval", label: "Refresh Interval (seconds)", type: "number", placeholder: "30" }
      ],
      tips: [
        "Follow Pancake, BTC, ETH or other exchange prices",
        "Combine multiple sources with mathematical operations"
      ]
    },
    "strict-follow": {
      title: "Strict Follow",
      subtitle: "Track Exact Price",
      fields: [
        { name: "priceSource", label: "Price A Source", type: "select", placeholder: "Select source", options: ["Pancake", "BTC", "ETH", "BNB", "External API"] },
        { name: "orderCount", label: "Order Count", type: "number", placeholder: "5" },
        { name: "volumeRange", label: "Volume Range", type: "text", placeholder: "e.g., 100-500" },
        { name: "refreshInterval", label: "Refresh Interval (seconds)", type: "number", placeholder: "30" }
      ],
      tips: [
        "Exactly follows the price from external source",
        "No modifications or calculations applied"
      ]
    },
    "proportional-follow": {
      title: "Proportional Follow",
      subtitle: "For ETF Use Only",
      fields: [
        { name: "priceSource", label: "Price A Source", type: "select", placeholder: "Select source", options: ["Pancake", "BTC", "ETH", "BNB", "External API"] },
        { name: "orderCount", label: "Order Count", type: "number", placeholder: "5" },
        { name: "volumeRange", label: "Volume Range", type: "text", placeholder: "e.g., 100-500" },
        { name: "refreshInterval", label: "Refresh Interval (seconds)", type: "number", placeholder: "30" },
        { name: "multiplier", label: "Multiplier Ratio", type: "number", placeholder: "1.0" },
        { name: "threshold", label: "Minimum Response Threshold", type: "number", placeholder: "0.01" }
      ],
      tips: [
        "Designed specifically for ETF trading",
        "Follows price with proportional multiplier"
      ]
    },
    "high-throw-bargain": {
      title: "High Throw Bargain",
      subtitle: "Buy Low, Sell High",
      fields: [
        { name: "remarkName", label: "Remark Name", type: "text", placeholder: "My HTB Bot" },
        { name: "totalTokens", label: "Total Token to Sell", type: "number", placeholder: "10000" },
        { name: "totalTime", label: "Total Time (minutes)", type: "number", placeholder: "1440" },
        { name: "floorPrice", label: "Absorption Price Floor", type: "number", placeholder: "0.50" },
        { name: "ceilingPrice", label: "Sell-off Price Ceiling", type: "number", placeholder: "1.50" },
        { name: "volumeRange", label: "Volume Range per Order", type: "text", placeholder: "e.g., 100-500" },
        { name: "checkInterval", label: "Price Check Interval (minutes)", type: "number", placeholder: "5" }
      ],
      tips: [
        "Automatically buys when price is low",
        "Sells when price reaches ceiling",
        "Best for ranging markets"
      ]
    }
  };

  const config = botConfigs[botType] || botConfigs["natural-brush"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`${config.title} bot started successfully!`);
    // onStart();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm"
         onClick={onBack}
         >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Bot List
        </Button>
      </div>

      <div>
        <h1>{config.title}</h1>
        <p className="text-muted-foreground">{config.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Bot Configuration</CardTitle>
            <CardDescription>
              Configure parameters for your {config.title} bot
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {config.fields.map((field) => (
                <div key={field.name} className="space-y-2">
                  <Label htmlFor={field.name}>{field.label}</Label>
                  {field.type === "select" ? (
                    <Select
                      value={formData[field.name] || ""}
                      onValueChange={(value) => setFormData({ ...formData, [field.name]: value })}
                    >
                      <SelectTrigger className="bg-input-background">
                        <SelectValue placeholder={field.placeholder} />
                      </SelectTrigger>
                      <SelectContent>
                        {field.options?.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id={field.name}
                      type={field.type}
                      placeholder={field.placeholder}
                      value={formData[field.name] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="bg-input-background"
                    />
                  )}
                </div>
              ))}

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1">
                  Start Bot
                </Button>
                <Button type="button" variant="outline" className="flex-1"
                 //onClick={onBack}
                 >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Tips Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Tips & Guidelines
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {config.tips.map((tip, index) => (
                <li key={index} className="text-sm text-muted-foreground flex gap-2">
                  <span className="text-primary">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
