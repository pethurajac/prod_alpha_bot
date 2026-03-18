import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Badge } from "../../components/ui/badge";
import { Switch } from "../../components/ui/switch";
import { Checkbox } from "../../components/ui/checkbox";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Plus, Upload, CheckCircle, AlertCircle, Copy, Check, Edit2, Trash2, X } from "lucide-react";
import { Alert, AlertDescription } from "../../components/ui/alert";
import { AddWalletModal, ImportedWallet } from "./AddWalletModal";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../../components/ui/alert-dialog";

interface Wallet {
  id: string | number;
  address: string;
  label?: string;
  balance: string;
  token?: string;
  status: boolean;
  gasLeft: string;
  selected: boolean;
  network?: string;
  tags?: string[];
  importStatus?: "imported" | "needs-gas" | "error";
}

export default function WalletManagement() {
  const [wallets, setWallets] = useState<Wallet[]>([
    { id: 1, address: "0x1234...5678", label: "", balance: "12.5 BNB", token: "ABC", status: true, gasLeft: "0.5 BNB", selected: false, network: "bsc", tags: [] },
    { id: 2, address: "0xabcd...ef01", label: "", balance: "8.3 BNB", token: "XYZ", status: true, gasLeft: "0.3 BNB", selected: false, network: "bsc", tags: [] },
    { id: 3, address: "0x9876...5432", label: "", balance: "5.2 BNB", token: "DEF", status: false, gasLeft: "0.2 BNB", selected: false, network: "bsc", tags: [] },
    { id: 4, address: "0x4567...89ab", label: "", balance: "15.7 BNB", token: "GHI", status: true, gasLeft: "0.6 BNB", selected: false, network: "bsc", tags: [] },
  ]);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState<string>("");
  const [editingLabel, setEditingLabel] = useState<string | number | null>(null);
  const [editLabelValue, setEditLabelValue] = useState("");
  const [walletToRemove, setWalletToRemove] = useState<Wallet | null>(null);
  const [showFirstTimeChecklist, setShowFirstTimeChecklist] = useState(wallets?.length <= 4);

  const toggleWalletStatus = (id: string | number) => {
    setWallets(wallets.map(w => w.id === id ? { ...w, status: !w.status } : w));
  };

  const toggleWalletSelection = (id: string | number) => {
    setWallets(wallets.map(w => w.id === id ? { ...w, selected: !w.selected } : w));
  };

  const toggleSelectAll = () => {
    const allSelected = wallets.every(w => w.selected);
    setWallets(wallets.map(w => ({ ...w, selected: !allSelected })));
  };

  const enableSelected = () => {
    setWallets(wallets.map(w => w.selected ? { ...w, status: true } : w));
  };

  const disableSelected = () => {
    setWallets(wallets.map(w => w.selected ? { ...w, status: false } : w));
  };

  const handleWalletsImported = (imported: ImportedWallet[]) => {
    const newWallets: Wallet[] = imported.map(w => ({
      id: w.id,
      address: w.address,
      label: w.label,
      balance: w.balance,
      token: "",
      status: w.enabledForTrading,
      gasLeft: w.gasLeft,
      selected: false,
      network: w.network,
      tags: w.tags,
      importStatus: w.status,
    }));

    setWallets([...wallets, ...newWallets]);

    // Show toast notification
    const needsGasCount = imported.filter(w => w.status === "needs-gas")?.length;
    toast.success("Wallet(s) added", {
      description: `${imported?.length} wallet(s) imported.${needsGasCount > 0 ? ` ${needsGasCount} wallet(s) require gas.` : ""}`,
      action: {
        label: "View Wallets",
        onClick: () => {},
      },
    });
  };

  const copyToClipboard = (address: string) => {
    navigator.clipboard.writeText(address);
    setCopiedAddress(address);
    setTimeout(() => setCopiedAddress(""), 2000);
  };

  const startEditLabel = (id: string | number, currentLabel: string) => {
    setEditingLabel(id);
    setEditLabelValue(currentLabel);
  };

  const saveLabel = (id: string | number) => {
    setWallets(wallets.map(w => w.id === id ? { ...w, label: editLabelValue } : w));
    setEditingLabel(null);
  };

  const removeWallet = (wallet: Wallet) => {
    setWalletToRemove(wallet);
  };

  const confirmRemoveWallet = () => {
    if (walletToRemove) {
      setWallets(wallets.filter(w => w.id !== walletToRemove.id));
      setWalletToRemove(null);
      toast.success("Wallet removed", {
        description: `Wallet ${walletToRemove.address} has been deleted from the app.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Wallets & Addresses</h1>
        <p className="text-muted-foreground">Manage your trading wallets</p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Use fresh wallets with limited funds to reduce operational risk.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Wallet Management</CardTitle>
              <CardDescription>Add and manage multiple wallet addresses</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setShowAddModal(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add New Wallet
              </Button>
              <Button variant="outline" onClick={() => setShowAddModal(true)}>
                <Upload className="mr-2 h-4 w-4" />
                Import from File
              </Button>
              <Button variant="secondary">
                <CheckCircle className="mr-2 h-4 w-4" />
                Approve All Tokens
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={toggleSelectAll}>
              Select All
            </Button>
            <Button variant="outline" size="sm" onClick={enableSelected}>
              Enable Selected
            </Button>
            <Button variant="outline" size="sm" onClick={disableSelected}>
              Disable Selected
            </Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>#</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Label</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Gas Left</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Trading</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wallets.map((wallet, index) => {
                  const gasValue = parseFloat(wallet.gasLeft.split(" ")[0]);
                  const gasLow = gasValue < 0.01;
                  
                  return (
                    <TableRow key={wallet.id}>
                      <TableCell>
                        <Checkbox
                          checked={wallet.selected}
                          onCheckedChange={() => toggleWalletSelection(wallet.id)}
                        />
                      </TableCell>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs">{wallet.address}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => copyToClipboard(wallet.address)}
                          >
                            {copiedAddress === wallet.address ? (
                              <Check className="h-3 w-3 text-green-500" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        {editingLabel === wallet.id ? (
                          <div className="flex items-center gap-1">
                            <Input
                              value={editLabelValue}
                              onChange={(e) => setEditLabelValue(e.target.value)}
                              className="h-7 w-32"
                              autoFocus
                              onBlur={() => saveLabel(wallet.id)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveLabel(wallet.id);
                                if (e.key === "Escape") setEditingLabel(null);
                              }}
                            />
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <span className="text-xs">{wallet.label || "-"}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => startEditLabel(wallet.id, wallet.label || "")}
                            >
                              <Edit2 className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-xs">{wallet.balance}</TableCell>
                      <TableCell>
                        <span className={gasLow ? "text-destructive text-xs" : "text-xs"}>
                          {wallet.gasLeft}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            wallet.importStatus === "needs-gas" 
                              ? "secondary" 
                              : wallet.importStatus === "imported" 
                              ? "default" 
                              : wallet.status 
                              ? "default" 
                              : "secondary"
                          }
                        >
                          {wallet.importStatus === "needs-gas" 
                            ? "Needs Gas" 
                            : wallet.importStatus === "imported" 
                            ? "Imported" 
                            : wallet.status 
                            ? "Active" 
                            : "Disabled"}
                        </Badge>
                        {wallet.tags && wallet?.tags?.length > 0 && (
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {wallet.tags.map(tag => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={wallet.status}
                          onCheckedChange={() => toggleWalletStatus(wallet.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" className="h-7 px-2">
                            <CheckCircle className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-7 px-2 text-destructive"
                            onClick={() => removeWallet(wallet)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* First-time Import Checklist */}
      {showFirstTimeChecklist && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Important: Before running bots</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFirstTimeChecklist(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <CardDescription>Complete these steps to ensure successful bot trading</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <Checkbox id="check1" />
              <div className="space-y-1">
                <Label htmlFor="check1" className="cursor-pointer">
                  Approve token pair for each wallet
                </Label>
                <p className="text-xs text-muted-foreground">
                  <Button variant="link" className="h-auto p-0 text-xs text-primary">
                    Go to Token Approval
                  </Button>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox id="check2" />
              <div className="space-y-1">
                <Label htmlFor="check2" className="cursor-pointer">
                  Ensure gas reserve (recommended: 0.01 BNB)
                </Label>
                <p className="text-xs text-muted-foreground">
                  Make sure each wallet has enough gas to execute trades
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox id="check3" />
              <div className="space-y-1">
                <Label htmlFor="check3" className="cursor-pointer">
                  Tag addresses for bulk control
                </Label>
                <p className="text-xs text-muted-foreground">
                  Use tags like "bot", "staging", or "production" to manage groups
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox id="check4" />
              <div className="space-y-1">
                <Label htmlFor="check4" className="cursor-pointer">
                  Enable trading toggle for wallets you want active
                </Label>
                <p className="text-xs text-muted-foreground">
                  Only enabled wallets will be used in bot trading operations
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Wallet Modal */}
      <AddWalletModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onWalletsImported={handleWalletsImported}
      />

      {/* Remove Wallet Confirmation */}
      <AlertDialog open={!!walletToRemove} onOpenChange={() => setWalletToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove wallet {walletToRemove?.address}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete it from the app only. Your actual wallet and funds will not be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemoveWallet} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
