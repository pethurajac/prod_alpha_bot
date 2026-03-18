"use client";
import { ChevronDown, Copy, Info, LineChart, Zap } from "lucide-react";
import {
  ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import DataGrid from "../../components/ui/DataGrid";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { balanceAddressArray } from "../../store/slices/botSlice";
import {
  getPriceAmount,
  getRecordSwap,
  manualtrade,
} from "../../store/slices/tradeSlice";
import { changeWalletResponse, MeasurementPayload } from "../../types";
import Popup from "../../components/ui/Popup";
import { sendTabStatusOtp } from "../../store/slices/authSlice";

interface Bot {
  address: string;
  privateKey: string;
  createdAt: string;
  primary: boolean;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

export default function DecentralizedWorkSurface() {
  const { user } = useAppSelector((state) => state.auth);
  // Separate pagination states for each table
  const [transactionPage, setTransactionPage] = useState(1);
  const [transactionRowsPerPage, setTransactionRowsPerPage] = useState(5);
  const [transactionTotalPages, setTransactionTotalPages] = useState(1);

  const [addressPage, setAddressPage] = useState(1);
  const [addressRowsPerPage, setAddressRowsPerPage] = useState(5);
  const [addressTotalPages, setAddressTotalPages] = useState(1);
  // const [totalPagesWallet, setTotalPagesWallet] = useState(1);

  const [filter, _setFilter] = useState("");

  // Separate loader states
  const [transactionLoading, setTransactionLoading] = useState(false);
  const [botListLoading, setBotListLoading] = useState(false);
  const [priceLoading, setPriceLoading] = useState(false);
  const [bidLoading, setBidLoading] = useState(false);
  const [askLoading, setAskLoading] = useState(false);

  const debouncedFilter = useDebounce(filter, 400);
  const prevFilter = useRef(debouncedFilter);
  const [method, setMethod] = useState<"money" | "token">("money");
  const [volume1, setVolume1] = useState("");
  const [volume2, setVolume2] = useState("");
  const [gasPrice, setGasPrice] = useState("5000");
  const [gasLimit, setGasLimit] = useState("5000");
  const [slippage, setSlippage] = useState("");
  const [priceAmount, setPriceAmount] = useState<number | null>(null);
  const dispatch = useAppDispatch();
  const [botList, setBotList] = useState<Bot[]>([]);
  const [animatedPrice, setAnimatedPrice] = useState(0);

  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const debouncedFilters = useDebounce(filters, 400);
  const [filtersAddress, setFiltersAddress] = useState<Record<string, string>>(
    {},
  );
  const debouncedFiltersAddress = useDebounce(filtersAddress, 400);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const [openMaualeTrade, setOpenMaualeTrade] = useState(false);
  const [otpToken, setOtpToken] = useState("");
  const [loadingOTPToken, setLoadingOTPToken] = useState(false);
  const [changeAddressErrorsToken, setChangeAddressErrorsToken] = useState({
    otpToken: "",
  });
  const [tradeType, setTradeType] = useState<"BID" | "ASK">("BID");

  const handleCopyHash = async (hash: string, fieldType: string) => {
    try {
      await navigator.clipboard.writeText(hash);
      const uniqueId = `${fieldType}::${hash}`;
      setCopiedHash(uniqueId);
      toast.success("Copied", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      setTimeout(() => {
        setCopiedHash(null);
      }, 1500);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const CopyCell = ({
    value,
    fieldType,
  }: {
    value: string;
    fieldType: string;
  }) => {
    const short =
      value?.length > 10 ? `${value.slice(0, 5)}...${value.slice(-5)}` : value;

    const uniqueId = `${fieldType}::${value}`;
    const isCopied = copiedHash === uniqueId;

    return (
      <div className="relative group inline-flex items-center">
        <div
          onClick={() => handleCopyHash(value, fieldType)}
          className="cursor-pointer inline-flex items-center gap-2"
        >
          <p className="text-white">{short}</p>

          <span className="md:hidden flex items-center">
            {isCopied ? (
              // <Check size={14} className="text-green-400" />
              <Copy size={14} className="text-gray-400" />
            ) : (
              <Copy size={14} className="text-gray-400" />
            )}
          </span>
        </div>

        <span
          className="
          hidden md:block 
          absolute left-1/2 -top-8
          -translate-x-1/2
          opacity-0 group-hover:opacity-100
          transition-opacity duration-200
          bg-gray-700 text-white text-xs
          px-2 py-1 rounded-lg whitespace-nowrap
          pointer-events-none
          z-20
        "
        >
          {isCopied ? "Copied!" : "Click to Copy"}
        </span>
      </div>
    );
  };

  const transactionColumns = useMemo(
    () => [
      {
        key: "address",
        label: "Address",
        renderCell: (row: any) => {
          return <CopyCell value={row.address} fieldType="tx-address" />;
        },
      },
      {
        key: "side",
        label: "Buy / Sell",
        filterType: "dropdown",
        filterOptions: ["Buy", "Sell"],
      },
      {
        key: "price",
        label: "Price",
        renderCell: (row) => {
          const truncate = (num: number, decimals: number) => {
            const factor = Math.pow(10, decimals);
            return Math.trunc(num * factor) / factor;
          };
          return (
            <div className="inline-flex items-center gap-1">
              <p>{truncate(parseFloat(row.price), 6).toFixed(6)}</p>
            </div>
          );
        },
      },
      {
        key: "fromAmount",
        label: "From",
        renderCell: (row) => {
          const truncate = (num: number, decimals: number) => {
            const factor = Math.pow(10, decimals);
            return Math.trunc(num * factor) / factor;
          };
          return (
            <div className="inline-flex items-center gap-1">
              <p>{truncate(parseFloat(row.fromAmount), 6).toFixed(6)}</p>
              <p>{row.fromSymbol}</p>
            </div>
          );
        },
      },
      {
        key: "toAmount",
        label: "To",
        renderCell: (row) => {
          const truncate = (num: number, decimals: number) => {
            const factor = Math.pow(10, decimals);
            return Math.trunc(num * factor) / factor;
          };
          return (
            <div className="inline-flex items-center gap-1">
              <p>{truncate(parseFloat(row.toAmount), 6).toFixed(6)}</p>

              <p>{row.toSymbol}</p>
            </div>
          );
        },
      },
      {
        key: "type",
        label: "Type",
        disableSearch: true,
      },
      {
        key: "txHash",
        label: "TX Hash",
        renderCell: (row) => {
          return <CopyCell value={row.txHash} fieldType="tx-txHash" />;
        },
      },
    ],
    [copiedHash],
  );

  // Step 5: Update botColumns INSIDE component with useMemo
  const botColumns = useMemo(
    () => [
      {
        key: "address",
        label: "Address",
        renderCell: (row: any) => {
          return <CopyCell value={row.address} fieldType="bot-address" />;
        },
      },
      {
        key: "balance",
        label: `${user?.symbol}`,
        renderCell: (row) => {
          const truncate = (num: number, decimals: number) => {
            const factor = Math.pow(10, decimals);
            return Math.trunc(num * factor) / factor;
          };
          return (
            <div className="relative cursor-pointer inline-flex items-center group flex gap-1">
              <p>{truncate(parseFloat(row.balance), 6).toFixed(6)}</p>
            </div>
          );
        },
      },
      {
        key: "userTokenBalance",
        label: `${user?.symbol1}`,
        renderCell: (row) => {
          const truncate = (num: number, decimals: number) => {
            const factor = Math.pow(10, decimals);
            return Math.trunc(num * factor) / factor;
          };
          return (
            <div className="relative cursor-pointer inline-flex items-center group flex gap-1">
              <p>{truncate(parseFloat(row.userTokenBalance), 6).toFixed(6)}</p>
            </div>
          );
        },
      },
    ],
    [copiedHash, user],
  );

  const fetchTransactions = useCallback(async () => {
    setTransactionLoading(true);
    try {
      const res = await dispatch(
        getRecordSwap({
          page: transactionPage,
          limit: transactionRowsPerPage,
          search: debouncedFilters,
        }),
      ).unwrap();

      setTransactions(res?.result?.data ?? []);
      setTransactionTotalPages(
        Math.ceil((res?.result?.count ?? 0) / transactionRowsPerPage),
      );
    } catch {
      toast.error("Failed to load transaction history", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      setTransactions([]);
    } finally {
      setTransactionLoading(false);
    }
  }, [dispatch, transactionPage, transactionRowsPerPage, debouncedFilters]);

  useEffect(() => {
    fetchTransactions();
  }, [
    fetchTransactions,
    debouncedFilters,
    transactionPage,
    transactionRowsPerPage,
  ]);

  const validate = () => {
    if (!volume1) return "Trading volume is required";
    if (isNaN(Number(volume1))) return "Volume must be a number";

    if (volume2 && isNaN(Number(volume2)))
      return "Second volume must be a number";

    // if (!gasPrice || isNaN(Number(gasPrice))) return "Invalid gas price";
    // if (!gasLimit || isNaN(Number(gasLimit))) return "Invalid gas limit";
    // if (!slippage || isNaN(Number(slippage))) return "Invalid slippage";

    return null;
  };

  const buildPayload = (type: number): MeasurementPayload => {
    let amount: number | number[] = Number(volume1);

    if (volume2) {
      amount = [Number(volume1), Number(volume2)];
    }

    return {
      amount,
      gasLimit,
      gasPrice,
      slippage,
      type,
      emailOtp: otpToken,
    };
  };

  const getType = (method: "money" | "token", mode: "BID" | "ASK") => {
    if (method === "money" && mode === "BID") return 1;
    if (method === "money" && mode === "ASK") return 4;
    if (method === "token" && mode === "BID") return 2;
    if (method === "token" && mode === "ASK") return 3;
    return 0;
  };

  const handleTrade = async (mode: "BID" | "ASK") => {
    const isLoading = mode === "BID" ? setBidLoading : setAskLoading;
    try {
      const error = validate();
      if (error) {
        toast.error(error, {
          style: { backgroundColor: "#dc2626", color: "white" },
        });
        return;
      }

      isLoading(true);

      const type = getType(method, mode);
      const payload = buildPayload(type);

      const result = await dispatch(manualtrade(payload)).unwrap();

      toast.success("Trade executed successfully!", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      fetchTransactions();
      setVolume1("");
      setVolume2("");
      // setGasLimit("");
      // setGasPrice("");
      setSlippage("");
    } catch (err: any) {
      toast.error(
        err ||
          err?.response?.data?.message ||
          "Trade failed. Please try again.",
      );
    } finally {
      setOpenMaualeTrade(false);
      isLoading(false);
      setOtpToken("");
    }
  };

  const fetchPriceDetails = async (): Promise<void> => {
    setPriceLoading(true);
    try {
      const resultAction = await dispatch(getPriceAmount()).unwrap();
      setPriceAmount(resultAction?.result);
    } catch (error: any) {
      toast.error(error || "Failed to fetch price details", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setPriceLoading(false);
    }
  };

  useEffect(() => {
    fetchPriceDetails();
  }, []);

  const fetchPriceAmountDetails = async (): Promise<void> => {
    setBotListLoading(true);
    try {
      const payload = {
        page: addressPage,
        limit: addressRowsPerPage,
        search: debouncedFiltersAddress,
      } as any;
      const resultAction: changeWalletResponse | any = await dispatch(
        balanceAddressArray(payload),
      ).unwrap();

      const formattedData = Array.isArray(resultAction?.result?.data)
        ? resultAction?.result?.data
        : [];
      setBotList(formattedData);
      setAddressTotalPages(
        Math.ceil((formattedData?.length ?? 0) / addressRowsPerPage),
      );
    } catch (error: any) {
      toast.error(error || "Failed to fetch bot list", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setBotListLoading(false);
    }
  };

  useEffect(() => {
    fetchPriceAmountDetails();
  }, [debouncedFiltersAddress, addressPage, addressRowsPerPage]);

  useEffect(() => {
    if (priceLoading) return;
    if (!priceAmount) return;

    let start = 0;
    const end = priceAmount;
    const duration = 800;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const value = start + (end - start) * progress;
      setAnimatedPrice(value);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [priceLoading]); // <-- animation starts only when loading finishes

  const memoizedBotList = useMemo(() => botList, [botList]);
  const memoizedTransaction = useMemo(() => transactions, [transactions]);
  const handleVolumeChange = (e: any, setter: any) => {
    let value = e.target.value;

    // Allow only digits + one decimal
    value = value.replace(/[^0-9.]/g, "");

    // Prevent more than one dot
    const parts = value.split(".");
    if (parts.length > 2) {
      value = parts[0] + "." + parts[1]; // keep only first dot
    }

    // Limit decimals to 6 digits
    if (parts[1] && parts[1].length > 6) {
      value = parts[0] + "." + parts[1].slice(0, 6);
    }

    setter(value);
  };

  const handleSlippageChange = (e: ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;

    // Allow only numbers + dot
    value = value.replace(/[^0-9.]/g, "");

    // Prevent multiple dots
    const parts = value.split(".");
    if (parts.length > 2) {
      value = parts[0] + "." + parts[1];
    }

    // Allow only 2 digits after decimal
    if (parts[1] && parts[1].length > 2) {
      value = parts[0] + "." + parts[1].slice(0, 2);
    }

    // Convert to number and validate max = 2
    if (value !== "" && Number(value) > 2) {
      return; // do not update
    }

    setSlippage(value);
  };

  const withDrawToken = async () => {
    setLoadingOTPToken(true);
    try {
      const res = await dispatch(sendTabStatusOtp()).unwrap();

      toast.success(res?.message || "OTP sent to your email!", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      // setOpenTradingWithdraw(true);
    } catch (error: any) {
      toast.error(error || "Failed to send OTP", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setLoadingOTPToken(false);
    }
  };

  const handleEmailValidate = (isBid: boolean, tradeTypeValue: any) => {
    if (user?.isEmailOtpEnabled) {
      setOpenMaualeTrade(isBid);
      setTradeType(tradeTypeValue);
    } else {
      handleTrade(tradeTypeValue);
    }
  };

  return (
    <div
      className="relative min-h-screen text-white p-2 sm:p-3 space-y-4 pb-10"
      translate="no"
    >
      {/* 🌌 Ambient Background Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#B2A4FF]/10 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#BAB3E7]/5 blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 -right-20 w-80 h-80 bg-[#B2A4FF]/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* 🚀 Header Section */}
      <div className="flex flex-col gap-1 relative px-4 py-5 mb-4 overflow-hidden rounded-[20px] bg-white/[0.02] border border-white/5">
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
          <div className="absolute top-0 -left-[20%] w-[60%] h-full bg-gradient-to-r from-transparent via-[#B2A4FF]/10 to-transparent rotate-[25deg] blur-3xl animate-[raySweep1_8s_infinite]" />
          <div className="absolute top-0 -left-[10%] w-[40%] h-full bg-gradient-to-r from-transparent via-[#BAB3E7]/10 to-transparent rotate-[15deg] blur-3xl animate-[raySweep2_12s_infinite]" />
        </div>

        <div className="relative z-10">
          <h1 className="text-white text-3xl font-black tracking-tighter leading-none mb-2">
            WORK{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#B2A4FF] via-[#BAB3E7] to-[#B2A4FF] animate-gradient-x">
              SURFACE
            </span>
          </h1>
          <div className="flex items-center gap-4">
            <div className="h-[2px] w-16 bg-gradient-to-r from-[#B2A4FF] to-transparent" />
            <p className="text-[#555] text-[11px] font-bold uppercase tracking-[0.4em]">
              Real-time Liquidity & Execution Management
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 relative">
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <DataGrid
            title="Protocol Activity"
            data={memoizedTransaction}
            columns={transactionColumns as any}
            currentPage={transactionPage}
            totalPages={transactionTotalPages}
            onPageChange={setTransactionPage}
            rowsPerPage={transactionRowsPerPage}
            onFilterChange={(value) => {
              setFilters(value);
              setTransactionPage(1);
            }}
            onRowsPerPageChange={(val) => {
              setTransactionRowsPerPage(val);
              setTransactionPage(1);
            }}
            rowClickable
            loading={transactionLoading}
            className="h-[450px]"
          />

          <DataGrid
            title="Asset Distribution"
            data={memoizedBotList}
            columns={botColumns}
            currentPage={addressPage}
            totalPages={addressTotalPages}
            onPageChange={setAddressPage}
            rowsPerPage={addressRowsPerPage}
            onFilterChange={(value) => {
              setFiltersAddress(value);
              setAddressPage(1);
            }}
            onRowsPerPageChange={(val) => {
              setAddressRowsPerPage(val);
              setAddressPage(1);
            }}
            rowClickable
            loading={botListLoading}
            className="h-[300px]"
          />
        </div>

        <div className="col-span-12 lg:col-span-4">
          <Card className="bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10 p-4 flex flex-col gap-6 h-full min-h-[600px]">
            <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-[#B2A4FF]/30 to-transparent z-10" />

            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#B2A4FF]/10 flex items-center justify-center text-[#B2A4FF]">
                    <LineChart size={18} />
                  </div>
                  Market Terminal
                </h3>
              </div>

              {/* Price Display */}
              <div className="relative group">
                <div className="absolute inset-0 bg-[#B2A4FF]/5 blur-xl rounded-2xl opacity-50 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-black/40 rounded-2xl p-4 border border-white/5 text-center">
                  <span className="text-[10px] text-[#555] font-bold uppercase tracking-[0.2em] block mb-2">
                    Live Exchange Rate
                  </span>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-[#B2A4FF] text-3xl font-black tabular-nums tracking-tighter">
                      {priceLoading ? "---" : `$${animatedPrice.toFixed(12)}`}
                    </span>
                  </div>
                  {priceLoading && (
                    <div className="mt-4 flex justify-center">
                      <div className="w-4 h-4 border-2 border-[#B2A4FF]/30 border-t-[#B2A4FF] rounded-full animate-spin" />
                    </div>
                  )}
                </div>
              </div>

              <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/5 to-transparent" />

              {/* Measurement Method */}
              <div className="space-y-3">
                <p className="text-[10px] text-[#555] font-black uppercase tracking-widest pl-1">
                  Execution Mode
                </p>
                <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5 gap-1.5">
                  <button
                    onClick={() => setMethod("money")}
                    className={`flex-1 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${
                      method === "money"
                        ? "bg-[#B2A4FF] text-[#1a1b21] shadow-[0_0_20px_rgba(178,164,255,0.3)]"
                        : "text-white/40 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Fiat Volume
                  </button>
                  <button
                    onClick={() => setMethod("token")}
                    className={`flex-1 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${
                      method === "token"
                        ? "bg-[#BAB3E7] text-[#1a1b21] shadow-[0_0_20px_rgba(186,179,231,0.3)]"
                        : "text-white/40 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    Token Asset
                  </button>
                </div>
              </div>

              {/* Trading Volume Inputs */}
              <div className="space-y-3">
                <p className="text-[10px] text-[#555] font-black uppercase tracking-widest pl-1">
                  Target Volume Range
                </p>
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={volume1}
                      onChange={(e) => handleVolumeChange(e, setVolume1)}
                      className="w-full bg-black/20 border border-white/10 text-white rounded-xl h-12 px-4 focus:border-[#B2A4FF]/50 transition-all font-black text-sm placeholder:text-white/10"
                      placeholder="MIN VAL"
                    />
                  </div>
                  <div className="w-4 h-[1px] bg-white/10" />
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={volume2}
                      onChange={(e) => handleVolumeChange(e, setVolume2)}
                      className="w-full bg-black/20 border border-white/10 text-white rounded-xl h-12 px-4 focus:border-[#B2A4FF]/50 transition-all font-black text-sm placeholder:text-white/10"
                      placeholder="MAX VAL"
                    />
                  </div>
                </div>
              </div>

              {/* Slippage */}
              <div className="space-y-3">
                <p className="text-[10px] text-[#555] font-black uppercase tracking-widest pl-1">
                  Slippage Tolerance (MAX 2%)
                </p>
                <div className="relative">
                  <input
                    type="text"
                    value={slippage}
                    onChange={handleSlippageChange}
                    className="w-full bg-black/20 border border-white/10 text-white rounded-xl h-12 px-4 focus:border-[#BAB3E7]/50 transition-all font-black text-sm placeholder:text-white/10"
                    placeholder="Enter deviation cap..."
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-[#555]">
                    %
                  </div>
                </div>
              </div>

              {/* Execution Actions */}
              <div className="grid grid-cols-2 gap-4 pt-4">
                <Button
                  onClick={() => handleEmailValidate(true, "BID")}
                  disabled={bidLoading}
                  className="h-14 rounded-2xl bg-green-500/10 border border-green-500/20 text-green-500 font-black text-xs uppercase tracking-widest transition-all hover:bg-green-500/20 hover:border-green-500/50 disabled:opacity-30"
                >
                  {bidLoading ? (
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce [animation-delay:-.3s]" />
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce [animation-delay:-.5s]" />
                    </div>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Zap size={14} /> BID SIGNAL
                    </span>
                  )}
                </Button>

                <Button
                  onClick={() => handleEmailValidate(true, "ASK")}
                  disabled={askLoading}
                  className="h-14 rounded-2xl bg-pink-500/10 border border-pink-500/20 text-pink-500 font-black text-xs uppercase tracking-widest transition-all hover:bg-pink-500/20 hover:border-pink-500/50 disabled:opacity-30"
                >
                  {askLoading ? (
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-pink-500 rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-pink-500 rounded-full animate-bounce [animation-delay:-.3s]" />
                      <div className="w-1.5 h-1.5 bg-pink-500 rounded-full animate-bounce [animation-delay:-.5s]" />
                    </div>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Zap size={14} className="rotate-180" /> ASK SIGNAL
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Popup
        isOpen={openMaualeTrade}
        onClose={() => {
          setOpenMaualeTrade(false);
          setOtpToken("");
        }}
        title="Institutional Trade Execution"
      >
        <div className="p-4 space-y-4">
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="token-otp"
                className="text-[10px] font-black text-[#555] uppercase tracking-widest"
              >
                Two-Factor Authentication
              </label>
              <div className="flex gap-3">
                <input
                  id="token-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpToken}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^\d*$/.test(val)) setOtpToken(val);
                  }}
                  placeholder="6-DIGIT CODE"
                  className="flex-1 bg-black/20 border border-white/10 text-white rounded-xl h-12 px-4 focus:border-[#B2A4FF]/50 transition-all font-mono text-center tracking-[1em] placeholder:tracking-normal placeholder:font-sans placeholder:text-xs"
                />
                <button
                  onClick={withDrawToken}
                  disabled={loadingOTPToken}
                  className="px-6 h-12 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-30"
                >
                  {loadingOTPToken ? (
                    <div className="w-4 h-4 border-2 border-[#B2A4FF] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "GET CODE"
                  )}
                </button>
              </div>
              {changeAddressErrorsToken.otpToken && (
                <p className="text-red-500 text-[10px] font-bold mt-1 uppercase tracking-tight">
                  {changeAddressErrorsToken.otpToken}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-white/5">
            <button
              onClick={() => setOpenMaualeTrade(false)}
              className="flex-1 h-12 rounded-xl border border-white/10 text-white/60 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all"
            >
              Terminate
            </button>
            <Button
              onClick={() => handleTrade(tradeType)}
              disabled={tradeType === "BID" ? bidLoading : askLoading}
              variant="premium"
              className="flex-1 h-12 rounded-xl text-[10px]"
            >
              CONFIRM EXECUTION
            </Button>
          </div>
        </div>
      </Popup>
    </div>
  );
}
