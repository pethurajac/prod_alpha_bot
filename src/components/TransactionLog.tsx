import { CheckCircle, Download, RefreshCw, XCircle } from "lucide-react";
import { useEffect, useState, useRef, useCallback } from "react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import DataGrid from "./ui/DataGrid";
import axios from "axios";

// ✅ Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

export default function TransactionLog() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [botName, setBotName] = useState("");
  const [tokenPair, setTokenPair] = useState("");
  const [wallet, setWallet] = useState("");
  const [actionType, setActionType] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const [filterLoading, setFilterLoading] = useState(false);
  const debouncedFilter = useDebounce(filter, 400);
  const prevFilter = useRef(debouncedFilter);

  // ✅ Move fetchTransactions outside useEffect so it’s accessible
  const fetchTransactions = useCallback(async () => {
    try {
      const isFilterChange = prevFilter.current !== debouncedFilter;
      if (isFilterChange) setFilterLoading(true);
      else setLoading(true);

      const res = await axios.get("/api/transactions", {
        params: {
          page,
          limit: rowsPerPage,
          search: debouncedFilter,
          botName,
          tokenPair,
          wallet,
          actionType,
          dateFrom,
          dateTo,
        },
      });

      setTransactions(res.data.data || []);
      // setTotalPages(res.data.totalPages || 1);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
      setFilterLoading(false);
      prevFilter.current = debouncedFilter;
    }
  }, [
    page,
    rowsPerPage,
    debouncedFilter,
    botName,
    tokenPair,
    wallet,
    actionType,
    dateFrom,
    dateTo,
  ]);

  // ✅ Fetch when dependencies change
  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const transactionColumns = [
    { key: "txHash", label: "Tx Hash" },
    { key: "pair", label: "Pair" },
    { key: "action", label: "Action" },
    { key: "volume", label: "Volume" },
    { key: "price", label: "Price" },
    { key: "gasUsed", label: "Gas Used" },
    {
      key: "status",
      label: "Status",
      renderCell: (item: any) => (
        <div className="flex items-center gap-2">
          {item.status === "Success" ? (
            <CheckCircle className="w-4 h-4 text-green-500" />
          ) : (
            <XCircle className="w-4 h-4 text-red-500" />
          )}
          <span
            className={`text-sm font-medium ${
              item.status === "Success" ? "text-green-600" : "text-red-600"
            }`}
          >
            {item.status}
          </span>
        </div>
      ),
    },
    { key: "time", label: "Time" },
  ];

  const totalVolume = {
    token: "12.2 Tokens",
    bnb: "0.0143 BNB",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1>Trade History</h1>
        <p className="text-muted-foreground">
          Historical record of all bot activities
        </p>
      </div>

      {/* Filter Card */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Transactions</CardTitle>
          <CardDescription>Search and filter trading history</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Date From</Label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Date To</Label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Bot Name</Label>
              <Select value={botName} onValueChange={setBotName}>
                <SelectTrigger>
                  <SelectValue placeholder="All Bots" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Bots</SelectItem>
                  <SelectItem value="oscillation-1">Oscillation-1</SelectItem>
                  <SelectItem value="target-lift-1">Target-Lift-1</SelectItem>
                  <SelectItem value="brush-1">Brush-1</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Token Pair</Label>
              <Select value={tokenPair} onValueChange={setTokenPair}>
                <SelectTrigger>
                  <SelectValue placeholder="All Pairs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Pairs</SelectItem>
                  <SelectItem value="BNB/ABC">BNB/ABC</SelectItem>
                  <SelectItem value="BNB/XYZ">BNB/XYZ</SelectItem>
                  <SelectItem value="BNB/DEF">BNB/DEF</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Wallet</Label>
              <Select value={wallet} onValueChange={setWallet}>
                <SelectTrigger>
                  <SelectValue placeholder="All Wallets" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Wallets</SelectItem>
                  <SelectItem value="0x1234">0x1234...5678</SelectItem>
                  <SelectItem value="0xabcd">0xabcd...ef01</SelectItem>
                  <SelectItem value="0x9876">0x9876...5432</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Action Type</Label>
              <Select value={actionType} onValueChange={setActionType}>
                <SelectTrigger>
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="buy">Buy</SelectItem>
                  <SelectItem value="sell">Sell</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2 mt-4">
            <Button variant="outline" onClick={fetchTransactions}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Button variant="secondary">
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>All executed trades</CardDescription>
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">Total Volume Traded: </span>
              <span>
                {totalVolume.token} / {totalVolume.bnb}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-2xl overflow-x-auto">
            {(loading || filterLoading) ? (
              <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                {filterLoading ? "Filtering results..." : "Loading transactions..."}
              </div>
            ) : (
              <DataGrid
                title="Transaction History"
                data={transactions}
                columns={transactionColumns}
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(val) => {
                  setRowsPerPage(val);
                  setPage(1);
                }}
                rowClickable
                onFilterChange={(val) => {
                  setFilter(val);
                  setPage(1);
                }}
              />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
