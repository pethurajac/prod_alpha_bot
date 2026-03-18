import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Logo } from "./Logo";
import { Mail, Globe, MessageCircle, Twitter, HelpCircle, FileText, Book } from "lucide-react";

export function SupportScreen() {
  const contactMethods = [
    {
      icon: Mail,
      title: "Email Support",
      value: "admin@alpharive.io",
      description: "Get help via email",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      action: () => window.open("mailto:admin@alpharive.io")
    },
    {
      icon: Globe,
      title: "Website",
      value: "www.alpharive.io",
      description: "Visit our official website",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      action: () => window.open("https://www.alpharive.io", "_blank")
    },
    {
      icon: MessageCircle,
      title: "Telegram",
      value: "@alphariveservice",
      description: "Chat with our support team",
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
      action: () => window.open("https://t.me/alphariveservice", "_blank")
    },
    {
      icon: Twitter,
      title: "Twitter",
      value: "@Alpharive_Global",
      description: "Follow us for updates",
      color: "text-sky-500",
      bgColor: "bg-sky-500/10",
      action: () => window.open("https://twitter.com/Alpharive_Global", "_blank")
    }
  ];

  const resources = [
    {
      icon: Book,
      title: "Documentation",
      description: "Complete guides and API references"
    },
    {
      icon: HelpCircle,
      title: "FAQ",
      description: "Frequently asked questions"
    },
    {
      icon: FileText,
      title: "Tutorials",
      description: "Step-by-step video tutorials"
    }
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-5xl space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <Logo width={180} height={42} />
        </div>

        {/* Main Card */}
        <Card className="border-2 border-primary/20">
          <CardHeader className="text-center space-y-4">
            <CardTitle className="text-3xl">Thanks for using Alpharive</CardTitle>
            <CardDescription className="text-lg">
              We're here to help you succeed with your trading automation
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Contact Methods */}
            <div>
              <h3 className="text-center mb-6">Need Help? Get in Touch</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {contactMethods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <Card
                      key={method.title}
                      className="hover:border-primary/50 transition-all duration-300 cursor-pointer"
                      onClick={method.action}
                    >
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                          <div className={`h-12 w-12 rounded-lg ${method.bgColor} flex items-center justify-center flex-shrink-0`}>
                            <Icon className={`h-6 w-6 ${method.color}`} />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-sm mb-1">{method.title}</h4>
                            <p className="text-sm text-primary mb-1">{method.value}</p>
                            <p className="text-xs text-muted-foreground">{method.description}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Resources */}
            <div>
              <h3 className="text-center mb-6">Helpful Resources</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {resources.map((resource) => {
                  const Icon = resource.icon;
                  return (
                    <Card
                      key={resource.title}
                      className="hover:border-primary/50 transition-all duration-300 cursor-pointer text-center"
                    >
                      <CardContent className="pt-6 space-y-3">
                        <div className="flex justify-center">
                          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Icon className="h-6 w-6 text-primary" />
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm mb-1">{resource.title}</h4>
                          <p className="text-xs text-muted-foreground">{resource.description}</p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Support Center Button */}
            <div className="flex justify-center pt-4">
              <Button
                size="lg"
                className="px-12"
                onClick={() => window.open("https://support.alpharive.io", "_blank")}
              >
                Visit Support Center
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            Business Hours: Monday - Friday, 9:00 AM - 6:00 PM UTC
          </p>
          <p className="text-xs text-muted-foreground">
            Average response time: 2-4 hours
          </p>
        </div>
      </div>
    </div>
  );
}
