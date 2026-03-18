"use client";
import { motion } from "framer-motion";
import {
  ChevronDown,
  Copy,
  Edit,
  Info,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import QRCode from "react-qr-code";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import Profile from "../../../Public/Images/Profile.png";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardHeader } from "../../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import Popup from "../../components/ui/Popup";
import DataGrid from "../../components/ui/DataGrid";
import { useCategorizedBots } from "../../hooks/useCategorizedBots";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { sendTabStatusOtp } from "../../store/slices/authSlice";
import {
  balanceAddressArray,
  changeWalletAddress,
  changewalletto,
  GetBotDetails,
  GetBotRecordSwap,
  withdraw,
} from "../../store/slices/botSlice";
import BotCard, { BotCardProps } from "./BotCard";
// interface DashboardProps {
//   onNavigate: (screen: string) => void;
// }

interface Bot {
  address: string;
  privateKey: string;
  createdAt: string;
  primary: boolean;
}

interface Transaction {
  pair: string;
  type: string;
  price: string;
  amount: string;
  order: string;
  time: string;
}

// Debounce Hook
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

// QR Code Modal Component
const QRCodeModal = ({ open, onOpenChange, value, title }: any) => {
  const safeValue = value ?? "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-[#1a1b21]/95 backdrop-blur-2xl border-white/10 rounded-[24px] shadow-2xl overflow-hidden">
        {/* Animated Rays Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
          <div className="absolute top-0 -left-[20%] w-[60%] h-full bg-gradient-to-r from-transparent via-[#B2A4FF]/10 to-transparent rotate-[25deg] blur-3xl animate-[raySweep1_8s_infinite]" />
        </div>

        <DialogHeader className="relative z-10">
          <DialogTitle className="text-white font-black uppercase tracking-tight flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#B2A4FF]/10 flex items-center justify-center text-[#B2A4FF]">
              <QRCode
                size={16}
                value={safeValue}
                fgColor="#B2A4FF"
                bgColor="transparent"
              />
            </div>
            {title}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center gap-6 py-8 relative z-10">
          {safeValue ? (
            <>
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white/5 p-6 rounded-[24px] border border-white/10 shadow-inner relative group"
              >
                <div className="absolute inset-0 bg-[#B2A4FF]/5 blur-2xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-white p-4 rounded-xl">
                  <QRCode value={safeValue} size={180} />
                </div>
              </motion.div>
              <div className="space-y-2 w-full">
                <p className="text-[10px] text-[#555] font-black uppercase tracking-widest text-center">
                  Target Synchronization Address
                </p>
                <div className="bg-black/40 border border-white/5 p-4 rounded-xl">
                  <p className="text-xs text-[#B2A4FF] text-center break-all font-mono leading-relaxed">
                    {safeValue}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="py-12 flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full border border-white/5 flex items-center justify-center">
                <Info size={24} className="text-white/10" />
              </div>
              <p className="text-white/20 font-black uppercase tracking-widest text-[10px]">
                Link Not Detected
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-center pb-4 relative z-10">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl border-white/10 hover:bg-white/5 text-[10px] font-black uppercase tracking-widest px-8"
          >
            Close Terminal
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// { onNavigate }: DashboardProps

function Dashboard() {
  // const { botDetailsLoading } = useAppSelector((state) => state.bot);
  const { CommonBot, StrategyBot } = useCategorizedBots();
  const [copied, setCopied] = useState<string | null>(null);
  const [gasQROpen, setGasQROpen] = useState(false);
  const [tradeQROpen, setTradeQROpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageWallet, setPageWallet] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [rowsPerPageWallet, setRowsPerPageWallet] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPagesWallet, setTotalPagesWallet] = useState(1);
  const [totalBal, setTotalBal] = useState(0);
  const [filter, _setFilter] = useState("");
  const [botList, setBotList] = useState<Bot[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [filtersAddress, setFiltersAddress] = useState<Record<string, string>>(
    {},
  );
  const debouncedFilters = useDebounce(filters, 400);
  const debouncedFiltersAddress = useDebounce(filtersAddress, 400);
  const [addressToken, setAddressToken] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [errorsToken, setErrorsToken] = useState({ address: "", otp: "" });
  const [changeAddressErrorsToken, setChangeAddressErrorsToken] = useState({
    otpToken: "",
  });
  const [address, setAddress] = useState("");
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState({ address: "", otp: "" });
  const [loading, setLoading] = useState(false);
  const [loadingOTP, setLoadingOTP] = useState(false);
  const [loadingOTPToken, setLoadingOTPToken] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  const debouncedFilter = useDebounce(filter, 400);
  const [open, setOpen] = useState(false);
  const [openWithdraw, setOpenWithdraw] = useState(false);
  const [openTradingWithdraw, setOpenTradingWithdraw] = useState(false);
  const [openChangeAddress, setOpenChangeAddress] = useState(false);

  const [openChangeRandomAddress, setOpenChangeRandomAddress] = useState(false);

  const [changeTradeAddress, setChangeTradeAddress] = useState("");
  const prevFilter = useRef(debouncedFilter);
  const dispatch = useAppDispatch();
  const [gasAddress, setGasAddress] = useState("");
  const [gasBalance, setGasBalance] = useState("");
  const [firstTokenVal, setFirstTokenVal] = useState(0);
  const [secondTokenVal, setSecondTokenVal] = useState(0);
  const [balance, setBalance] = useState<any>("");
  // const tradeAddress = "0xd6a9228CEA7816B6b42eb1d5cE3b9dEf49731d13";
  const { user } = useAppSelector((state) => state.auth);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedHash, setCopiedHash] = useState<{
    field: string;
    value: string;
  } | null>(null);
  const [changeAddressLoading, setChangeAddressLoading] = useState(false);
  useEffect(() => {
    dispatch(GetBotDetails("decentralized"));
  }, [dispatch]);
  const handleCopy = useCallback((address: string | any) => {
    navigator.clipboard.writeText(address);
    setCopied(address);
    toast.success("Copied to clipboard", {
      style: { backgroundColor: "#16a34a", color: "white" },
    });
    setTimeout(() => setCopied(null), 1500);
  }, []);

  const withDraw = async () => {
    setLoadingOTP(true);
    try {
      const res = await dispatch(sendTabStatusOtp()).unwrap();

      toast.success(res?.message || "OTP sent to your email!", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      // setOpen(true);
    } catch (error: any) {
      toast.error(error || "Failed to send OTP", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    } finally {
      setLoadingOTP(false);
    }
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
  // Step 1: Change copiedHash state to track field-specific copies

  // Step 2: Update handleCopyHash function
  const handleCopyHash = async (hash: string, field: string) => {
    try {
      await navigator.clipboard.writeText(hash);

      // Store both field type and value
      setCopiedHash({ field, value: hash });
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

  // Step 3: Update botColumns useMemo
  const botColumns = useMemo(
    () => [
      {
        key: "address",
        label: "Address",
        renderCell: (row: any) => {
          const txHash = row.address;

          const short =
            txHash?.length > 10
              ? `${txHash.slice(0, 5)}...${txHash.slice(-5)}`
              : txHash;

          const isCopied =
            copiedHash?.field === "botlist-address" &&
            copiedHash?.value === txHash;

          return (
            <div className="relative group inline-flex items-center">
              {/* Highlight if primary */}
              {/* {row.primary && (
                <span className="text-xs text-blue-400 mr-2 font-semibold">
                  ★
                </span>
              )} */}

              <div
                onClick={() => handleCopyHash(txHash, "botlist-address")}
                className="cursor-pointer inline-flex items-center gap-2"
              >
                <p className="text-white">{short}</p>

                <span className="md:hidden flex items-center">
                  {isCopied ? (
                    <div className="flex items-center gap-1">
                      <Copy size={14} className="text-gray-400" />
                      <span>Copied!</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <Copy size={14} className="text-gray-400" />
                      <span>Click to Copy</span>
                    </div>
                  )}
                </span>
              </div>

              {/* Desktop Tooltip */}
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
        },
      },

      {
        key: "balance",
        label: `${user?.symbol}`,
        renderCell: (row: any) => {
          const truncate = (num: number, decimals: number) => {
            const factor = Math.pow(10, decimals);
            return Math.trunc(num * factor) / factor;
          };
          return (
            <div className="relative cursor-pointer inline-flex items-center group flex gap-1 font-mono uppercase tracking-tighter">
              <p>{truncate(parseFloat(row.balance), 6).toFixed(6)}</p>
            </div>
          );
        },
      },

      {
        key: "userTokenBalance",
        label: `${user?.symbol1}`,
        renderCell: (row: any) => {
          const truncate = (num: number, decimals: number) => {
            const factor = Math.pow(10, decimals);
            return Math.trunc(num * factor) / factor;
          };
          return (
            <div className="relative cursor-pointer inline-flex items-center group flex gap-1 font-mono uppercase tracking-tighter">
              <p>{truncate(parseFloat(row.userTokenBalance), 6).toFixed(6)}</p>
            </div>
          );
        },
      },
      {
        key: "primary",
        label: "Action",
        disableSearch: true,
        renderCell: (row: any) => {
          const isSelected = row.primary === true;
          const handlePrimaryChange = async (selectedRow: any) => {
            setChangeTradeAddress(selectedRow.address);
            if (!user?.isEmailOtpEnabled) {
              handleConfirmChangeAddress(selectedRow.address);
            } else {
              setOpenChangeAddress(true);
            }
          };

          return (
            <div className="flex justify-center items-center">
              {/* Hidden real checkbox */}
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => handlePrimaryChange(row)} // only one will be true
                className="hidden"
              />

              {/* Custom checkbox UI */}
              <div
                onClick={() => handlePrimaryChange(row)}
                className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer
                  ${
                    isSelected
                      ? "bg-green-500 border-green-500"
                      : "border-gray-400"
                  }`}
              >
                {isSelected && (
                  <span className="text-white text-sm font-bold">✓</span>
                )}
              </div>
            </div>
          );
        },
      },
    ],
    [copiedHash, user],
  );

  // Step 4: Update botRecordSwapColumns useMemo
  const botRecordSwapColumns = useMemo(
    () => [
      {
        key: "strategy",
        label: "Strategy",
        renderCell: (row: any) => {
          function camelToNormal(text: string = "") {
            return text
              .replace(/([A-Z])/g, " $1")
              .replace(/^./, (s) => s.toUpperCase())
              .trim();
          }

          return (
            <div className="relative cursor-pointer inline-flex items-center gap-2 group">
              <p className="text-white text-[14px]">
                {camelToNormal(row.strategy)}
              </p>
            </div>
          );
        },
      },
      {
        key: "txHash",
        label: "TX Hash",
        renderCell: (row: any) => {
          const txHash = row.txHash;

          const short =
            txHash?.length > 10
              ? `${txHash.slice(0, 5)}...${txHash.slice(-5)}`
              : txHash;

          const isCopied =
            copiedHash?.field === "txlist-txHash" &&
            copiedHash?.value === txHash;

          return (
            <div
              className="relative cursor-pointer inline-flex items-center gap-2 group font-mono"
              onClick={() => handleCopyHash(txHash, "txlist-txHash")}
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

              <p className="hidden md:block absolute left-1/2 -top-7 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-white text-xs bg-gray-700 px-2 py-1 rounded-lg whitespace-nowrap z-20 pointer-events-none">
                {isCopied ? "Copied!" : "Click to Copy"}
              </p>
            </div>
          );
        },
      },

      {
        key: "address",
        label: "Address",
        renderCell: (row: any) => {
          const txHash = row.address;

          const short =
            txHash?.length > 10
              ? `${txHash.slice(0, 5)}...${txHash.slice(-5)}`
              : txHash;

          const isCopied =
            copiedHash?.field === "txlist-address" &&
            copiedHash?.value === txHash;

          return (
            <div
              className="relative cursor-pointer inline-flex items-center gap-2 group font-mono"
              onClick={() => handleCopyHash(txHash, "txlist-address")}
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

              <p className="hidden md:block absolute left-1/2 -top-7 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-white text-xs bg-gray-700 px-2 py-1 rounded-lg whitespace-nowrap z-20 pointer-events-none">
                {isCopied ? "Copied!" : "Click to Copy"}
              </p>
            </div>
          );
        },
      },
      {
        key: "price",
        label: "Price",
        renderCell: (row: any) => {
          const truncate = (num: number, decimals: number) => {
            const factor = Math.pow(10, decimals);
            return Math.trunc(num * factor) / factor;
          };

          return (
            <div className="relative cursor-pointer inline-flex items-center group flex gap-1 font-mono uppercase tracking-tighter">
              <p>{truncate(parseFloat(row.price), 6).toFixed(6)}</p>
            </div>
          );
        },
      },
      {
        key: "fromAmount",
        label: "From",
        renderCell: (row: any) => {
          const truncate = (num: number, decimals: number) => {
            const factor = Math.pow(10, decimals);
            return Math.trunc(num * factor) / factor;
          };
          return (
            <div className="relative cursor-pointer inline-flex items-center group flex gap-1 font-mono uppercase tracking-tighter">
              <p>{truncate(parseFloat(row.fromAmount), 6).toFixed(6)}</p>

              <p>{row?.fromSymbol}</p>
            </div>
          );
        },
      },
      {
        key: "toAmount",
        label: "To",
        renderCell: (row: any) => {
          const truncate = (num: number, decimals: number) => {
            const factor = Math.pow(10, decimals);
            return Math.trunc(num * factor) / factor;
          };
          return (
            <div className="relative cursor-pointer inline-flex items-center group flex gap-1 font-mono uppercase tracking-tighter">
              <p>{truncate(parseFloat(row.toAmount), 6).toFixed(6)}</p>

              <p>{row?.toSymbol}</p>
            </div>
          );
        },
      },
    ],
    [copiedHash],
  );
  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await dispatch(
        GetBotRecordSwap({
          page,
          limit: rowsPerPage,
          search: debouncedFilters as any,
        }),
      ).unwrap();

      setTransactions(res?.result?.data ?? []);
      setTotalPages(Math.ceil((res?.result?.count ?? 0) / rowsPerPage));
    } catch {
      toast.error("Failed to load login history");
      setTransactions([]);
    } finally {
      setLoading(false);
      setFilterLoading(false);
      // prevFilter.current = debouncedFilters;
    }
  }, [page, rowsPerPage, debouncedFilters]);

  const HandelChangeWalletAddress = async () => {
    setChangeAddressLoading(true);
    const payload = {
      emailOtp: otpToken,
    };
    try {
      const result = await dispatch(changeWalletAddress(payload)).unwrap();

      toast.success(result?.message, {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      const wallets = result?.walletAddresses ?? [];
      setBotList(wallets); //update full address array

      // Find new primary wallet
      const primaryWallet = wallets.find((i: any) => i.primary) || wallets[0];
      // Update UI balances and address
      setGasAddress(primaryWallet?.address ?? "");
      setGasBalance(primaryWallet?.gasBalance ?? "");
      setBalance(primaryWallet?.balance ?? 0);
      setFirstTokenVal(primaryWallet?.balance ?? 0);
      setSecondTokenVal(primaryWallet?.userTokenBalance ?? 0);
      // Force UI tick only new primary
      setBotList((prev) =>
        prev.map((item: any) =>
          item._id === primaryWallet._id
            ? { ...item, primary: true }
            : { ...item, primary: false },
        ),
      );

      // Also refresh wallets & totals
      fetchPriceDetails();
    } catch (err: any) {
      toast.error(
        err?.message ||
          err?.response?.data?.message ||
          err ||
          "Change Address failed. Please try again.",
      );
    } finally {
      setChangeAddressLoading(false);
      setOpenChangeRandomAddress(false);
      setOtpToken("");
    }
  };

  // const gasAddress = "0xD52A5f52C916Ecc4b624a67B0Fe939aD696993f1";

  const fetchPriceDetails = async (): Promise<void> => {
    setFilterLoading(true);
    try {
      const payload = {
        page: pageWallet,
        limit: rowsPerPageWallet,
        search: debouncedFiltersAddress,
      } as any;
      const resultAction: any = await dispatch(
        balanceAddressArray(payload),
      ).unwrap();

      const formattedData = Array.isArray(resultAction?.result?.data)
        ? resultAction?.result?.data
        : [];

      const totalBalance = formattedData?.reduce(
        (sum: any, item: any) => sum + Number(item?.balance || 0),
        0,
      );

      setTotalBal(totalBalance);
      setBotList(formattedData);

      setTotalPagesWallet(
        Math.ceil((formattedData.length ?? 0) / rowsPerPageWallet),
      );

      const primaryWallet =
        resultAction?.result?.data?.find((i: any) => i.primary) ||
        resultAction?.result?.data?.[0];
      setBalance(primaryWallet?.balance ?? 0);
      setGasAddress(primaryWallet?.address ?? "");
      setGasBalance(primaryWallet?.gasBalance ?? "");
      setFirstTokenVal(primaryWallet?.balance ?? 0);
      setSecondTokenVal(primaryWallet?.userTokenBalance ?? 0);
    } catch (error: any) {
      toast.error(
        error ||
          error?.response?.data?.message ||
          error?.response?.data?.errors ||
          error?.response?.data?.error ||
          "Failed to fetch user details",
        {
          style: { backgroundColor: "#dc2626", color: "white" },
        },
      );
    } finally {
      setFilterLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleExportExcel = () => {
    const exportData = botList.map((item: any) => ({
      Address: item.address,
      USDT: item.balance,
      BUSD: item.userTokenBalance,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Bot Address List");

    XLSX.writeFile(workbook, "bot-address-list.xlsx");
  };

  const validate = () => {
    let newErrors = { address: "", otp: "" };
    let isValid = true;

    if (!address.trim()) {
      newErrors.address = "Receiving address is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const validateToken = () => {
    let newErrors = { address: "", otp: "" };
    let isValid = true;

    if (!addressToken.trim()) {
      newErrors.address = "Receiving address is required";
      isValid = false;
    }

    setErrorsToken(newErrors);
    return isValid;
  };

  const handleConfirm = async () => {
    if (!validate()) return;

    setChangeAddressLoading(true);
    try {
      const result = await dispatch(
        withdraw({ address: address, emailOtp: otp, type: "gas" }),
      ).unwrap();
      toast.success(result?.message, {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      setOpen(false);
      setAddress("");
      setOtp("");
    } catch (err: any) {
      console.error("Withdrawal Error:", err);
      toast.error(
        err ||
          err?.response?.data?.message ||
          err?.response?.data?.errors ||
          err?.response?.data?.error ||
          "Withdrawal failed. Please try again.",
      );
    } finally {
      setChangeAddressLoading(false);
    }
  };

  const handleConfirmToken = async () => {
    if (!validateToken()) return;

    setChangeAddressLoading(true);
    try {
      const result = await dispatch(
        withdraw({ address: addressToken, emailOtp: otpToken, type: "token" }),
      ).unwrap();

      if (result?.success) {
        toast.success(result?.message || "Withdraw successful!", {
          style: { backgroundColor: "#16a34a", color: "white" },
        });
      } else {
        toast.error(result?.message || "Withdraw failed!");
      }

      setOpenTradingWithdraw(false);
      setAddressToken("");
      setOtpToken("");
    } catch (err: any) {
      console.error("Withdrawal Error:", err);
      toast.error(err || "Withdrawal failed. Please try again.");
    } finally {
      setChangeAddressLoading(false);
    }
  };

  const handleConfirmChangeAddress = async (changeAddress: string) => {
    try {
      const res = await dispatch(
        changewalletto({
          address: changeAddress,
          emailOtp: otpToken,
        }),
      ).unwrap();
      if (res?.success) {
        toast.success("Primary bot updated", {
          style: { backgroundColor: "#16a34a", color: "white" },
        });
        fetchPriceDetails();
      } else {
        toast.error(res?.message || "Failed to update");
      }
    } catch (error: any) {
      toast.error(error || "Failed to update");
    } finally {
      setAddressToken("");
      setOtpToken("");
      setOpenChangeAddress(false);
    }
  };

  useEffect(() => {
    fetchPriceDetails();
  }, [pageWallet, rowsPerPageWallet, debouncedFiltersAddress, dispatch]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const memoizedBotList = useMemo(() => botList, [botList]);

  const { activeCommonBotId, activeStrategyBotId } = useAppSelector(
    (state) => state.bot,
  );

  return (
    <div
      className="relative min-h-screen text-white p-2 sm:p-3 space-y-3 pb-8"
      translate="no"
    >
      {/* 🌌 Ambient Background Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#B2A4FF]/10 blur-[120px] rounded-full pointer-events-none -z-10 animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#BAB3E7]/5 blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-0 -right-20 w-80 h-80 bg-[#B2A4FF]/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      {/* 🚀 Header Section */}
      <div className="flex flex-col gap-1 relative px-4 py-5 mb-4 overflow-hidden rounded-[20px] bg-white/[0.02] border border-white/5">
        {/* Animated Rays */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-30">
          <div className="absolute top-0 -left-[20%] w-[60%] h-full bg-gradient-to-r from-transparent via-[#B2A4FF]/10 to-transparent rotate-[25deg] blur-3xl animate-[raySweep1_8s_infinite]" />
          <div className="absolute top-0 -left-[10%] w-[40%] h-full bg-gradient-to-r from-transparent via-[#BAB3E7]/10 to-transparent rotate-[15deg] blur-3xl animate-[raySweep2_12s_infinite]" />
        </div>

        <div className="relative z-10">
          <h1 className="text-white text-3xl font-black tracking-tighter leading-none mb-1">
            DECENTRALIZED{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#B2A4FF] via-[#BAB3E7] to-[#B2A4FF] animate-gradient-x">
              DASHBOARD
            </span>
          </h1>
          <div className="flex items-center gap-4">
            <div className="h-[2px] w-16 bg-gradient-to-r from-[#B2A4FF] to-transparent" />
            <p className="text-[#555] text-[11px] font-bold uppercase tracking-[0.4em]">
              Institutional Grade Portfolio Management
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 relative">
        <div className="space-y-4">
          <Card className="bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10 group">
            {/* Top Glow Edge */}
            <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-[#B2A4FF]/30 to-transparent z-10" />

            <CardHeader className="border-b border-white/5 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#B2A4FF]/10 flex items-center justify-center text-[#B2A4FF]">
                  <Info size={18} />
                </div>
                <p className="text-white font-black text-lg tracking-tight uppercase">
                  User Overview
                </p>
              </div>
            </CardHeader>
            <CardContent className="text-sm p-4 space-y-4">
              <div className="flex flex-col sm:flex-row gap-6">
                {/* Profile Visual */}
                <div className="relative shrink-0 flex items-center justify-center">
                  <div className="absolute inset-0 bg-[#B2A4FF]/20 blur-xl rounded-full opacity-50" />
                  <div className="relative w-20 h-20 rounded-2xl border-2 border-white/10 p-1 bg-[#1a1b21]">
                    <img
                      src={Profile}
                      className="w-full h-full rounded-xl object-cover"
                      alt="Profile"
                    />
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-[#1a1b21]" />
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white/[0.03] rounded-xl p-4 border border-white/5">
                    <span className="text-[9px] text-[#555] font-bold uppercase tracking-widest block mb-1">
                      Account Holder
                    </span>
                    <p className="text-white font-black tracking-tight">
                      {user?.name || "DEMO USER"}
                    </p>
                    <p className="text-[#B2A4FF] text-[10px] font-bold mt-1 opacity-60">
                      {user?.email}
                    </p>
                  </div>
                  <div className="bg-white/[0.03] rounded-xl p-4 border border-white/5">
                    <span className="text-[9px] text-[#555] font-bold uppercase tracking-widest block mb-1">
                      Financial Overview
                    </span>
                    <div className="flex items-baseline gap-2">
                      <p className="text-[#B2A4FF] text-[10PX] font-black tabular-nums">
                        {totalBal}
                      </p>
                      <span className="text-[10px] text-[#555] font-bold uppercase">
                        {user?.symbol}
                      </span>
                    </div>
                    <div className="mt-2 px-2 py-0.5 w-fit rounded bg-[#B2A4FF]/10 border border-[#B2A4FF]/20 text-[#B2A4FF] text-[8px] font-black uppercase">
                      Global Balance
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <DataGrid
            title="Transaction Log"
            data={transactions}
            columns={botRecordSwapColumns}
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            rowsPerPage={rowsPerPage}
            onFilterChange={(value) => {
              setFilters(value);
              setPage(1);
            }}
            onRowsPerPageChange={(val) => {
              setRowsPerPage(val);
              setPage(1);
            }}
            rowClickable
            loading={loading}
          />
        </div>

        <Card className="bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10 p-6 flex flex-col gap-8">
          <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-[#B2A4FF]/30 to-transparent z-10" />

          <div className="space-y-6">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#B2A4FF]/10 flex items-center justify-center text-[#B2A4FF]">
                  <Wallet size={18} />
                </div>
                Gas Infrastructure
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-gray-400 w-40">Gas Address:</label>

              <div className="flex-1 flex items-center gap-2">
                <Input
                  readOnly
                  value={gasAddress}
                  className="bg-black/20 border-white/10 text-white rounded-xl h-10 px-4 focus:border-[#B2A4FF]/50 transition-all font-mono text-[13px]"
                />

                {/* Tooltip Wrapper */}
                <div className="relative group cursor-pointer">
                  <Info size={18} className="text-gray-400" />

                  {/* Tooltip */}
                  <div
                    className="
          absolute -right-[140px] -translate-x-1/2 top-full mt-2
          opacity-0 group-hover:opacity-100
          pointer-events-none
          transition-all duration-200
          bg-black text-white text-xs w-64 p-3 rounded shadow-lg z-50
        "
                  >
                    This Address is used solely for paying gas fees for
                    transactions. It is fully controlled by the user. Please do
                    not transfer any other assets to this address, as they
                    cannot be recovered.
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 ">
              <Button
                onClick={() => handleCopy(gasAddress)}
                variant="premium"
                className="h-10 rounded-xl text-[12px]"
              >
                {copied ? "COPIED" : "COPY"}
              </Button>

              <Button
                variant="outline"
                className="h-10 rounded-xl border-white/10 hover:bg-white/5 text-white bg-transparent text-[12px] font-black uppercase tracking-widest "
                onClick={() => setGasQROpen(true)}
              >
                QR VIEW
              </Button>

              {/* <Button
                  onClick={() => setOpenWithdraw(true)}
                  className="py-2 !text-[12px] h-[30px] flex items-center"
                >
                  ALLOCATE BNB
                </Button> */}

              <Button
                onClick={() => {
                  setOpen(true);
                }}
                variant="premium"
                className="h-10 rounded-xl col-span-2 md:col-span-1 text-[12px]"
              >
                WITHDRAWAL
              </Button>
            </div>

            {/* Balance */}
            <div className="bg-white/[0.03] px-4 py-3 rounded-xl border border-white/5 w-full flex items-center justify-between">
              <span className="text-[10px] text-[#555] font-bold uppercase tracking-widest">
                Available Gas
              </span>
              <span className="text-[#B2A4FF] font-black text-lg tabular-nums">
                {gasBalance}
              </span>
            </div>
          </div>

          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/5 to-transparent" />

          {/* TRADING CONTRACT */}
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#BAB3E7]/10 flex items-center justify-center text-[#BAB3E7]">
                  <ChevronDown size={18} />
                </div>
                Protocol Execution
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="text-gray-400 w-40">Contract Address:</label>

              <div className="flex-1 flex items-center gap-2">
                <Input
                  readOnly
                  value={user?.routerAddress ?? ""}
                  className="bg-black/20 border-white/10 text-white rounded-xl h-10 px-4 focus:border-[#BAB3E7]/50 transition-all font-mono text-[13px]"
                />

                {/* Tooltip Wrapper */}
                <div className="relative group cursor-pointer">
                  <Info size={18} className="text-gray-400" />

                  {/* Tooltip */}
                  <div
                    className="
          absolute -right-[140px] -translate-x-1/2 top-full mt-2
          opacity-0 group-hover:opacity-100
          pointer-events-none
          transition-all duration-200
          bg-black text-white text-xs w-64 p-3 rounded shadow-lg z-50
        "
                  >
                    This Address is used for executing transactions and is fully
                    controlled by the user. The bot provider will not have
                    access to any assets. Please transfer only required tokens;
                    other assets cannot be recovered.
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button
                onClick={() => handleCopy(user?.routerAddress)}
                variant="premium"
                className="h-10 rounded-xl text-[12px]"
              >
                COPY
              </Button>

              <Button
                variant="outline"
                className="h-10 rounded-xl border-white/10 hover:bg-white/5 text-white bg-transparent text-[12px] font-black uppercase tracking-widest "
                onClick={() => setTradeQROpen(true)}
              >
                QR VIEW
              </Button>

              <Button
                onClick={() => {
                  setOpenTradingWithdraw(true);
                }}
                disabled={loadingOTPToken}
                variant="premium"
                className="h-10 rounded-xl col-span-2 md:col-span-1 text-[12px]"
              >
                WITHDRAWAL
              </Button>

              {/* <Button className="py-2 text-sm">REFRESH</Button> */}
            </div>

            {/* Balances */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#B2A4FF]/5 p-4 rounded-xl border border-[#B2A4FF]/10">
                <p className="text-[10px] text-[#555] font-bold uppercase tracking-widest mb-1">
                  {user?.symbol}
                </p>
                <p className="text-white text-2xl font-black tabular-nums tracking-tight">
                  {firstTokenVal}
                </p>
              </div>

              <div className="bg-[#BAB3E7]/5 p-4 rounded-xl border border-[#BAB3E7]/10">
                <p className="text-[10px] text-[#555] font-bold uppercase tracking-widest mb-1">
                  {user?.symbol1}
                </p>
                <p className="text-white text-2xl font-black tabular-nums tracking-tight">
                  {secondTokenVal}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-8">
        <Card className="bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10 p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-2">
              <Zap size={20} className="text-[#B2A4FF]" />
              Strategic Fleet
            </h3>
            <div className="px-3 py-1 rounded-full bg-[#BAB3E7]/10 border border-[#BAB3E7]/20 text-[#BAB3E7] text-[9px] font-black uppercase tracking-widest">
              ACTIVE ASSETS
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] text-[#555] font-bold uppercase tracking-[0.2em] border-l-2 border-[#B2A4FF] pl-3">
              Algorithmic Controllers
            </h4>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {StrategyBot.slice(0, 2).map((bot: BotCardProps) => (
                <BotCard
                  key={bot._id}
                  {...bot}
                  activeBotId={activeStrategyBotId}
                  categoryType="STRATEGY"
                />
              ))}

              {StrategyBot.length === 0 && (
                <div className="bg-white/[0.02] rounded-xl py-8 border border-white/5 text-center col-span-full">
                  <p className="text-[#555] text-[10px] font-bold uppercase tracking-widest">
                    No Intelligence Modules Detected
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] text-[#555] font-bold uppercase tracking-[0.2em] border-l-2 border-[#BAB3E7] pl-3">
              Foundation Modules
            </h4>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {CommonBot.slice(0, 2).map((bot: BotCardProps) => (
                <BotCard
                  key={bot._id}
                  {...bot}
                  activeBotId={activeCommonBotId}
                  categoryType="COMMON"
                />
              ))}

              {CommonBot.length === 0 && (
                <div className="bg-white/[0.02] rounded-xl py-8 border border-white/5 text-center col-span-full">
                  <p className="text-[#555] text-[10px] font-bold uppercase tracking-widest">
                    Standard Units Offline
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card className="bg-[#1a1b21]/40 backdrop-blur-xl rounded-[20px] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-white/10 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-2">
              <Wallet size={20} className="text-[#BAB3E7]" />
              Vault Directory
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => fetchPriceDetails()}
                className="px-2 py-1 rounded bg-white/5 border border-white/10 text-white/40 hover:text-white transition-colors"
              >
                <span className="text-[9px] font-bold uppercase">Sync</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            <DataGrid
              title="Address Management"
              data={memoizedBotList}
              columns={botColumns}
              currentPage={pageWallet}
              totalPages={totalPagesWallet}
              onPageChange={setPageWallet}
              rowsPerPage={rowsPerPageWallet}
              onRowsPerPageChange={(val) => {
                setRowsPerPageWallet(val);
                setPageWallet(1);
              }}
              onFilterChange={(value) => {
                setFiltersAddress(value);
                setPageWallet(1);
              }}
              rowClickable
              loading={filterLoading}
            />
          </div>

          <div className="flex gap-3 flex-wrap pt-4 border-t border-white/5">
            <Button
              variant="premium"
              size="sm"
              className="h-10 px-6 rounded-xl"
              onClick={() => {
                if (!user?.isEmailOtpEnabled) {
                  HandelChangeWalletAddress();
                } else {
                  setOpenChangeRandomAddress(true);
                }
              }}
            >
              {changeAddressLoading ? (
                <div className="flex gap-1">
                  <div className="w-1 h-1 bg-black rounded-full animate-bounce" />
                  <div className="w-1 h-1 bg-black rounded-full animate-bounce [animation-delay:-.3s]" />
                  <div className="w-1 h-1 bg-black rounded-full animate-bounce [animation-delay:-.5s]" />
                </div>
              ) : (
                "SHIFT ADDRESS"
              )}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportExcel}
              className="h-10 rounded-xl border-white/10 hover:bg-white/5 text-white bg-transparent text-[12px] font-black uppercase tracking-widest "
            >
              EXPORT LEDGER
            </Button>
          </div>
        </Card>
      </div>
      {/* QR Code Modals */}
      <QRCodeModal
        open={gasQROpen}
        onOpenChange={setGasQROpen}
        value={gasAddress}
        title="Gas Wallet QR Code"
      />
      <QRCodeModal
        open={tradeQROpen}
        onOpenChange={setTradeQROpen}
        value={user?.routerAddress}
        title="Trading Contract QR Code"
      />
      <Popup
        isOpen={open}
        onClose={() => {
          setOpen(false);
          setOtpToken("");
        }}
        title={
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#B2A4FF]/10 flex items-center justify-center text-[#B2A4FF]">
              <Zap size={18} />
            </div>
            <span className="font-black uppercase tracking-tight">
              Gas Distribution Protocol
            </span>
          </div>
        }
      >
        <div className="p-1 space-y-6 relative overflow-hidden">
          {/* 🌌 Ambient Background Glows */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#B2A4FF]/10 blur-[50px] rounded-full pointer-events-none -z-10" />

          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="gas-address"
                className="text-[10px] font-black text-[#555] uppercase tracking-widest pl-1"
              >
                Target Liquidity Address
              </label>
              <input
                id="gas-address"
                type="text"
                value={address}
                onChange={(e) => {
                  const value = e.target.value;
                  const cleaned = value.replace(/[^a-zA-Z0-9]/g, "");
                  setAddress(cleaned);
                }}
                placeholder="0x..."
                className="w-full bg-black/20 border border-white/10 text-white rounded-xl h-12 px-4 focus:border-[#B2A4FF]/50 transition-all font-mono text-xs placeholder:text-white/10"
              />
              {errors.address && (
                <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight pl-1">
                  {errors.address}
                </p>
              )}
            </div>

            {user?.isEmailOtpEnabled && (
              <div className="space-y-2">
                <label
                  htmlFor="gas-otp"
                  className="text-[10px] font-black text-[#555] uppercase tracking-widest pl-1"
                >
                  Neural Chain Authorization
                </label>
                <div className="flex gap-3">
                  <input
                    id="gas-otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^\d*$/.test(val)) setOtp(val);
                    }}
                    placeholder="6-DIGIT CODE"
                    className="flex-1 bg-black/20 border border-white/10 text-white rounded-xl h-12 px-4 focus:border-[#B2A4FF]/50 transition-all font-mono text-center tracking-[1em] placeholder:tracking-normal placeholder:font-sans placeholder:text-xs"
                  />
                  <button
                    onClick={() => withDraw()}
                    disabled={loadingOTP}
                    className="px-6 h-12 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-30"
                  >
                    {loadingOTP ? (
                      <div className="w-4 h-4 border-2 border-[#B2A4FF] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      "Get Code"
                    )}
                  </button>
                </div>
                {errors.otp && (
                  <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight pl-1">
                    {errors.otp}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t border-white/5">
            <button
              onClick={() => setOpen(false)}
              className="flex-1 h-12 rounded-xl border border-white/10 text-white/60 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all"
            >
              Terminate
            </button>
            <Button
              onClick={handleConfirm}
              disabled={changeAddressLoading}
              variant="premium"
              className="flex-1 h-12 rounded-xl text-[10px]"
            >
              {changeAddressLoading ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                "CONFIRM LIQUIDATION"
              )}
            </Button>
          </div>
        </div>
      </Popup>
      {/* // Trading Contract Withdraw Popup */}
      <Popup
        isOpen={openTradingWithdraw}
        onClose={() => {
          setOpenTradingWithdraw(false);
          setOtpToken("");
        }}
        title={
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#BAB3E7]/10 flex items-center justify-center text-[#BAB3E7]">
              <ShieldCheck size={18} />
            </div>
            <span className="font-black uppercase tracking-tight">
              Contract Asset Extraction
            </span>
          </div>
        }
      >
        <div className="p-1 space-y-6 relative overflow-hidden">
          {/* 🌌 Ambient Background Glows */}
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-[#BAB3E7]/10 blur-[50px] rounded-full pointer-events-none -z-10" />

          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="token-address"
                className="text-[10px] font-black text-[#555] uppercase tracking-widest pl-1"
              >
                Destination Neural Address
              </label>
              <input
                id="token-address"
                type="text"
                value={addressToken}
                onChange={(e) => {
                  const value = e.target.value;
                  const cleaned = value.replace(/[^a-zA-Z0-9]/g, "");
                  setAddressToken(cleaned);
                }}
                placeholder="0x..."
                className="w-full bg-black/20 border border-white/10 text-white rounded-xl h-12 px-4 focus:border-[#BAB3E7]/50 transition-all font-mono text-xs placeholder:text-white/10"
              />
              {errorsToken.address && (
                <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight pl-1">
                  {errorsToken.address}
                </p>
              )}
            </div>

            {user?.isEmailOtpEnabled && (
              <div className="space-y-2">
                <label
                  htmlFor="token-otp"
                  className="text-[10px] font-black text-[#555] uppercase tracking-widest pl-1"
                >
                  Security Token Validation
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
                    className="flex-1 bg-black/20 border border-white/10 text-white rounded-xl h-12 px-4 focus:border-[#BAB3E7]/50 transition-all font-mono text-center tracking-[1em] placeholder:tracking-normal placeholder:font-sans placeholder:text-xs"
                  />
                  <button
                    onClick={() => withDrawToken()}
                    disabled={loadingOTPToken}
                    className="px-6 h-12 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-30"
                  >
                    {loadingOTPToken ? (
                      <div className="w-4 h-4 border-2 border-[#BAB3E7] border-t-transparent rounded-full animate-spin" />
                    ) : (
                      "Get Code"
                    )}
                  </button>
                </div>
                {errorsToken.otp && (
                  <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight pl-1">
                    {errorsToken.otp}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t border-white/5">
            <button
              onClick={() => setOpenTradingWithdraw(false)}
              className="flex-1 h-12 rounded-xl border border-white/10 text-white/60 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all"
            >
              Terminate
            </button>
            <Button
              onClick={handleConfirmToken}
              disabled={changeAddressLoading}
              variant="premium"
              className="flex-1 h-12 rounded-xl text-[10px]"
            >
              {changeAddressLoading ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                "INITIATE EXTRACTION"
              )}
            </Button>
          </div>
        </div>
      </Popup>
      <Popup
        isOpen={openWithdraw}
        onClose={() => setOpenWithdraw(false)}
        title={
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500">
              <ShieldAlert size={18} />
            </div>
            <span className="font-black uppercase tracking-tight">
              Liquidity Distribution Protocol
            </span>
          </div>
        }
      >
        <div className="p-1 space-y-6 relative overflow-hidden text-center">
          <div className="absolute inset-0 bg-red-500/5 blur-[40px] rounded-full pointer-events-none -z-10" />

          <p className="text-white/60 text-[13px] font-bold leading-relaxed uppercase tracking-tight px-4">
            Initiate automated BNB distribution across target nodes? This action
            is <span className="text-red-400">irreversible</span> once
            synchronized.
          </p>

          <div className="flex gap-3 pt-4 border-t border-white/5">
            <button
              onClick={() => setOpenWithdraw(false)}
              className="flex-1 h-12 rounded-xl border border-white/10 text-white/60 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all"
            >
              Terminate
            </button>
            <Button className="flex-1 h-12 rounded-xl bg-red-500/10 hover:bg-red-500 border border-red-500/20 text-red-400 hover:text-white font-black uppercase tracking-widest text-[10px]">
              CONFIRM PROTOCOL
            </Button>
          </div>
        </div>
      </Popup>

      <Popup
        isOpen={openChangeAddress}
        onClose={() => {
          setOpenChangeAddress(false);
          setOtpToken("");
        }}
        title={
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#BAB3E7]/10 flex items-center justify-center text-[#BAB3E7]">
              <ShieldCheck size={18} />
            </div>
            <span className="font-black uppercase tracking-tight">
              Neural Address Synchronization
            </span>
          </div>
        }
      >
        <div className="p-1 space-y-6 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#BAB3E7]/10 blur-[50px] rounded-full pointer-events-none -z-10" />

          <div className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="token-otp"
                className="text-[10px] font-black text-[#555] uppercase tracking-widest pl-1"
              >
                Security Token Validation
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
                  className="flex-1 bg-black/20 border border-white/10 text-white rounded-xl h-12 px-4 focus:border-[#BAB3E7]/50 transition-all font-mono text-center tracking-[1em] placeholder:tracking-normal placeholder:font-sans placeholder:text-xs"
                />
                <button
                  onClick={() => withDrawToken()}
                  disabled={loadingOTPToken}
                  className="px-6 h-12 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-30"
                >
                  {loadingOTPToken ? (
                    <div className="w-4 h-4 border-2 border-[#BAB3E7] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Get Code"
                  )}
                </button>
              </div>
              {changeAddressErrorsToken.otpToken && (
                <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight pl-1">
                  {changeAddressErrorsToken.otpToken}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-white/5">
            <button
              onClick={() => setOpenChangeAddress(false)}
              className="flex-1 h-12 rounded-xl border border-white/10 text-white/60 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all"
            >
              Terminate
            </button>
            <Button
              onClick={() => handleConfirmChangeAddress(changeTradeAddress)}
              variant="premium"
              className="flex-1 h-12 rounded-xl text-[10px]"
            >
              CONFIRM SYNC
            </Button>
          </div>
        </div>
      </Popup>

      <Popup
        isOpen={openChangeRandomAddress}
        onClose={() => {
          setOpenChangeRandomAddress(false);
          setOtpToken("");
        }}
        title={
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#B2A4FF]/10 flex items-center justify-center text-[#B2A4FF]">
              <Edit size={18} />
            </div>
            <span className="font-black uppercase tracking-tight">
              Stochastic Address Rotation
            </span>
          </div>
        }
      >
        <div className="p-1 space-y-6 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#B2A4FF]/10 blur-[50px] rounded-full pointer-events-none -z-10" />

          <div className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="token-otp"
                className="text-[10px] font-black text-[#555] uppercase tracking-widest pl-1"
              >
                Neural Secret Validation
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
                  onClick={() => withDrawToken()}
                  disabled={loadingOTPToken}
                  className="px-6 h-12 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-white text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-30"
                >
                  {loadingOTPToken ? (
                    <div className="w-4 h-4 border-2 border-[#B2A4FF] border-t-transparent rounded-full animate-spin" />
                  ) : (
                    "Get Code"
                  )}
                </button>
              </div>
              {changeAddressErrorsToken.otpToken && (
                <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight pl-1">
                  {changeAddressErrorsToken.otpToken}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-white/5">
            <button
              onClick={() => setOpenChangeRandomAddress(false)}
              className="flex-1 h-12 rounded-xl border border-white/10 text-white/60 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all"
            >
              Terminate
            </button>
            <Button
              onClick={HandelChangeWalletAddress}
              disabled={changeAddressLoading}
              variant="premium"
              className="flex-1 h-12 rounded-xl text-[10px]"
            >
              {changeAddressLoading ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                "CONFIRM ROTATION"
              )}
            </Button>
          </div>
        </div>
      </Popup>
    </div>
  );
}
export default Dashboard;
