import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Switch } from "../../components/ui/switch";
import { Badge } from "../../components/ui/badge";
import { Save, RotateCcw, Plus, X } from "lucide-react";

export default function Settings() {
  const [defaultGasPrice, setDefaultGasPrice] = useState("5");
  const [defaultSlippage, setDefaultSlippage] = useState("2");
  const [defaultInterval, setDefaultInterval] = useState("5");
  const [maxTokensPerBot, setMaxTokensPerBot] = useState("1000");
  const [maxRuntime, setMaxRuntime] = useState("120");
  const [stopOnPriceDrop, setStopOnPriceDrop] = useState(false);
  const [priceDropPercent, setPriceDropPercent] = useState("10");
  const [notificationEmail, setNotificationEmail] = useState("");

  const [ipWhitelist, setIpWhitelist] = useState([
    "192.168.1.1",
    "10.0.0.5"
  ]);
  const [newIp, setNewIp] = useState("");

  const addIp = () => {
    if (newIp && !ipWhitelist.includes(newIp)) {
      setIpWhitelist([...ipWhitelist, newIp]);
      setNewIp("");
    }
  };

  const removeIp = (ip: string) => {
    setIpWhitelist(ipWhitelist.filter(item => item !== ip));
  };

  const handleSave = () => {
    // Save settings logic here
  };

  const handleReset = () => {
    setDefaultGasPrice("5");
    setDefaultSlippage("2");
    setDefaultInterval("5");
    setMaxTokensPerBot("1000");
    setMaxRuntime("120");
    setStopOnPriceDrop(false);
    setPriceDropPercent("10");
    setNotificationEmail("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Settings</h1>
        <p className="text-muted-foreground">Manage system preferences and risk limits</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
          <CardDescription>Default parameters for bot configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Default Gas Price (Gwei)</Label>
              <Input
                type="number"
                value={defaultGasPrice}
                onChange={(e) => setDefaultGasPrice(e.target.value)}
                className="bg-input-background"
              />
            </div>

            <div className="space-y-2">
              <Label>Default Slippage (%)</Label>
              <Input
                type="number"
                value={defaultSlippage}
                onChange={(e) => setDefaultSlippage(e.target.value)}
                className="bg-input-background"
              />
            </div>

            <div className="space-y-2">
              <Label>Default Interval (minutes)</Label>
              <Input
                type="number"
                value={defaultInterval}
                onChange={(e) => setDefaultInterval(e.target.value)}
                className="bg-input-background"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Risk Controls</CardTitle>
          <CardDescription>Safety limits and automatic stop conditions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Max Tokens per Bot</Label>
              <Input
                type="number"
                value={maxTokensPerBot}
                onChange={(e) => setMaxTokensPerBot(e.target.value)}
                className="bg-input-background"
              />
            </div>

            <div className="space-y-2">
              <Label>Max Runtime (minutes)</Label>
              <Input
                type="number"
                value={maxRuntime}
                onChange={(e) => setMaxRuntime(e.target.value)}
                className="bg-input-background"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="space-y-1">
              <Label>Stop All Bots on Price Drop</Label>
              <p className="text-sm text-muted-foreground">
                Automatically stop all bots if price drops below threshold
              </p>
            </div>
            <Switch
              checked={stopOnPriceDrop}
              onCheckedChange={setStopOnPriceDrop}
            />
          </div>

          {stopOnPriceDrop && (
            <div className="space-y-2">
              <Label>Price Drop Threshold (%)</Label>
              <Input
                type="number"
                value={priceDropPercent}
                onChange={(e) => setPriceDropPercent(e.target.value)}
                className="bg-input-background"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>System Controls</CardTitle>
          <CardDescription>Access control and notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>IP Whitelist</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Enter IP address"
                value={newIp}
                onChange={(e) => setNewIp(e.target.value)}
                className="bg-input-background"
              />
              <Button onClick={addIp}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {ipWhitelist.map((ip) => (
                <Badge key={ip} variant="secondary" className="flex items-center gap-1">
                  {ip}
                  <button
                    onClick={() => removeIp(ip)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Notification Email</Label>
            <Input
              type="email"
              placeholder="your@email.com"
              value={notificationEmail}
              onChange={(e) => setNotificationEmail(e.target.value)}
              className="bg-input-background"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button onClick={handleSave}>
          <Save className="mr-2 h-4 w-4" />
          Save Settings
        </Button>
        <Button variant="outline" onClick={handleReset}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset Defaults
        </Button>
      </div>
    </div>
  );
}
