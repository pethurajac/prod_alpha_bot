import { useState } from "react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Alert, AlertDescription } from "../../components/ui/alert";
import { Logo } from "./Logo";
import Desktop1 from "../imports/Desktop1";
import { AlertCircle } from "lucide-react";

interface LoginScreenProps {
  onLogin: () => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [privateKeys, setPrivateKeys] = useState("");

  const handleLogin = () => {
    onLogin();
    // if (email && password) {
    // }
  };

  const handleImportWallets = () => {
    setShowImportDialog(false);
    onLogin();
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Column - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0">
          <Desktop1 />
        </div>
      </div>

      {/* Right Column - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-md">
          <div className="bg-card border border-border rounded-lg p-8 space-y-6">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <Logo width={220} height={50} />
              </div>
              <p className="text-muted-foreground">Login / Import Wallet</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email / Username</Label>
                <Input
                  id="email"
                  type="text"
                  placeholder="Enter your email or username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-input-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-input-background"
                />
              </div>

              <Button onClick={handleLogin} className="w-full">
                Login
              </Button>

              <Button variant="outline" className="w-full">
                Forgot Password
              </Button>

              <Button
                variant="secondary"
                className="w-full"
                onClick={() => setShowImportDialog(true)}
              >
                Import Private Key
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Import Private Key</DialogTitle>
            <DialogDescription>
              Enter your private key(s) separated by semicolons (;)
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="privateKeys">Private Key(s)</Label>
              <Input
                id="privateKeys"
                type="password"
                placeholder="0x1234...;0x5678..."
                value={privateKeys}
                onChange={(e) => setPrivateKeys(e.target.value)}
                className="bg-input-background"
              />
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Keep only small trading funds in imported wallets. Do not store large amounts.
              </AlertDescription>
            </Alert>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                For your safety, change your password after importing wallets.
              </AlertDescription>
            </Alert>

            <Button onClick={handleImportWallets} className="w-full">
              Import Wallets
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
