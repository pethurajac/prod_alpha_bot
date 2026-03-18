import axios from "axios";
import {
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Upload,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { TradingViewChart } from "./TradingViewChart";
import { Badge } from "./ui/badge";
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
import DataGrid from "./ui/DataGrid";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Textarea } from "./ui/textarea";

// ✅ Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

export default function WorkSurface() {
  const [orderType, setOrderType] = useState<"buy" | "sell">("buy");
  const [price, setPrice] = useState("");
  const [amount, setAmount] = useState("");
  const [batchOrders, setBatchOrders] = useState("");

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const debouncedFilter = useDebounce(filter, 400);
  const prevFilter = useRef(debouncedFilter);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [totalPages, setTotalPages] = useState(1);

  const handlePlaceOrder = () => {
    if (!price || !amount) {
      toast.error("Please fill in all fields");
      return;
    }
    toast.success(`${orderType.toUpperCase()} order placed successfully`, {
      style: { backgroundColor: "#16a34a", color: "white" },
    });
  };

  const handleBatchUpload = () => {
    if (!batchOrders) {
      toast.error("Please enter batch orders");
      return;
    }
    toast.success("Batch orders uploaded successfully", {
      style: { backgroundColor: "#16a34a", color: "white" },
    });
  };

  const handleCancelAllOrders = () => {
    toast.success("All pending orders cancelled", {
      style: { backgroundColor: "#16a34a", color: "white" },
    });
  };

  // ✅ Fetch Orders API
  const fetchOrders = useCallback(async () => {
    try {
      const isFilterChange = prevFilter.current !== debouncedFilter;
      if (isFilterChange) setFilterLoading(true);
      else setLoading(true);

      // 🔗 Replace with your real backend API
      const res = await axios.get("/api/orders", {
        params: {
          page,
          limit: rowsPerPage,
          search: debouncedFilter,
        },
      });

      setOrders(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (error) {
      console.error("Error fetching orders:", error);
      // Fallback mock data
      setOrders([
        {
          id: "ORD-001",
          time: "14:32:15",
          pair: "BTC/USDT",
          type: "buy",
          price: 43250.0,
          amount: 0.5,
          total: 21625.0,
          status: "Filled",
        },
        {
          id: "ORD-002",
          time: "14:28:42",
          pair: "ETH/USDT",
          type: "sell",
          price: 2280.5,
          amount: 2.0,
          total: 4561.0,
          status: "Filled",
        },
        {
          id: "ORD-003",
          time: "14:25:18",
          pair: "BTC/USDT",
          type: "buy",
          price: 43180.0,
          amount: 0.3,
          total: 12954.0,
          status: "Filled",
        },
        {
          id: "ORD-004",
          time: "14:20:05",
          pair: "BNB/USDT",
          type: "buy",
          price: 315.4,
          amount: 10.0,
          total: 3154.0,
          status: "Filled",
        },
        {
          id: "ORD-005",
          time: "14:15:33",
          pair: "ETH/USDT",
          type: "sell",
          price: 2275.0,
          amount: 1.5,
          total: 3412.5,
          status: "Filled",
        },
      ]);
      setTotalPages(1);
    } finally {
      setLoading(false);
      setFilterLoading(false);
      prevFilter.current = debouncedFilter;
    }
  }, [page, rowsPerPage, debouncedFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const orderColumns = [
    { key: "id", label: "Order ID" },
    { key: "time", label: "Time" },
    { key: "pair", label: "Pair" },
    {
      key: "type",
      label: "Type",
      renderCell: (item: any) => (
        <Badge
          variant={item.type === "buy" ? "default" : "destructive"}
          className={item.type === "buy" ? "bg-green-500" : ""}
        >
          {item.type.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: "price",
      label: "Price",
      renderCell: (item: any) => (
        <div className="text-right font-mono text-sm">
          ${item.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </div>
      ),
    },
    { key: "amount", label: "Amount" },
    {
      key: "total",
      label: "Total",
      renderCell: (item: any) => (
        <div className="text-right font-mono text-sm">
          ${item.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      renderCell: (item: any) => (
        <Badge
          variant={item.status === "Filled" ? "default" : "secondary"}
          className="text-xs"
        >
          {item.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1>Work Surface</h1>
        <p className="text-muted-foreground">
          Manual trading control and batch order management
        </p>
      </div>

      {/* Chart + Trade Box */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TradingViewChart symbol="BTCUSDT" title="BTC/USDT" height={600} />
        </div>

        {/* Manual Trade Entry */}
        <Card>
          <CardHeader>
            <CardTitle>Manual Trade Entry</CardTitle>
            <CardDescription>Place buy or sell orders</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs
              value={orderType}
              onValueChange={(v: string) => setOrderType(v as "buy" | "sell")}
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger
                  value="buy"
                  className="data-[state=active]:bg-green-500 data-[state=active]:text-white"
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Buy
                </TabsTrigger>
                <TabsTrigger
                  value="sell"
                  className="data-[state=active]:bg-red-500 data-[state=active]:text-white"
                >
                  <TrendingDown className="h-4 w-4 mr-2" />
                  Sell
                </TabsTrigger>
              </TabsList>

              <TabsContent value={orderType} className="space-y-4 mt-6">
                <div className="space-y-2">
                  <Label>Price (USDT)</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Amount (Token)</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>

                <div className="pt-2 bg-muted/50 rounded-lg p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total</span>
                    <span>
                      {price && amount
                        ? (parseFloat(price) * parseFloat(amount)).toFixed(2)
                        : "0.00"}{" "}
                      USDT
                    </span>
                  </div>
                </div>

                <Button
                  className={`w-full ${orderType === "buy"
                      ? "bg-green-500 hover:bg-green-600"
                      : "bg-red-500 hover:bg-red-600"
                    }`}
                  onClick={handlePlaceOrder}
                >
                  Place {orderType === "buy" ? "Buy" : "Sell"} Order
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Batch + Order Management */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Batch Order Upload</CardTitle>
            <CardDescription>Upload multiple orders</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="price,amount,side&#10;1.00,100,buy"
              value={batchOrders}
              onChange={(e) => setBatchOrders(e.target.value)}
              className="bg-input-background min-h-[120px] font-mono text-sm"
            />
            <Button className="w-full" onClick={handleBatchUpload}>
              <Upload className="h-4 w-4 mr-2" />
              Upload Orders
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Orders</CardTitle>
            <CardDescription> Currently pending orders</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div>
                <Badge variant="default" className="bg-green-500 mb-1">
                  BUY
                </Badge>
                <p className="text-sm">100 @ $1.15</p>
              </div>
              <Button variant="ghost" size="sm">
                Cancel
              </Button>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div>
                <Badge variant="destructive" className="mb-1">
                  SELL
                </Badge>
                <p className="text-sm">50 @ $1.20</p>
              </div>
              <Button variant="ghost" size="sm">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Management</CardTitle>
            <CardDescription>Cancel all pending orders</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="destructive"
              className="w-full"
              onClick={handleCancelAllOrders}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Cancel All Orders
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* ✅ DataGrid Table with Search + Pagination */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Your latest order executions</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={fetchOrders}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="border rounded-2xl overflow-x-auto">
            {loading || filterLoading ? (
              <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                {filterLoading ? "Filtering results..." : "Loading orders..."}
              </div>
            ) : (
              <DataGrid
                title="Recent Orders"
                data={orders}
                columns={orderColumns}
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
