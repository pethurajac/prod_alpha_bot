import { CardContent } from "../../components/ui/card";
import { ColumnDefinition } from "../../components/ui/DataGrid";
import { useAppDispatch } from "../../store/hooks";
import { loginHistory } from "../../store/slices/authSlice";
import { useEffect, useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import DataGrid from "../../components/ui/DataGrid";

interface LoginHistory {
  _id: string;
  userId: string;
  email: string;
  ip: string;
  browser: string;
  os: string;
  success: boolean;
  reason: string;
  createdAt: string;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debounced;
}

export default function UserLog() {
  const dispatch = useAppDispatch();

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [totalPages, setTotalPages] = useState(1);

  const [filters, setFilters] = useState<Record<string, string>>({});
  const debouncedFilters = useDebounce(filters, 400);

  const [transactions, setTransactions] = useState<LoginHistory[]>([]);
  const [loading, setLoading] = useState(false);

  const columns = useMemo(
    () =>
      [
        { key: "email", label: "Email", disableSearch: true },
        { key: "ip", label: "IP Address" },
        { key: "browser", label: "Browser" },
        { key: "os", label: "OS" },
        {
          key: "createdAt",
          label: "Login Time",
          renderCell: (row: LoginHistory) => (
            <span>{new Date(row.createdAt).toLocaleString()}</span>
          ),
        },
        {
          key: "reason",
          label: "Status",
          renderCell: (row: LoginHistory) => {
            const isSuccess =
              row.success || row.reason?.toLowerCase()?.includes("success");
            return (
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${isSuccess
                  ? "bg-green-500/20 text-green-600"
                  : "bg-red-500/20 text-red-600"
                  }`}
              >
                {row.reason}
              </span>
            );
          },
        },
      ] as ColumnDefinition[],
    []
  );

  const fetchTransactions = useCallback(async () => {
    setLoading(true);

    try {
      const searchPayload = Object.fromEntries(
        Object.entries(debouncedFilters).filter(([_, v]) => v.trim() !== "")
      );

      const res = await dispatch(
        loginHistory({
          page,
          limit: rowsPerPage,
          search: searchPayload, // 👈 now correct
        })
      ).unwrap();

      setTransactions(res?.result?.data ?? []);
      setTotalPages(Math.ceil((res?.result?.count ?? 0) / rowsPerPage));
    } catch {
      toast.error("Failed to load login history", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [dispatch, page, rowsPerPage, debouncedFilters]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return (
    <div className="space-y-6">
      <CardContent className="rounded-2xl">
        <DataGrid
          title="Login Log"
          data={transactions}
          columns={columns}
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(val) => {
            setRowsPerPage(val);
            setPage(1);
          }}
          onFilterChange={(value) => {
            setFilters(value);
            setPage(1);
          }}
          rowClickable={false}
          loading={loading}
        />
      </CardContent>
    </div>
  );
}
