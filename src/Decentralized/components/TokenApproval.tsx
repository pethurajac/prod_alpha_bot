import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { Checkbox } from "../../components/ui/checkbox";
import { Alert, AlertDescription } from "../../components/ui/alert";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function TokenApproval() {
  const [selectedPair, setSelectedPair] = useState("");
  const [wallets, setWallets] = useState([
    { id: 1, address: "0x1234...5678", status: "Approved", selected: false },
    { id: 2, address: "0xabcd...ef01", status: "Pending", selected: false },
    { id: 3, address: "0x9876...5432", status: "Failed", selected: false },
    { id: 4, address: "0x4567...89ab", status: "Approved", selected: false },
  ]);

  const tokenPairs = ["BNB/ABC", "BNB/XYZ", "BNB/DEF", "ETH/USDT"];

  const toggleWalletSelection = (id: number) => {
    setWallets(wallets.map(w => w.id === id ? { ...w, selected: !w.selected } : w));
  };

  const toggleSelectAll = () => {
    const allSelected = wallets.every(w => w.selected);
    setWallets(wallets.map(w => ({ ...w, selected: !allSelected })));
  };

  const approveSelected = () => {
    setWallets(wallets.map(w => w.selected ? { ...w, status: "Approved", selected: false } : w));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Token Approval</h1>
        <p className="text-muted-foreground">Approve tokens for trading</p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Before starting a bot, each wallet must approve the token pair. You must have gas fees (BNB/ETH/MATIC) in your wallet for approval transactions.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Token Pair Selection</CardTitle>
          <CardDescription>Select the token pair you want to approve</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label>Select Token Pair</label>
            <Select value={selectedPair} onValueChange={setSelectedPair}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a token pair" />
              </SelectTrigger>
              <SelectContent>
                {tokenPairs.map((pair) => (
                  <SelectItem key={pair} value={pair}>
                    {pair}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Wallet Approvals</CardTitle>
              <CardDescription>Select wallets to approve for trading</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={approveSelected} disabled={!wallets.some(w => w.selected)}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Approve Selected
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Button variant="outline" size="sm" onClick={toggleSelectAll}>
              {wallets.every(w => w.selected) ? "Deselect All" : "Select All"}
            </Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>#</TableHead>
                  <TableHead>Wallet Address</TableHead>
                  <TableHead>Approval Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wallets.map((wallet, index) => (
                  <TableRow key={wallet.id}>
                    <TableCell>
                      <Checkbox
                        checked={wallet.selected}
                        onCheckedChange={() => toggleWalletSelection(wallet.id)}
                      />
                    </TableCell>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-mono">{wallet.address}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          wallet.status === "Approved"
                            ? "default"
                            : wallet.status === "Pending"
                            ? "outline"
                            : "destructive"
                        }
                      >
                        {wallet.status}
                      </Badge>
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
