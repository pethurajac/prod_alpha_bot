import { useNavigate } from "react-router-dom";
import { Logo } from "./Logo";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Rocket, Shield, TrendingUp, Zap } from "lucide-react";



export function WelcomeScreen() {
 const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-4xl space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <Logo width={180} height={42} />
        </div>

        {/* Welcome Card */}
        <Card className="border-2 border-primary/20">
          <CardHeader className="text-center space-y-4 pb-8">
            <div className="flex justify-center">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                <Rocket className="h-10 w-10 text-primary" />
              </div>
            </div>
            <CardTitle className="text-3xl">Welcome to Alpharive CEX Operation Panel</CardTitle>
            <CardDescription className="text-lg">
              Automate, Monitor, and Control your Market Making Bots
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-8">
            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center space-y-3">
                <div className="flex justify-center">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <h3 className="text-sm">Automated Trading</h3>
                <p className="text-sm text-muted-foreground">
                  Deploy multiple bot strategies to enhance liquidity and market presence
                </p>
              </div>

              <div className="text-center space-y-3">
                <div className="flex justify-center">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <h3 className="text-sm">Secure & Reliable</h3>
                <p className="text-sm text-muted-foreground">
                  Enterprise-grade security with API key encryption and IP binding
                </p>
              </div>

              <div className="text-center space-y-3">
                <div className="flex justify-center">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <h3 className="text-sm">Real-time Monitoring</h3>
                <p className="text-sm text-muted-foreground">
                  Track performance, manage risk, and analyze data in real-time
                </p>
              </div>
            </div>

            {/* CTA Button */}
            <div className="flex justify-center pt-4">
              <Button 
                size="lg" 
                className="px-12"
                onClick={()=>navigate('/api-import')}
                // onClick={onStart}
              >
                Let's Start
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Footer Text */}
        <p className="text-center text-sm text-muted-foreground">
          Powered by Alpharive Technology
        </p>
      </div>
    </div>
  );
}
