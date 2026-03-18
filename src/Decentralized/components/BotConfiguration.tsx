import { useState } from "react";
import { Card, CardContent,  CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Slider } from "../../components/ui/slider";
import { Alert, AlertDescription } from "../../components/ui/alert";
import { Lightbulb, Save, Play, ArrowBigLeft } from "lucide-react";

interface BotConfigurationProps {
  botType: string;
  onStartBot: () => void;
}

export default function BotConfiguration({ botType, onStartBot }: BotConfigurationProps) {
  const [tokenPair, setTokenPair] = useState("");
  const [interval, setInterval] = useState("5");
  const [volumeMin, setVolumeMin] = useState("0.1");
  const [volumeMax, setVolumeMax] = useState("1.0");
  const [gasPrice, setGasPrice] = useState("5");
  const [gasLimit, setGasLimit] = useState("200000");
  const [slippage, setSlippage] = useState([2]);
  
  // Oscillation Bot specific
  const [buyPriceMin, setBuyPriceMin] = useState("");
  const [buyPriceMax, setBuyPriceMax] = useState("");
  const [sellPriceMin, setSellPriceMin] = useState("");
  const [sellPriceMax, setSellPriceMax] = useState("");
  const [maxTokens, setMaxTokens] = useState("");
  const [maxQuote, setMaxQuote] = useState("");
  const [runtime, setRuntime] = useState("");

  // Target Lift Bot specific
  const [targetPrice, setTargetPrice] = useState("");

  const getBotName = () => {
    const names: { [key: string]: string } = {
      brush: "Brush Bot",
      oscillation: "Oscillation Bot",
      "target-lift": "Target Lift Bot",
      "target-down": "Target Down Bot",
      bulldozer: "Bulldozer Bot",
      sharp: "Sharp Lift/Down Bot"
    };
    return names[botType] || "Bot";
  };

  const renderStrategyParameters = () => {
    if (botType === "oscillation") {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Oscillation Strategy Parameters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Buy Price Min</Label>
                <Input
                  type="number"
                  value={buyPriceMin}
                  onChange={(e) => setBuyPriceMin(e.target.value)}
                  placeholder="0.001"
                />
              </div>
              <div className="space-y-2">
                <Label>Buy Price Max</Label>
                <Input
                  type="number"
                  value={buyPriceMax}
                  onChange={(e) => setBuyPriceMax(e.target.value)}
                  placeholder="0.002"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Sell Price Min</Label>
                <Input
                  type="number"
                  value={sellPriceMin}
                  onChange={(e) => setSellPriceMin(e.target.value)}
                  placeholder="0.002"
                />
              </div>
              <div className="space-y-2">
                <Label>Sell Price Max</Label>
                <Input
                  type="number"
                  value={sellPriceMax}
                  onChange={(e) => setSellPriceMax(e.target.value)}
                  placeholder="0.003"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Max Tokens to Use</Label>
              <Input
                type="number"
                value={maxTokens}
                onChange={(e) => setMaxTokens(e.target.value)}
                placeholder="1000"
              />
            </div>

            <div className="space-y-2">
              <Label>Max Quote Amount to Use</Label>
              <Input
                type="number"
                value={maxQuote}
                onChange={(e) => setMaxQuote(e.target.value)}
                placeholder="10"
              />
            </div>

            <div className="space-y-2">
              <Label>Total Runtime (minutes)</Label>
              <Input
                type="number"
                value={runtime}
                onChange={(e) => setRuntime(e.target.value)}
                placeholder="60"
              />
            </div>
          </CardContent>
        </Card>
      );
    }

    if (botType === "target-lift" || botType === "target-down") {
      return (
        <Card>
          <CardHeader>
            <CardTitle>Target Strategy Parameters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Target Price</Label>
              <Input
                type="number"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                placeholder="0.005"
              />
            </div>

            <div className="space-y-2">
              <Label>Stop Condition</Label>
              <Select defaultValue="target">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="target">When Target Reached</SelectItem>
                  <SelectItem value="manual">Manual Stop</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Runtime (minutes)</Label>
              <Input
                type="number"
                value={runtime}
                onChange={(e) => setRuntime(e.target.value)}
                placeholder="120"
              />
            </div>
          </CardContent>
        </Card>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      <div>
        <ArrowBigLeft className="cursor-pointer" onClick={() => window.history.back()} />
        <h1>Bot Configuration – {getBotName()}</h1>
        <p className="text-muted-foreground">Set parameters for your trading strategy</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Basic Setup</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Select Token Pair</Label>
            <Select value={tokenPair} onValueChange={setTokenPair}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a token pair" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BNB/ABC">BNB / ABC</SelectItem>
                <SelectItem value="BNB/XYZ">BNB / XYZ</SelectItem>
                <SelectItem value="BNB/DEF">BNB / DEF</SelectItem>
                <SelectItem value="ETH/USDT">ETH / USDT</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Choose Wallets</Label>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select wallets" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Wallets (4)</SelectItem>
                <SelectItem value="active">Active Only (3)</SelectItem>
                <SelectItem value="custom">Custom Selection</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Interval (minutes)</Label>
              <Input
                type="number"
                value={interval}
                onChange={(e) => setInterval(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Gas Price (Gwei)</Label>
              <Input
                type="number"
                value={gasPrice}
                onChange={(e) => setGasPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Volume Min</Label>
              <Input
                type="number"
                value={volumeMin}
                onChange={(e) => setVolumeMin(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Volume Max</Label>
              <Input
                type="number"
                value={volumeMax}
                onChange={(e) => setVolumeMax(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Gas Limit</Label>
            <Input
              type="number"
              value={gasLimit}
              onChange={(e) => setGasLimit(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Slippage: {slippage[0]}%</Label>
            <Slider
              value={slippage}
              onValueChange={setSlippage}
              min={0.5}
              max={10}
              step={0.5}
            />
          </div>
        </CardContent>
      </Card>

      {renderStrategyParameters()}

      <Alert>
        <Lightbulb className="h-4 w-4" />
        <AlertDescription>
          <div className="space-y-1">
            <p>• Avoid setting very small intervals — high gas usage.</p>
            <p>• Confirm 'Approve' is done before starting.</p>
          </div>
        </AlertDescription>
      </Alert>

      <div className="flex gap-3">
        <Button variant="outline">
          <Save className="mr-2 h-4 w-4" />
          Save Draft
        </Button>

      </div>
    </div>
  );
}
