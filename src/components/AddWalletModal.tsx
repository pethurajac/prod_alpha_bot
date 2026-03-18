import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "../components/ui/dialog";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Checkbox } from "../components/ui/checkbox";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Separator } from "../components/ui/separator";
import { AlertCircle, CheckCircle2, Loader2, AlertTriangle, Copy, Check } from "lucide-react";

interface AddWalletModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onWalletsImported: (wallets: ImportedWallet[]) => void;
}

export interface ImportedWallet {
  id: string;
  address: string;
  label: string;
  network: string;
  gasReserve: number;
  tags: string[];
  enabledForTrading: boolean;
  balance: string;
  gasLeft: string;
  status: "imported" | "needs-gas" | "error";
  error?: string;
}

type ImportStep = "form" | "confirm" | "processing" | "result";

interface FormData {
  label: string;
  privateKeys: string;
  network: string;
  customRpcUrl: string;
  customChainId: string;
  customCurrencySymbol: string;
  gasReserve: string;
  tags: string[];
  enableForTrading: boolean;
  securityAgreed: boolean;
}

interface ParsedWallet {
  privateKey: string;
  address: string;
  valid: boolean;
  error?: string;
}

const NETWORKS = [
  { value: "bsc", label: "Binance Smart Chain (BSC)", symbol: "BNB", chainId: "56" },
  { value: "eth", label: "Ethereum (ETH)", symbol: "ETH", chainId: "1" },
  { value: "polygon", label: "Polygon (MATIC)", symbol: "MATIC", chainId: "137" },
  { value: "avalanche", label: "Avalanche (AVAX)", symbol: "AVAX", chainId: "43114" },
  { value: "custom", label: "Custom RPC...", symbol: "", chainId: "" },
];

const AVAILABLE_TAGS = ["bot", "staging", "production", "testing", "backup"];

export function AddWalletModal({ open, onOpenChange, onWalletsImported }: AddWalletModalProps) {
  const [step, setStep] = useState<ImportStep>("form");
  const [formData, setFormData] = useState<FormData>({
    label: "",
    privateKeys: "",
    network: "",
    customRpcUrl: "",
    customChainId: "",
    customCurrencySymbol: "",
    gasReserve: "0.01",
    tags: [],
    enableForTrading: false,
    securityAgreed: false,
  });

  const [parsedWallets, setParsedWallets] = useState<ParsedWallet[]>([]);
  const [importResults, setImportResults] = useState<{
    success: ImportedWallet[];
    failed: ParsedWallet[];
  }>({ success: [], failed: [] });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copiedAddress, setCopiedAddress] = useState<string>("");

  useEffect(() => {
    if (!open) {
      // Reset state when modal closes
      setTimeout(() => {
        setStep("form");
        setFormData({
          label: "",
          privateKeys: "",
          network: "",
          customRpcUrl: "",
          customChainId: "",
          customCurrencySymbol: "",
          gasReserve: "0.01",
          tags: [],
          enableForTrading: false,
          securityAgreed: false,
        });
        setParsedWallets([]);
        setImportResults({ success: [], failed: [] });
        setErrors({});
      }, 300);
    }
  }, [open]);

  const selectedNetwork = NETWORKS.find(n => n.value === formData.network);
  const currencySymbol = formData.network === "custom" 
    ? formData.customCurrencySymbol || "TOKEN" 
    : selectedNetwork?.symbol || "";

  const validatePrivateKey = (key: string): boolean => {
    const hexPattern = /^(0x)?[a-fA-F0-9]{64}$/;
    const base64Pattern = /^[A-Za-z0-9+/]{43}=$/;
    return hexPattern.test(key) || base64Pattern.test(key);
  };

  const deriveAddress = (privateKey: string): string => {
    // Simulate address derivation (in real app, use ethers.js or web3.js)
    const hash = privateKey.slice(-8);
    return `0x${hash}...${hash.slice(0, 4)}`;
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.privateKeys.trim()) {
      newErrors.privateKeys = "Private key(s) are required";
    } else {
      const keys = formData.privateKeys.split(";").map(k => k.trim()).filter(k => k);
      const invalidKeys = keys.filter(k => !validatePrivateKey(k));
      if (invalidKeys?.length > 0) {
        newErrors.privateKeys = `Invalid private key format. Check that keys are complete and in hex format (0x...).`;
      }
    }

    if (!formData.network) {
      newErrors.network = "Network is required";
    }

    if (formData.network === "custom") {
      if (!formData.customRpcUrl) {
        newErrors.customRpcUrl = "RPC URL is required for custom network";
      }
      if (!formData.customChainId) {
        newErrors.customChainId = "Chain ID is required";
      }
      if (!formData.customCurrencySymbol) {
        newErrors.customCurrencySymbol = "Currency symbol is required";
      }
    }

    if (formData.gasReserve && parseFloat(formData.gasReserve) < 0) {
      newErrors.gasReserve = "Gas reserve must be 0 or greater";
    }

    if (!formData.securityAgreed) {
      newErrors.securityAgreed = "You must agree to the security terms";
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleImportClick = () => {
    if (!validateForm()) return;

    // Parse private keys
    const keys = formData.privateKeys.split(";").map(k => k.trim()).filter(k => k);
    const parsed: ParsedWallet[] = keys.map(key => {
      const valid = validatePrivateKey(key);
      const address = valid ? deriveAddress(key) : "";
      return {
        privateKey: key,
        address,
        valid,
        error: valid ? undefined : "Invalid private key format",
      };
    });

    // Check for duplicates
    const addressMap = new Map<string, number>();
    parsed.forEach((wallet, index) => {
      if (wallet.valid) {
        if (addressMap.has(wallet.address)) {
          wallet.error = `Duplicate address - already processed at index ${addressMap.get(wallet.address)}`;
          wallet.valid = false;
        } else {
          addressMap.set(wallet.address, index);
        }
      }
    });

    setParsedWallets(parsed);
    setStep("confirm");
  };

  const handleConfirmImport = () => {
    setStep("processing");

    // Simulate import process
    setTimeout(() => {
      const success: ImportedWallet[] = [];
      const failed: ParsedWallet[] = [];

      parsedWallets.forEach((wallet, index) => {
        if (wallet.valid) {
          const gasLeft = Math.random() * 0.05;
          const hasEnoughGas = gasLeft >= parseFloat(formData.gasReserve);
          
          success.push({
            id: `wallet-${Date.now()}-${index}`,
            address: wallet?.address,
            label: formData?.label ? `${formData.label} ${success?.length + 1}` : "",
            network: formData.network,
            gasReserve: parseFloat(formData?.gasReserve),
            tags: formData?.tags,
            enabledForTrading: formData?.enableForTrading,
            balance: `${(Math.random() * 0.1).toFixed(4)} ${currencySymbol}`,
            gasLeft: `${gasLeft.toFixed(4)} ${currencySymbol}`,
            status: hasEnoughGas ? "imported" : "needs-gas",
          });
        } else {
          failed.push(wallet);
        }
      });

      setImportResults({ success, failed });
      setStep("result");

      // Notify parent component
      if (success?.length > 0) {
        onWalletsImported(success);
      }
    }, 2000);
  };

  const handleBack = () => {
    setStep("form");
    setErrors({});
  };

  const handleViewWallets = () => {
    onOpenChange(false);
  };

  const handleAddAnother = () => {
    setStep("form");
    setFormData({
      label: "",
      privateKeys: "",
      network: formData.network, // Keep network selection
      customRpcUrl: formData.customRpcUrl,
      customChainId: formData.customChainId,
      customCurrencySymbol: formData.customCurrencySymbol,
      gasReserve: formData.gasReserve,
      tags: [],
      enableForTrading: false,
      securityAgreed: false,
    });
    setImportResults({ success: [], failed: [] });
    setErrors({});
  };

  const handleRetryFailed = () => {
    const failedKeys = importResults.failed.map(w => w.privateKey).join(";");
    setFormData({ ...formData, privateKeys: failedKeys });
    setStep("form");
    setImportResults({ success: [], failed: [] });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAddress(text);
    setTimeout(() => setCopiedAddress(""), 2000);
  };

  const toggleTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag],
    }));
  };

  const renderFormStep = () => (
    <>
      <DialogHeader>
        <DialogTitle>Add New Wallet</DialogTitle>
        <DialogDescription>
          Import a single wallet or multiple wallets (separate with semicolons ";"). Use fresh wallets with small balances.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
        {/* Label */}
        <div className="space-y-2">
          <Label htmlFor="label">Label (optional)</Label>
          <Input
            id="label"
            placeholder="e.g., Bot Wallet 01"
            value={formData.label}
            onChange={(e:any) => setFormData({ ...formData, label: e.target.value })}
          />
          <p className="text-xs text-muted-foreground">
            A friendly name to identify this wallet in lists and logs.
          </p>
        </div>

        {/* Private Keys */}
        <div className="space-y-2">
          <Label htmlFor="privateKeys">Private Key(s) <span className="text-destructive">*</span></Label>
          <Textarea
            id="privateKeys"
            placeholder="Paste private key or keys here — separate multiple keys with ;"
            value={formData.privateKeys}
            onChange={(e:any) => setFormData({ ...formData, privateKeys: e.target.value })}
            className="min-h-24"
          />
          {errors.privateKeys && (
            <p className="text-xs text-destructive">{errors.privateKeys}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Accepts raw private key (hex) or base64. Do NOT paste mnemonic phrases.
          </p>
        </div>

        {/* Network */}
        <div className="space-y-2">
          <Label htmlFor="network">Network <span className="text-destructive">*</span></Label>
          <Select value={formData.network} onValueChange={(value:any) => setFormData({ ...formData, network: value })}>
            <SelectTrigger id="network">
              <SelectValue placeholder="Select network" />
            </SelectTrigger>
            <SelectContent>
              {NETWORKS.map((network) => (
                <SelectItem key={network.value} value={network.value}>
                  {network.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.network && (
            <p className="text-xs text-destructive">{errors.network}</p>
          )}
        </div>

        {/* Custom RPC Fields */}
        {formData.network === "custom" && (
          <div className="space-y-3 pl-4 border-l-2 border-muted">
            <div className="space-y-2">
              <Label htmlFor="customRpcUrl">RPC URL <span className="text-destructive">*</span></Label>
              <Input
                id="customRpcUrl"
                placeholder="https://rpc.example.com"
                value={formData.customRpcUrl}
                onChange={(e:any) => setFormData({ ...formData, customRpcUrl: e.target.value })}
              />
              {errors.customRpcUrl && (
                <p className="text-xs text-destructive">{errors.customRpcUrl}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="customChainId">Chain ID <span className="text-destructive">*</span></Label>
              <Input
                id="customChainId"
                placeholder="e.g., 1"
                value={formData.customChainId}
                onChange={(e:any) => setFormData({ ...formData, customChainId: e.target.value })}
              />
              {errors.customChainId && (
                <p className="text-xs text-destructive">{errors.customChainId}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="customCurrencySymbol">Currency Symbol <span className="text-destructive">*</span></Label>
              <Input
                id="customCurrencySymbol"
                placeholder="e.g., ETH"
                value={formData.customCurrencySymbol}
                onChange={(e:any) => setFormData({ ...formData, customCurrencySymbol: e.target.value })}
              />
              {errors.customCurrencySymbol && (
                <p className="text-xs text-destructive">{errors.customCurrencySymbol}</p>
              )}
            </div>
          </div>
        )}

        {/* Gas Reserve */}
        <div className="space-y-2">
          <Label htmlFor="gasReserve">Reserve for gas (suggested)</Label>
          <div className="flex gap-2">
            <Input
              id="gasReserve"
              type="number"
              step="0.001"
              placeholder="e.g., 0.01"
              value={formData.gasReserve}
              onChange={(e:any) => setFormData({ ...formData, gasReserve: e.target.value })}
              className="flex-1"
            />
            <span className="flex items-center px-3 py-2 bg-muted rounded-md text-sm">
              {currencySymbol || "TOKEN"}
            </span>
          </div>
          {errors.gasReserve && (
            <p className="text-xs text-destructive">{errors.gasReserve}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Recommended gas reserve to ensure approvals and trades succeed.
          </p>
        </div>

        {/* Tags */}
        <div className="space-y-2">
          <Label>Tags (optional)</Label>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_TAGS.map((tag) => (
              <Badge
                key={tag}
                variant={formData.tags.includes(tag) ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Use tags to bulk enable/disable addresses in the Wallets screen.
          </p>
        </div>

        {/* Enable Trading Toggle */}
        <div className="flex items-start space-x-2">
          <Checkbox
            id="enableForTrading"
            checked={formData.enableForTrading}
            onCheckedChange={(checked:any) => setFormData({ ...formData, enableForTrading: checked as boolean })}
          />
          <div className="space-y-1">
            <Label htmlFor="enableForTrading" className="cursor-pointer">
              Enable trading immediately
            </Label>
            <p className="text-xs text-muted-foreground">
              If enabled, wallet will be included in bot runs once imported. Make sure you've approved tokens.
            </p>
          </div>
        </div>

        <Separator />

        {/* Security Agreement */}
        <div className="flex items-start space-x-2">
          <Checkbox
            id="securityAgreed"
            checked={formData.securityAgreed}
            onCheckedChange={(checked:any) => setFormData({ ...formData, securityAgreed: checked as boolean })}
          />
          <div className="space-y-1">
            <Label htmlFor="securityAgreed" className="cursor-pointer">
              I understand this wallet will be used for automated trading and I will keep only small funds here.
              <span className="text-destructive"> *</span>
            </Label>
          </div>
        </div>
        {errors.securityAgreed && (
          <p className="text-xs text-destructive ml-6">{errors.securityAgreed}</p>
        )}
      </div>

      <DialogFooter>
        <Button variant="ghost" onClick={() => onOpenChange(false)}>
          Cancel
        </Button>
        <Button 
          onClick={handleImportClick}
          disabled={!formData.privateKeys || !formData.network || !formData.securityAgreed}
        >
          Import Wallet(s)
        </Button>
      </DialogFooter>
    </>
  );

  const renderConfirmStep = () => {
    const validWallets = parsedWallets.filter(w => w.valid);
    const invalidWallets = parsedWallets.filter(w => !w.valid);

    return (
      <>
        <DialogHeader>
          <DialogTitle>Confirm & Verify</DialogTitle>
          <DialogDescription>
            You are about to import {validWallets?.length} wallet(s) to the network: <strong>{selectedNetwork?.label}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {validWallets?.length > 0 && (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Label</TableHead>
                    <TableHead>Gas Reserve</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {validWallets.map((wallet, index) => (
                    <TableRow key={index}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-mono text-xs">
                        {wallet.address}
                      </TableCell>
                      <TableCell>
                        {formData.label ? `${formData.label} ${index + 1}` : "-"}
                      </TableCell>
                      <TableCell>
                        {formData.gasReserve} {currencySymbol}
                      </TableCell>
                      <TableCell>
                        <Badge variant="default">Ready</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {invalidWallets?.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {invalidWallets?.length} wallet(s) have errors and will be skipped:
                <ul className="mt-2 space-y-1 text-xs">
                  {invalidWallets.map((wallet, index) => (
                    <li key={index}>• {wallet?.error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Ensure each address has enough gas for approvals and trades. Do NOT import wallets containing large balances.
            </AlertDescription>
          </Alert>

          <div className="bg-muted p-3 rounded-lg text-xs space-y-1">
            <p className="text-muted-foreground">
              🔒 We only store addresses locally in your browser. Private keys are not sent to our servers.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={handleBack}>
            Back
          </Button>
          <Button 
            onClick={handleConfirmImport}
            disabled={validWallets.length === 0}
          >
            Confirm Import
          </Button>
        </DialogFooter>
      </>
    );
  };

  const renderProcessingStep = () => (
    <>
      <DialogHeader>
        <DialogTitle>Importing Wallets</DialogTitle>
      </DialogHeader>

      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <div className="text-center space-y-2">
          <p>Importing wallet(s)... This may take a few seconds.</p>
          <p className="text-xs text-muted-foreground">
            We only store addresses locally in your browser. Private keys are not sent to our servers.
          </p>
        </div>
      </div>
    </>
  );

  const renderResultStep = () => {
    const { success, failed } = importResults;
    const allSuccess = success?.length > 0 && failed?.length === 0;
    const allFailed = success?.length === 0 && failed?.length > 0;
    const partial = success?.length > 0 && failed?.length > 0;

    return (
      <>
        <DialogHeader>
          <DialogTitle>Import Result</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {allSuccess && (
            <>
              <div className="flex flex-col items-center py-6 space-y-3">
                <div className="h-16 w-16 rounded-full bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-green-500" />
                </div>
                <div className="text-center space-y-1">
                  <h3 className="text-lg">Imported successfully</h3>
                  <p className="text-sm text-muted-foreground">
                    {success?.length} wallet(s) imported and added to your Wallets list.
                  </p>
                </div>
              </div>

              {success.some(w => w.status === "needs-gas") && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    {success.filter(w => w.status === "needs-gas")?.length} wallet(s) need more gas for trading.
                  </AlertDescription>
                </Alert>
              )}
            </>
          )}

          {partial && (
            <>
              <div className="flex flex-col items-center py-6 space-y-3">
                <div className="h-16 w-16 rounded-full bg-yellow-500/10 flex items-center justify-center">
                  <AlertTriangle className="h-8 w-8 text-yellow-500" />
                </div>
                <div className="text-center space-y-1">
                  <h3 className="text-lg">Imported with warnings</h3>
                  <p className="text-sm text-muted-foreground">
                    {success?.length} wallet(s) imported. {failed?.length} wallet(s) failed.
                  </p>
                </div>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Address</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Error</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {failed.map((wallet, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-mono text-xs">
                          {wallet.address || "Invalid"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="destructive">Failed</Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {wallet.error}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}

          {allFailed && (
            <>
              <div className="flex flex-col items-center py-6 space-y-3">
                <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
                <div className="text-center space-y-1">
                  <h3 className="text-lg">Import failed</h3>
                  <p className="text-sm text-muted-foreground">
                    No wallets were imported. See errors below.
                  </p>
                </div>
              </div>

              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <ul className="space-y-1 text-xs">
                    {failed.map((wallet, index) => (
                      <li key={index}>• {wallet.error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            </>
          )}
        </div>

        <DialogFooter>
          {allFailed ? (
            <>
              <Button variant="ghost" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleBack}>Back</Button>
            </>
          ) : (
            <>
              {partial && (
                <Button variant="outline" onClick={handleRetryFailed}>
                  Retry Failed
                </Button>
              )}
              <Button variant="outline" onClick={handleAddAnother}>
                Add Another Wallet
              </Button>
              <Button onClick={handleViewWallets}>
                View Wallets
              </Button>
            </>
          )}
        </DialogFooter>
      </>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        {step === "form" && renderFormStep()}
        {step === "confirm" && renderConfirmStep()}
        {step === "processing" && renderProcessingStep()}
        {step === "result" && renderResultStep()}
      </DialogContent>
    </Dialog>
  );
}
