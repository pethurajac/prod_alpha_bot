import { useEffect, useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { useAppDispatch } from "../store/hooks";
import { loginHistory } from "../store/slices/authThunks";
import { CardContent } from "./ui/card";
import DataGrid, { ColumnDefinition } from "./ui/DataGrid";
import { LoginHistoryFilters } from "../types";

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

export function UserLogSection() {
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
        { key: "email", label: "Email" },
        { key: "ip", label: "IP Address" },
        { key: "browser", label: "Browser" },
        { key: "os", label: "OS" },
        {
          key: "createdAt",
          label: "Login Time",
          filterType: "date",

          renderCell: (row: any) => {
            if (!row.createdAt) return "--";

            const date = new Date(row.createdAt);
            const formatted = date.toLocaleString("en-IN", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: false,
            });

            return <span>{formatted}</span>;
          },
        },
        {
          key: "reason",
          label: "Status",
          disableSearch: true,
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
          search: searchPayload,
        })
      ).unwrap();

      setTransactions(res?.result?.data ?? []);
      setTotalPages(Math.ceil((res?.result?.count ?? 0) / rowsPerPage));
    } catch {
      toast.error("Failed to load login history");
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
          onFilterChange={(filters) => {
            const normalizedFilters = { ...filters };

            if (filters.createdAt) {
              const [year, month, day] = filters.createdAt.split("-");
              normalizedFilters.createdAt = `${day}-${month}-${year}`;
            }

            setFilters(normalizedFilters);
            setPage(1);
          }}
          rowClickable={false}
          loading={loading}
        />
      </CardContent>
    </div>
  );
}
