import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { Download, RefreshCw } from "lucide-react";

export function DecentralizedTransactionLog() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [botName, setBotName] = useState("");
  const [tokenPair, setTokenPair] = useState("");
  const [wallet, setWallet] = useState("");
  const [actionType, setActionType] = useState("");

  const transactions = [
    {
      txHash: "0xabc...123",
      pair: "BNB/ABC",
      action: "Buy",
      volume: "1.2 ABC",
      price: "0.0012 BNB",
      gasUsed: "0.002 BNB",
      status: "Success",
      time: "2025-10-22 14:23:45"
    },
    {
      txHash: "0xdef...456",
      pair: "BNB/XYZ",
      action: "Sell",
      volume: "2.5 XYZ",
      price: "0.0025 BNB",
      gasUsed: "0.002 BNB",
      status: "Success",
      time: "2025-10-22 14:22:12"
    },
    {
      txHash: "0x789...xyz",
      pair: "BNB/ABC",
      action: "Buy",
      volume: "0.8 ABC",
      price: "0.0011 BNB",
      gasUsed: "0.002 BNB",
      status: "Success",
      time: "2025-10-22 14:20:33"
    },
    {
      txHash: "0x123...abc",
      pair: "BNB/DEF",
      action: "Sell",
      volume: "1.5 DEF",
      price: "0.0018 BNB",
      gasUsed: "0.002 BNB",
      status: "Success",
      time: "2025-10-22 14:18:54"
    },
    {
      txHash: "0x456...def",
      pair: "BNB/ABC",
      action: "Buy",
      volume: "2.0 ABC",
      price: "0.0013 BNB",
      gasUsed: "0.002 BNB",
      status: "Failed",
      time: "2025-10-22 14:15:22"
    },
    {
      txHash: "0x789...ghi",
      pair: "BNB/XYZ",
      action: "Sell",
      volume: "3.2 XYZ",
      price: "0.0024 BNB",
      gasUsed: "0.002 BNB",
      status: "Success",
      time: "2025-10-22 14:12:08"
    },
  ];

  const totalVolume = {
    token: "12.2 Tokens",
    bnb: "0.0143 BNB"
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Trade History</h1>
        <p className="text-muted-foreground">Historical record of all bot activities</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter Transactions</CardTitle>
          <CardDescription>Search and filter trading history</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Date From</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="bg-input-background"
              />
            </div>

            <div className="space-y-2">
              <Label>Date To</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="bg-input-background"
              />
            </div>

            <div className="space-y-2">
              <Label>Bot Name</Label>
              <Select value={botName} onValueChange={setBotName}>
                <SelectTrigger>
                  <SelectValue placeholder="All Bots" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Bots</SelectItem>
                  <SelectItem value="oscillation-1">Oscillation-1</SelectItem>
                  <SelectItem value="target-lift-1">Target-Lift-1</SelectItem>
                  <SelectItem value="brush-1">Brush-1</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Token Pair</Label>
              <Select value={tokenPair} onValueChange={setTokenPair}>
                <SelectTrigger>
                  <SelectValue placeholder="All Pairs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Pairs</SelectItem>
                  <SelectItem value="BNB/ABC">BNB/ABC</SelectItem>
                  <SelectItem value="BNB/XYZ">BNB/XYZ</SelectItem>
                  <SelectItem value="BNB/DEF">BNB/DEF</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Wallet</Label>
              <Select value={wallet} onValueChange={setWallet}>
                <SelectTrigger>
                  <SelectValue placeholder="All Wallets" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Wallets</SelectItem>
                  <SelectItem value="0x1234">0x1234...5678</SelectItem>
                  <SelectItem value="0xabcd">0xabcd...ef01</SelectItem>
                  <SelectItem value="0x9876">0x9876...5432</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Action Type</Label>
              <Select value={actionType} onValueChange={setActionType}>
                <SelectTrigger>
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="buy">Buy</SelectItem>
                  <SelectItem value="sell">Sell</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <Button variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Button variant="secondary">
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>All executed trades</CardDescription>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Total Volume Traded: </span>
              <span>{totalVolume.token} / {totalVolume.bnb}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tx Hash</TableHead>
                  <TableHead>Token Pair</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Volume</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Gas Used</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-mono">{tx.txHash}</TableCell>
                    <TableCell>{tx.pair}</TableCell>
                    <TableCell>
                      <Badge variant={tx.action === "Buy" ? "default" : "secondary"}>
                        {tx.action}
                      </Badge>
                    </TableCell>
                    <TableCell>{tx.volume}</TableCell>
                    <TableCell>{tx.price}</TableCell>
                    <TableCell>{tx.gasUsed}</TableCell>
                    <TableCell>
                      <Badge variant={tx.status === "Success" ? "default" : "destructive"}>
                        {tx.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{tx.time}</TableCell>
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
