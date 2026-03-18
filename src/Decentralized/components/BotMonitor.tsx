import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Pause, Square, Edit, Play } from "lucide-react";
import { TradingViewChart } from "./TradingViewChart";


const TRADING_PAIRS = [
  { symbol: "BTCUSDT", display: "BTC/USDT" },
  { symbol: "ETHUSDT", display: "ETH/USDT" },
  { symbol: "BNBUSDT", display: "BNB/USDT" },
  { symbol: "SOLUSDT", display: "SOL/USDT" },
  { symbol: "ADAUSDT", display: "ADA/USDT" },
];

export default function DecentralizedBotMonitor() {
  const [selectedPair, setSelectedPair] = useState("BTCUSDT");
  const [bots, setBots] = useState([
    {
      id: 1,
      name: "Oscillation-1",
      type: "Oscillation Bot",
      status: "Running",
      runtime: 3247,
      pair: "BNB/ABC",
      wallets: 3,
      trades: 127,
      pl: "+12.5 BNB"
    },
    {
      id: 2,
      name: "Target-Lift-1",
      type: "Target Lift Bot",
      status: "Running",
      runtime: 1823,
      pair: "BNB/XYZ",
      wallets: 2,
      trades: 84,
      pl: "+8.3 BNB"
    },
    {
      id: 3,
      name: "Brush-1",
      type: "Brush Bot",
      status: "Paused",
      runtime: 5412,
      pair: "BNB/DEF",
      wallets: 4,
      trades: 203,
      pl: "+15.7 BNB"
    }
  ]);

  const [transactions, setTransactions] = useState([
    { time: "14:23:45", wallet: "0x1234...5678", action: "Buy", amount: "1.2 ABC", price: "0.0012", gas: "0.002 BNB", status: "Success" },
    { time: "14:22:12", wallet: "0xabcd...ef01", action: "Sell", amount: "2.5 XYZ", price: "0.0025", gas: "0.002 BNB", status: "Success" },
    { time: "14:20:33", wallet: "0x1234...5678", action: "Buy", amount: "0.8 ABC", price: "0.0011", gas: "0.002 BNB", status: "Success" },
    { time: "14:18:54", wallet: "0x9876...5432", action: "Sell", amount: "1.5 DEF", price: "0.0018", gas: "0.002 BNB", status: "Success" },
  ]);

  const priceData = [
    { time: "10:00", price: 0.0010 },
    { time: "10:30", price: 0.0012 },
    { time: "11:00", price: 0.0011 },
    { time: "11:30", price: 0.0015 },
    { time: "12:00", price: 0.0014 },
    { time: "12:30", price: 0.0017 },
    { time: "13:00", price: 0.0016 },
    { time: "13:30", price: 0.0019 },
    { time: "14:00", price: 0.0018 },
    { time: "14:30", price: 0.0021 },
  ];

  const volumeData = [
    { interval: "1", volume: 120 },
    { interval: "2", volume: 98 },
    { interval: "3", volume: 145 },
    { interval: "4", volume: 87 },
    { interval: "5", volume: 163 },
    { interval: "6", volume: 134 },
  ];

  const formatRuntime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleBotStatus = (id: number) => {
    setBots(bots.map(bot => 
      bot.id === id 
        ? { ...bot, status: bot.status === "Running" ? "Paused" : "Running" }
        : bot
    ));
  };

  const stopBot = (id: number) => {
    setBots(bots.map(bot => 
      bot.id === id 
        ? { ...bot, status: "Stopped" }
        : bot
    ));
  };

  // Simulate runtime counter
  useEffect(() => {
    const interval = setInterval(() => {
      setBots(prevBots => 
        prevBots.map(bot => 
          bot.status === "Running" 
            ? { ...bot, runtime: bot.runtime + 1 }
            : bot
        )
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1>Active Bots</h1>
        <p className="text-muted-foreground">Monitor running bots and live trading activity</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {bots.map((bot) => (
          <Card key={bot.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{bot.name}</CardTitle>
                  <CardDescription>{bot.type}</CardDescription>
                </div>
                <Badge variant={bot.status === "Running" ? "default" : bot.status === "Paused" ? "secondary" : "destructive"}>
                  {bot.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Running Time</span>
                  <span className="font-mono">{formatRuntime(bot.runtime)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Token Pair</span>
                  <span>{bot.pair}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Wallets Used</span>
                  <span>{bot.wallets}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Trades Executed</span>
                  <span>{bot.trades}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">P/L Summary</span>
                  <span className="text-green-500">{bot.pl}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => toggleBotStatus(bot.id)}
                >
                  {bot.status === "Running" ? (
                    <>
                      <Pause className="mr-1 h-3 w-3" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="mr-1 h-3 w-3" />
                      Resume
                    </>
                  )}
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive" 
                  className="flex-1"
                  onClick={() => stopBot(bot.id)}
                >
                  <Square className="mr-1 h-3 w-3" />
                  Stop
                </Button>
                <Button size="sm" variant="ghost">
                  <Edit className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Live Chart with Pair Selection */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Live Market Chart</CardTitle>
              <CardDescription>Real-time price movements</CardDescription>
            </div>
            <Select value={selectedPair} onValueChange={setSelectedPair}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TRADING_PAIRS.map((pair) => (
                  <SelectItem key={pair.symbol} value={pair.symbol}>
                    {pair.display}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <TradingViewChart 
            symbol={selectedPair} 
            title={TRADING_PAIRS.find(p => p.symbol === selectedPair)?.display}
            showHeader={false}
            height={450}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Token Price vs. Trades</CardTitle>
            <CardDescription>Price movement with executed trades</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={priceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A3448" />
                <XAxis dataKey="time" stroke="#9BA5B7" />
                <YAxis stroke="#9BA5B7" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1E2639', 
                    border: '1px solid rgba(155, 165, 183, 0.2)',
                    borderRadius: '0.5rem'
                  }}
                />
                <Line type="monotone" dataKey="price" stroke="#006AFE" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Volume Traded per Interval</CardTitle>
            <CardDescription>Trading volume distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={volumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A3448" />
                <XAxis dataKey="interval" stroke="#9BA5B7" />
                <YAxis stroke="#9BA5B7" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1E2639', 
                    border: '1px solid rgba(155, 165, 183, 0.2)',
                    borderRadius: '0.5rem'
                  }}
                />
                <Bar dataKey="volume" fill="#006AFE" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Live Transaction Feed</CardTitle>
          <CardDescription>Real-time trading activity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Wallet</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Gas Used</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx, index) => (
                  <TableRow key={index}>
                    <TableCell>{tx.time}</TableCell>
                    <TableCell className="font-mono">{tx.wallet}</TableCell>
                    <TableCell>
                      <Badge variant={tx.action === "Buy" ? "default" : "secondary"}>
                        {tx.action}
                      </Badge>
                    </TableCell>
                    <TableCell>{tx.amount}</TableCell>
                    <TableCell>{tx.price}</TableCell>
                    <TableCell>{tx.gas}</TableCell>
                    <TableCell>
                      <Badge variant="default">{tx.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
