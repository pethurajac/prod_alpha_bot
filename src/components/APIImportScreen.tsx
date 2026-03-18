import { useState } from "react";
import { Logo } from "./Logo";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { Switch } from "./ui/switch";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { useNavigate } from "react-router-dom";

// interface APIImportScreenProps {
// onImport: () => void;
// onSkip: () => void;
// }

export default function APIImportScreen() {
  const [apiKey, setApiKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [bindIP, setBindIP] = useState(false);
  const [tradePermission, setTradePermission] = useState(false);
  const [readPermission, setReadPermission] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const navigate = useNavigate()

  const handleImport = () => {
    if (!apiKey || !secretKey) {
      toast.error("Please fill in both API Key and Secret Key 🛑");
      return;
    }

    if (!tradePermission || !readPermission) {
      toast.error("Please enable both Trade and Read permissions 🛑");
      return;
    }

    setShowSuccess(true);
  };

  const handleConfirmSuccess = () => {
    setShowSuccess(false);
    // onImport();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-2xl space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <Logo width={160} height={38} />
        </div>

        {/* API Import Card */}
        <Card>
          <CardHeader>
            <CardTitle>Import API Key</CardTitle>
            <CardDescription>
              Connect your exchange account to start trading
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Instructions */}
            <div className="bg-muted/50 border border-border rounded-lg p-4 space-y-2">
              <p className="text-sm">
                Please fill in your API Key and Secret from the exchange account.
              </p>
              <p className="text-sm">
                Remember to bind your IP and enable Trade + Read permissions.
              </p>
            </div>

            {/* API Key Input */}
            <div className="space-y-2">
              <Label htmlFor="apiKey">API Key *</Label>
              <Input
                id="apiKey"
                type="text"
                placeholder="Enter your API Key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="bg-input-background"
              />
            </div>

            {/* Secret Key Input */}
            <div className="space-y-2">
              <Label htmlFor="secretKey">Secret Key *</Label>
              <Input
                id="secretKey"
                type="password"
                placeholder="Enter your Secret Key"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                className="bg-input-background"
              />
            </div>

            {/* Bind IP Checkbox */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="bindIP"
                checked={bindIP}
                onCheckedChange={(checked: any) => setBindIP(checked as boolean)}
              />
              <Label htmlFor="bindIP" className="cursor-pointer">
                Bind IP Address
              </Label>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="tradePermission">Enable Trade Permission *</Label>
                  <p className="text-sm text-muted-foreground">
                    Required for placing orders
                  </p>
                </div>
                <Switch
                  id="tradePermission"
                  checked={tradePermission}
                  onCheckedChange={setTradePermission}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="readPermission">Enable Read Permission *</Label>
                  <p className="text-sm text-muted-foreground">
                    Required for viewing account data
                  </p>
                </div>
                <Switch
                  id="readPermission"
                  checked={readPermission}
                  onCheckedChange={setReadPermission}
                />
              </div>
            </div>

            {/* Security Warning */}
            <div className="flex gap-3 bg-destructive/10 border border-destructive/20 rounded-lg p-4">
              <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm">For security:</p>
                <p className="text-sm text-muted-foreground">
                  Change your password regularly and never share your API keys with anyone.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                className="flex-1"
                onClick={handleImport}
              >
                Import API
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                // onClick={onSkip}
                onClick={() => navigate('/dashboard')}

              >
                Skip
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent>
          <DialogHeader>
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
            </div>
            <DialogTitle className="text-center">API Imported Successfully!</DialogTitle>
            <DialogDescription className="text-center">
              Your exchange account has been connected. You can now proceed to the Dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center pt-4">
            <Button onClick={handleConfirmSuccess}>
              Proceed to Dashboard
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
