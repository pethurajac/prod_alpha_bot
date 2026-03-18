import axios from "axios";
import { useEffect, useRef, useState } from "react";
import DataGrid from "./ui/DataGrid";
import { Button } from "./ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

export default function DataAnalysis() {
  // ---- States ----
  const [transactions, setTransactions] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  const debouncedFilter = useDebounce(filter, 400);
  const prevFilter = useRef(debouncedFilter);

  // ---- Time-Sharing Data Inputs ----
  const [initialFunding, setInitialFunding] = useState("10000");
  const [initialToken, setInitialToken] = useState("1000");
  const [cycle, setCycle] = useState("1");

  // ---- Fetch transactions ----
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const isFilterChange = prevFilter.current !== debouncedFilter;
        if (isFilterChange) setFilterLoading(true);
        else setLoading(true);

        const res = await axios.get("/api/transactions", {
          params: {
            page,
            limit: rowsPerPage,
            search: debouncedFilter,
          },
        });

        setTransactions(res.data.data || []);
        setTotalPages(res.data.totalPages || 1);
      } catch (error) {
        console.error("Error fetching transactions:", error);
      } finally {
        setLoading(false);
        setFilterLoading(false);
        prevFilter.current = debouncedFilter;
      }
    };

    fetchTransactions();
  }, [page, rowsPerPage, debouncedFilter]);

  const queryColumns = [
    { key: "time", label: "Time" },
    { key: "findingchanges", label: "Funding changes" },
    { key: "currencychange", label: "Currency change" },
    { key: "holdingcost", label: "Holding cost" },
  ];

   const timesharingColumns = [
    { key: "time", label: "Time" },
    { key: "USDTlast", label: "USDT since last" },
    { key: "tokenlast", label: "Token since last" },
    { key: "costSwap", label: "Cost compared to the last swap" },
     { key: "USDTinitial", label: "USDT from initial" },
    { key: "tokeninitial", label: "Token from initial" },
    { key: "totalcost", label: "Total replace cost" },
  ];
  return (
    <div className="p-4 min-h-screen text-white space-y-6">
      {/* Time-Sharing Data Section */}
      <div className="border-gray-700 rounded-2xl">
        <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white mb-6 flex items-center">
          Time-Sharing Data
        </h2>
         <Dialog>
                <DialogTrigger asChild>
          <Button>
            SAVE
          </Button>
          </DialogTrigger>
          <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Time-sharing data</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 mt-4">
                    {/* Exchange Dropdown */}
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium">Initial Funding</label>
                       <Input
                        type="number"
                        value={initialFunding}
                      />
                      </div>
                      <div className="flex flex-col gap-2">
                                            <label className="text-sm font-medium">Initial Token</label>
                                            <Input
                                              type="number"
                                              value={initialToken}
                                            />
                                          </div>
                                          <div className="flex flex-col gap-2">
                                                                <label className="text-sm font-medium">Statistical cycle(H)</label>
                                                                <Input
                                                                  type="text"
                                                                  value={cycle}
                                                                />
                                                              </div>
                                                              </div>
                                                              <DialogFooter className="mt-6">
                    <DialogClose asChild>
                      <Button variant="outline">Close</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button>Create</Button>
                    </DialogClose>
                  </DialogFooter>
                  </DialogContent>
          </Dialog>
          </div>

        {/* Inputs Row */}
       
        {/* Time-Sharing Data Table */}
       <div className="border rounded-2xl overflow-x-auto">
            {(loading || filterLoading) ? (
              <div className="text-center py-10 text-gray-500">{filterLoading ? "Filtering..." : "Loading..."}</div>
            ) : (
            <DataGrid
            title="TIme-Sharing Data"
              data={transactions}
              columns={timesharingColumns}
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(val) => {
                setRowsPerPage(val);
                setPage(1);
              }}
              rowClickable
            />
          )}
        </div>
      </div>

    
      {/*  Time Query Section */}
      
      <div className="border-gray-700 rounded-2xl p-4">
        <div className="flex items-center justify-between ">
        <h2 className="text-lg font-semibold text-white mb-6 flex items-center">
          Time Query
        </h2>
         <Dialog>
                <DialogTrigger asChild>
          <Button>
            INQUIRE
          </Button>
          </DialogTrigger>
          <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Time-Query</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 mt-4">
                    {/* Exchange Dropdown */}
                    <div className="flex flex-col gap-2">
                      <label className="text-sm font-medium">Funding changes</label>
                       <Input
                        type="number"
                        value={initialFunding}
                      />
                      </div>
                      <div className="flex flex-col gap-2">
                                            <label className="text-sm font-medium">Currency change</label>
                                            <Input
                                              type="number"
                                              value={initialToken}
                                            />
                                          </div>
                                          <div className="flex flex-col gap-2">
                                                                <label className="text-sm font-medium">Cost</label>
                                                                <Input
                                                                  type="text"
                                                                  value={cycle}
                                                                />
                                                              </div>
                                                              </div>
                                                              <DialogFooter className="mt-6">
                    <DialogClose asChild>
                      <Button variant="outline">Close</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button>Create</Button>
                    </DialogClose>
                  </DialogFooter>
                  </DialogContent>
          </Dialog>
          </div>
        
        {/* Time Query Table */}
        <div className="border rounded-2xl overflow-x-auto">
            {(loading || filterLoading) ? (
              <div className="text-center py-10 text-gray-500">{filterLoading ? "Filtering..." : "Loading..."}</div>
            ) : (
            <DataGrid
            title="Time Query"
              data={transactions}
              columns={queryColumns}
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(val) => {
                setRowsPerPage(val);
                setPage(1);
              }}
              rowClickable
              onFilterChange={val => { setFilter(val); setPage(1); }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
