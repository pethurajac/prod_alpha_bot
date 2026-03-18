import { Edit, Shield, UserPlus } from "lucide-react";
import { useState } from "react";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";

export default function DecentralizedAdminManagement() {
  const [users, setUsers] = useState([
    {
      id: 1,
      username: "trader_master",
      role: "Manager",
      ipAddress: "192.168.1.1",
      lastLogin: "2025-10-22 14:30:00",
      status: "Active"
    },
    {
      id: 2,
      username: "operator1",
      role: "Operator",
      ipAddress: "192.168.1.2",
      lastLogin: "2025-10-22 13:15:00",
      status: "Active"
    },
    {
      id: 3,
      username: "viewer1",
      role: "Viewer",
      ipAddress: "192.168.1.3",
      lastLogin: "2025-10-22 12:00:00",
      status: "Active"
    },
    {
      id: 4,
      username: "operator2",
      role: "Operator",
      ipAddress: "192.168.1.4",
      lastLogin: "2025-10-21 18:45:00",
      status: "Blocked"
    }
  ]);

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Manager":
        return "default";
      case "Operator":
        return "secondary";
      case "Viewer":
        return "outline";
      default:
        return "outline";
    }
  };

  const toggleUserStatus = (id: number) => {
    setUsers(users.map(user => 
      user?.id === id 
        ? { ...user, status: user?.status === "Active" ? "Blocked" : "Active" }
        : user
    ));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>User Management</h1>
        <p className="text-muted-foreground">Manage user access and permissions</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>User Management</CardTitle>
              <CardDescription>Control access levels and user permissions</CardDescription>
            </div>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" />
              Add New User
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user?.id}>
                    <TableCell>{user?.username}</TableCell>
                    <TableCell>
                      <Badge variant={getRoleColor(user?.role)}>
                        {user?.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono">{user?.ipAddress}</TableCell>
                    <TableCell>{user?.lastLogin}</TableCell>
                    <TableCell>
                      <Badge variant={user?.status === "Active" ? "default" : "destructive"}>
                        {user?.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant={user?.status === "Active" ? "destructive" : "default"}
                          onClick={() => toggleUserStatus(user?.id)}
                        >
                          <Shield className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Manager Role</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Full access to all features, settings, and user management.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Operator Role</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Can create, run, and manage bots. Cannot modify system settings.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Viewer Role</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Read-only access to dashboards and transaction logs.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
