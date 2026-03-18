import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Badge } from "../../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { TradingViewChart } from "./TradingViewChart";
import { ScrollArea } from "../../components/ui/scroll-area";

const TRADING_PAIRS = [
  { symbol: "BTCUSDT", display: "BTC/USDT" },
  { symbol: "ETHUSDT", display: "ETH/USDT" },
  { symbol: "BNBUSDT", display: "BNB/USDT" },
  { symbol: "SOLUSDT", display: "SOL/USDT" },
  { symbol: "ADAUSDT", display: "ADA/USDT" },
];

export default function Trade() {
  const [selectedPair, setSelectedPair] = useState("BTCUSDT");
  const [orderType, setOrderType] = useState<"limit" | "market">("limit");
  const [amount, setAmount] = useState("");
  const [price, setPrice] = useState("");
  const [total, setTotal] = useState("");
  const [orderBook, setOrderBook] = useState<{ asks: any[], bids: any[] }>({ asks: [], bids: [] });

  // Mock order book data (in production, this would come from WebSocket)
  useEffect(() => {
    const mockOrderBook = {
      asks: Array.from({ length: 15 }, (_, i) => ({
        price: (57900 + i * 0.5).toFixed(1),
        amount: (Math.random() * 2).toFixed(2),
        total: (Math.random() * 100).toFixed(0)
      })),
      bids: Array.from({ length: 15 }, (_, i) => ({
        price: (57900 - i * 0.5).toFixed(1),
        amount: (Math.random() * 2).toFixed(2),
        total: (Math.random() * 100).toFixed(0)
      }))
    };
    setOrderBook(mockOrderBook);
  }, [selectedPair]);

  const recentOrders = [
    { time: "14:23:45", pair: "BTC/USDT", side: "Buy", type: "Limit", price: "57,927.2", amount: "0.0012", filled: "100%", status: "Filled" },
    { time: "14:22:12", pair: "BTC/USDT", side: "Sell", type: "Market", price: "57,928.5", amount: "0.0008", filled: "100%", status: "Filled" },
    { time: "14:20:33", pair: "ETH/USDT", side: "Buy", type: "Limit", price: "2,345.60", amount: "0.5", filled: "50%", status: "Partial" },
    { time: "14:18:54", pair: "BTC/USDT", side: "Buy", type: "Limit", price: "57,900.0", amount: "0.0015", filled: "0%", status: "Open" },
  ];

  const openOrders = [
    { pair: "BTC/USDT", side: "Buy", type: "Limit", price: "57,900.0", amount: "0.0015", filled: "0%", status: "Open" },
    { pair: "ETH/USDT", side: "Buy", type: "Limit", price: "2,345.60", amount: "0.5", filled: "50%", status: "Partial" },
  ];

  const tradeHistory = [
    { time: "14:23:45", pair: "BTC/USDT", side: "Buy", price: "57,927.2", amount: "0.0012", fee: "0.00000012 BTC" },
    { time: "14:22:12", pair: "BTC/USDT", side: "Sell", price: "57,928.5", amount: "0.0008", fee: "0.046 USDT" },
    { time: "14:20:33", pair: "ETH/USDT", side: "Buy", price: "2,345.60", amount: "0.25", fee: "0.00000025 ETH" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1>Trade</h1>
        <p className="text-muted-foreground">Real-time trading with advanced charting</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Chart Section */}
        <div className="lg:col-span-3">
          <Card className="h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Select value={selectedPair} onValueChange={setSelectedPair}>
                  <SelectTrigger className="w-[200px]">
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
                height={550}
              />
            </CardContent>
          </Card>
        </div>

        {/* Order Book & Trading Panel */}
        <div className="space-y-4">
          {/* Order Book */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Order Book</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[300px]">
                <div className="px-4">
                  <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground pb-2 sticky top-0 bg-card">
                    <div>Price(USDT)</div>
                    <div className="text-right">Amount(BTC)</div>
                    <div className="text-right">Total</div>
                  </div>
                  
                  {/* Asks (Sell orders) */}
                  {orderBook.asks.slice(0, 8).reverse().map((ask, i) => (
                    <div key={`ask-${i}`} className="grid grid-cols-3 gap-2 text-xs py-1 hover:bg-muted/50">
                      <div className="text-red-500">{ask.price}</div>
                      <div className="text-right">{ask.amount}</div>
                      <div className="text-right">{ask.total}</div>
                    </div>
                  ))}
                  
                  {/* Current Price */}
                  <div className="py-2 my-1 text-center border-y border-border">
                    <span className="text-green-500">57,927.2</span>
                  </div>
                  
                  {/* Bids (Buy orders) */}
                  {orderBook.bids.slice(0, 8).map((bid, i) => (
                    <div key={`bid-${i}`} className="grid grid-cols-3 gap-2 text-xs py-1 hover:bg-muted/50">
                      <div className="text-green-500">{bid.price}</div>
                      <div className="text-right">{bid.amount}</div>
                      <div className="text-right">{bid.total}</div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Trading Panel */}
          <Card>
            <CardHeader className="pb-3">
              <Tabs defaultValue="buy" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="buy" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-500">
                    Open Long
                  </TabsTrigger>
                  <TabsTrigger value="sell" className="data-[state=active]:bg-red-500/20 data-[state=active]:text-red-500">
                    Open Short
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="buy" className="space-y-3 mt-4">
                  <div className="flex gap-2">
                    <Button 
                      variant={orderType === "limit" ? "default" : "outline"} 
                      size="sm"
                      className="flex-1"
                      onClick={() => setOrderType("limit")}
                    >
                      Limit
                    </Button>
                    <Button 
                      variant={orderType === "market" ? "default" : "outline"} 
                      size="sm"
                      className="flex-1"
                      onClick={() => setOrderType("market")}
                    >
                      Market
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Available: 0.00000000 BTC</Label>
                  </div>

                  {orderType === "limit" && (
                    <div className="space-y-2">
                      <Label className="text-xs">Price</Label>
                      <Input 
                        type="number" 
                        placeholder="0.00" 
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label className="text-xs">Amount</Label>
                    <Input 
                      type="number" 
                      placeholder="0.00000000" 
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Total (USDT)</Label>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      value={total}
                      onChange={(e) => setTotal(e.target.value)}
                    />
                  </div>

                  <Button className="w-full bg-green-500 hover:bg-green-600">
                    Open Long
                  </Button>
                </TabsContent>
                <TabsContent value="sell" className="space-y-3 mt-4">
                  <div className="flex gap-2">
                    <Button 
                      variant={orderType === "limit" ? "default" : "outline"} 
                      size="sm"
                      className="flex-1"
                      onClick={() => setOrderType("limit")}
                    >
                      Limit
                    </Button>
                    <Button 
                      variant={orderType === "market" ? "default" : "outline"} 
                      size="sm"
                      className="flex-1"
                      onClick={() => setOrderType("market")}
                    >
                      Market
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Available: 0.00000000 BTC</Label>
                  </div>

                  {orderType === "limit" && (
                    <div className="space-y-2">
                      <Label className="text-xs">Price</Label>
                      <Input 
                        type="number" 
                        placeholder="0.00" 
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label className="text-xs">Amount</Label>
                    <Input 
                      type="number" 
                      placeholder="0.00000000" 
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Total (USDT)</Label>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      value={total}
                      onChange={(e) => setTotal(e.target.value)}
                    />
                  </div>

                  <Button className="w-full bg-red-500 hover:bg-red-600">
                    Open Short
                  </Button>
                </TabsContent>
              </Tabs>
            </CardHeader>
          </Card>

          {/* Assets */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Assets</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Equity</span>
                <span>0.00000000 BTC</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Account Balance</span>
                <span>0.00000000 BTC</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Unrealized PnL</span>
                <span className="text-green-500">+0.00 BTC</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Orders and History Section */}
      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="open" className="w-full">
            <div className="border-b border-border">
              <TabsList className="h-auto p-0 bg-transparent rounded-none">
                <TabsTrigger value="open" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                  Open Orders ({openOrders?.length})
                </TabsTrigger>
                <TabsTrigger value="history" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                  Order History
                </TabsTrigger>
                <TabsTrigger value="trades" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                  Trade History
                </TabsTrigger>
                <TabsTrigger value="recent" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary">
                  Recent Orders
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="open" className="p-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pair</TableHead>
                    <TableHead>Side</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Filled</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {openOrders.map((order, index) => (
                    <TableRow key={index}>
                      <TableCell>{order.pair}</TableCell>
                      <TableCell>
                        <Badge variant={order.side === "Buy" ? "default" : "secondary"}>
                          {order.side}
                        </Badge>
                      </TableCell>
                      <TableCell>{order.type}</TableCell>
                      <TableCell>{order.price}</TableCell>
                      <TableCell>{order.amount}</TableCell>
                      <TableCell>{order.filled}</TableCell>
                      <TableCell>
                        <Badge variant={order.status === "Open" ? "outline" : "secondary"}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="destructive" size="sm">Cancel</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="history" className="p-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Pair</TableHead>
                    <TableHead>Side</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Filled</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order, index) => (
                    <TableRow key={index}>
                      <TableCell>{order.time}</TableCell>
                      <TableCell>{order.pair}</TableCell>
                      <TableCell>
                        <Badge variant={order.side === "Buy" ? "default" : "secondary"}>
                          {order.side}
                        </Badge>
                      </TableCell>
                      <TableCell>{order.type}</TableCell>
                      <TableCell>{order.price}</TableCell>
                      <TableCell>{order.amount}</TableCell>
                      <TableCell>{order.filled}</TableCell>
                      <TableCell>
                        <Badge variant={order.status === "Filled" ? "default" : order.status === "Partial" ? "secondary" : "outline"}>
                          {order.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="trades" className="p-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Pair</TableHead>
                    <TableHead>Side</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Fee</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tradeHistory.map((trade, index) => (
                    <TableRow key={index}>
                      <TableCell>{trade.time}</TableCell>
                      <TableCell>{trade.pair}</TableCell>
                      <TableCell>
                        <Badge variant={trade.side === "Buy" ? "default" : "secondary"}>
                          {trade.side}
                        </Badge>
                      </TableCell>
                      <TableCell>{trade.price}</TableCell>
                      <TableCell>{trade.amount}</TableCell>
                      <TableCell>{trade.fee}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="recent" className="p-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Pair</TableHead>
                    <TableHead>Side</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Filled</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order, index) => (
                    <TableRow key={index}>
                      <TableCell>{order.time}</TableCell>
                      <TableCell>{order.pair}</TableCell>
                      <TableCell>
                        <Badge variant={order.side === "Buy" ? "default" : "secondary"}>
                          {order.side}
                        </Badge>
                      </TableCell>
                      <TableCell>{order.type}</TableCell>
                      <TableCell>{order.price}</TableCell>
                      <TableCell>{order.amount}</TableCell>
                      <TableCell>{order.filled}</TableCell>
                      <TableCell>
                        <Badge variant={order.status === "Filled" ? "default" : order.status === "Partial" ? "secondary" : "outline"}>
                          {order.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
