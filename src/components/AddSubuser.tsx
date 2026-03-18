"use client";
import React, { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

import { useSelector } from "react-redux";
import { toast } from "sonner";
import DataGrid from "./ui/DataGrid";
import { RootState } from "../store";
import { useAppDispatch } from "../store/hooks";
import { createSubUser } from "../store/slices/subuserSlice";
import {
  clearError,
  clearSuccessMessage,
} from "../store/slices/authSlice";
import {
  getSubuser,
} from "../store/slices/authThunks";
export interface UserBalance {
  total: number;
  available: number;
  processing: number;
  locked?: number;
}

export interface Subuser {
  _id: string;
  name: string;
  email: string;
  role: string;
  type: string;
  status: string;
  createdAt: string;
}

const StatusDialog: React.FC<{ subuser: Subuser }> = ({ subuser }) => {
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className={`px-2 py-1 rounded text-xs ${subuser?.status === "active"
            ? "bg-green-500/20 text-green-500"
            : "bg-red-500/20 text-red-500"
            }`}
        >
          {subuser?.status}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Status Details</DialogTitle>
        </DialogHeader>
        <div className="mt-4 space-y-2">
          <p>
            <strong>Name:</strong> {subuser?.name}
          </p>
          <p>
            <strong>Email:</strong> {subuser?.email}
          </p>
          <p>
            <strong>Role:</strong> {subuser?.role}
          </p>
          <p>
            <strong>Status:</strong> {subuser?.status}
          </p>
          <p>
            <strong>Created:</strong>{" "}
            {new Date(subuser?.createdAt).toLocaleDateString()}
          </p>
        </div>
        <DialogFooter className="mt-6">
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const AddSubuser: React.FC = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const dispatch = useAppDispatch();
  const [open, _setOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [type, setType] = useState("");
  const [subusers, setSubusers] = useState<any>([]);
  const { userType } = useSelector((state: RootState) => state.auth);
  const words = userType?.flatMap((arr) => arr) || [];
  useEffect(() => {
    const fetchSubuser = async () => {
      try {
        const response = await dispatch(getSubuser()).unwrap();
        setSubusers(response?.result || []);
      } catch (error) {
        console.error("❌ Subuser Error:", error);
      }
    };

    fetchSubuser();
  }, [dispatch]);

  useEffect(() => {
    if (!open) {
      setName("");
      setEmail("");
      setPassword("");
      setEditingId(null);
      dispatch(clearSuccessMessage());
      dispatch(clearError());
    }
  }, [open, dispatch]);
  const [role, setRole] = useState("User");

  // ✅ Form validation
  const validateForm = (): boolean => {
    if (!name.trim()) {
      toast.error("Name is required 🛑", {
        style: { backgroundColor: "#ff3300ff", color: "white" },

      }
      );
      return false;
    }
    if (!email.trim()) {
      toast.error("Email is required 🛑", {
        style: { backgroundColor: "#ff3300ff", color: "white" },

      }
      );
      return false;
    }
    if (!password.trim()) {
      toast.error("Password is required 🛑", {
        style: { backgroundColor: "#ff3300ff", color: "white" },

      }
      );
      return false;
    }
    return true;
  };

  // ✅ Add or edit subuser
  const handleAddEdit = async () => {
    if (!validateForm()) return;

    try {
      const result = await dispatch(
        createSubUser({
          name,
          email,
          type,
          password,
        })
      ).unwrap();

      toast.success(result?.message || "Subuser created successfully!✅", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      setName("");
      setEmail("");
      setType("");
      setPassword("");
      setEditingId(null);
      setOpenDialog(false);
    } catch (err: any) {
      toast.error(
        err?.message || err || err?.error || err?.errors || err?.error?.message || err?.response?.data?.message || err?.response?.data?.errors || "Failed to create subuser. Please try again 🛑", {
        style: { backgroundColor: "#ff3300ff", color: "white" },

      }
      );
    }
  };

  const handleDelete = () => {
    if (selected?.length === 0) {
      toast.error("Select at least one subuser to delete 🛑", {
        style: { backgroundColor: "#ff3300ff", color: "white" },

      }
      );
      return;
    }

    toast.info(
      `Delete functionality for ${selected?.length} subuser(s) - Coming soon`
    );
    setSubusers((prev: any) => prev.filter((s: any) => !selected.includes(s._id)));
    setSelected([]);
    toast.success("Selected subusers deleted!✅", {
      style: { backgroundColor: "#16a34a", color: "white" },
    });
  };

  const handleEdit = (subuser: Subuser) => {
    setEditingId(subuser?._id);
    setName(subuser?.name);
    setEmail(subuser?.email);
    setRole(subuser?.role);
    setType(subuser?.type);
    setOpenDialog(true);
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };
  // ✅ DataGrid columns
  const columns = [
    {
      key: "_select",
      label: "",
      renderCell: (row: Subuser) => (
        <input
          type="checkbox"
          checked={selected.includes(row._id)}
          onChange={() => toggleSelect(row._id)}
        />
      ),
    },
    { key: "email", label: "Email" },
    { key: "name", label: "Name" },
    { key: "role", label: "Role" },
    {
      key: "type",
      label: "Type",
      renderCell: (row: Subuser) => <>{row.type}</>,
    },

    {
      key: "createdAt",
      label: "Created",
      renderCell: (row: Subuser) =>
        new Date(row.createdAt).toLocaleDateString(),
    },
    {
      key: "actions",
      label: "Actions",
      renderCell: (row: Subuser) => (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleEdit(row)}>
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setSelected([row._id]);
              handleDelete();
            }}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Subusers</CardTitle>
            <div className="flex gap-2">
              <Button onClick={() => setOpenDialog(true)}>ADD ACCOUNT</Button>
              <Button
                onClick={handleDelete}
                disabled={selected?.length === 0}
                className={`${selected?.length
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-gray-700 text-gray-400 cursor-not-allowed"
                  }`}
              >
                DELETE
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <DataGrid
            title="Subuser List"
            data={subusers}
            columns={columns as any}
            currentPage={1}
            totalPages={1}
            onPageChange={() => { }}
            rowsPerPage={10}
            onRowsPerPageChange={() => { }}
          />
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Subuser" : "Add Subuser"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 mt-4">
            <div className="flex flex-col gap-2">
              <label>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border rounded w-full py-2 px-3"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border rounded w-full py-2 px-3"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-white">
                User Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="border rounded w-full py-2 px-3"
              >
                {words.map((word, index) => (
                  <option key={index} value={word} className="text-black">
                    {word}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border rounded w-full py-2 px-3"
              />
            </div>
          </div>
          <DialogFooter className="mt-6">
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
            <Button onClick={handleAddEdit}>
              {editingId ? "Edit" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddSubuser;
