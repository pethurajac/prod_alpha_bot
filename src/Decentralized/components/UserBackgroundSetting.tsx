"use client";
import React, { useState } from "react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import { RotateCcw, X } from "lucide-react";
import DataGrid from "../../components/ui/DataGrid"; // ✅ your reusable table

type Admin = {
  id: number;
  account: string;
  identity: string;
  name: string;
  phone: string;
};

// ...existing imports remain

const UserBackgroundSetting: React.FC = () => {
  const [admins, setAdmins] = useState<Admin[]>([
    {
      id: 1,
      account: "gr@protonmail.com",
      identity: "lkdjfl",
      name: "CMAOMI",
      phone: "2566579862",
    },
  ]);

  const [selected, setSelected] = useState<number[]>([]);
  const [newAdmin, setNewAdmin] = useState({
    account: "",
    identity: "",
    name: "",
    phone: "",
  });

  // ...existing code continues (no manageIP wiring in decentralized component)

  // ---------- Select Handlers ----------
  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    setSelected(selected?.length === admins?.length ? [] : admins.map((a) => a.id));
  };

  // ---------- Add ----------
  const handleAdd = () => {
    if (!newAdmin.account || !newAdmin.name) return;
    const newEntry: Admin = { id: Date.now(), ...newAdmin };
    setAdmins((prev) => [...prev, newEntry]);
    setNewAdmin({ account: "", identity: "", name: "", phone: "" });
  };

  // ---------- Delete ----------
  const handleDelete = () => {
    setAdmins((prev) => prev.filter((a) => !selected.includes(a.id)));
    setSelected([]);
  };

  // ---------- Modify ----------
  const handleModify = (id: number, updatedData: Partial<Admin>) => {
    setAdmins((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updatedData } : a))
    );
  };

  // ---------- DataGrid Columns ----------
  const userListColumns = [
    {
      key: "_select",
      label: (
        <input
          type="checkbox"
          checked={selected?.length === admins?.length && admins?.length > 0}
          onChange={toggleSelectAll}
        />
      ),
      renderCell: (row: Admin) => (
        <input
          type="checkbox"
          checked={selected.includes(row.id)}
          onChange={() => toggleSelect(row.id)}
        />
      ),
    },
    { key: "account", label: "Account number" },
    { key: "identity", label: "Identity" },
    { key: "name", label: "Name" },
    { key: "phone", label: "Phone number" },
    {
      key: "reset",
      label: "Reset Password",
      renderCell: () => (
        <RotateCcw className="text-[#10B981] size-4 cursor-pointer" />
      ),
    },
    {
      key: "modify",
      label: "Modify Information",
      renderCell: (row: Admin) => (
        <Dialog>
          <DialogTrigger asChild>
            <X className="text-[#EF4444] size-4 cursor-pointer" />
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Modify Information</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Phone number</label>
              <Input
                type="number"
                placeholder="Enter your number"
                defaultValue={row.phone}
                onChange={(e) => handleModify(row.id, { phone: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Name of Worker</label>
              <Input
                type="text"
                placeholder="Enter your name"
                defaultValue={row.name}
                onChange={(e) => handleModify(row.id, { name: e.target.value })}
              />
            </div>
            <DialogFooter className="mt-6">
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button>Modify</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ),
    },
  ];

  return (
    <div className="p-4">
      <Card>
        <CardHeader className="flex justify-between items-center flex-wrap">
          <CardTitle>Administrator List</CardTitle>
          <div className="flex gap-2 flex-wrap">
            {/* ---------- Add Account ---------- */}
            {/* Manage Add Account dialog: fetch MANAGE IP on open and show IPs beneath title */}
            <Dialog>
              <DialogTrigger asChild>
                <Button>ADD ACCOUNT</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Administrator</DialogTitle>
                </DialogHeader>
                <div className="grid gap-3 mt-4">
                  {["account", "identity", "name", "phone"].map((field) => (
                    <Input
                      key={field}
                      type="text"
                      placeholder={field.toUpperCase()}
                      value={(newAdmin as any)[field]}
                      onChange={(e) =>
                        setNewAdmin((prev) => ({
                          ...prev,
                          [field]: e.target.value,
                        }))
                      }
                    />
                  ))}
                </div>
                <DialogFooter className="mt-4">
                  <DialogClose asChild>
                    <Button onClick={handleAdd}>Save</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* ---------- Delete ---------- */}
            <Button
              onClick={handleDelete}
              disabled={!selected?.length}
              className={`${
                selected?.length
                  ? "bg-[#EF4444] hover:bg-[#DC2626]"
                  : "bg-[#2B3139] !text-gray-100 opacity-50 cursor-not-allowed"
              }`}
            >
              DELETE
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <div className="border rounded-2xl overflow-x-auto">
            <DataGrid
              title="Administrator List"
              data={admins}
              columns={userListColumns as any}
              currentPage={1}
              totalPages={1}
              onPageChange={() => {}}
              rowsPerPage={5}
              onRowsPerPageChange={() => {}}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserBackgroundSetting;
