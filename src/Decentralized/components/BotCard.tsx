"use client";
import { SlidersHorizontal } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import {
  setActiveCommonBot,
  clearActiveCommonBot,
  setActiveStrategyBot,
  clearActiveStrategyBot,
} from "../../store/slices/botSlice";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Switch } from "../../components/ui/switch";
import { useAppDispatch } from "../../store/hooks";
import {
  createRobotApi,
  getRobot,
  updateStatusAPI,
} from "../../store/slices/createRobotSlice";
import { firstCapital } from "../../utils/firstCapital";

export interface BotCardProps {
  _id: string;
  title: string;
  strategy: string; // Category: "Common Robots"
  strategyKey: string; // Unique name key: "naturalBrush"
  fields: Record<string, any>;
  supportedExchanges: string[];
  activeBotId: string | null;
  categoryType: "COMMON" | "STRATEGY";
}

const BotCard: React.FC<BotCardProps> = ({
  title,
  strategy,
  strategyKey,
  fields,
  activeBotId,
  categoryType,
  // supportedExchanges,
}) => {
  const dispatch = useAppDispatch();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [existingRobot, setExistingRobot] = useState<any>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [formData, setFormData] = useState({
    category: strategy,
    pair: "",
    strategy: strategyKey,
    config: {} as Record<string, any>,
  });

  const updateField = useCallback(
    (key: string, rawValue: any, type?: string) => {
      // const value =
      //   rawValue === "" ? "" : type === "number" ? Number(rawValue) : rawValue;
      let value = rawValue;
      const intOnlyFields = [
        "timeIntervalMin",
        "timeIntervalMax",
        "totalPullUpTime",
      ];
      if (intOnlyFields.includes(key)) {
        value = rawValue.replace(/\..*/, ""); // force integer typing only
      }
      setFormData((prev) => {
        const newConfig = { ...prev.config, [key]: value };
        const newErrors: Record<string, string> = { ...errors };

        // Identify whether this config has a Min–Max pairing
        const base = key.replace(/Min|Max$/, "");
        const minKey = base + "Min";
        const maxKey = base + "Max";

        const hasGroup = fields[minKey] && fields[maxKey];
        const minVal =
          newConfig[minKey] === "" ? null : parseFloat(newConfig[minKey]);
        const maxVal =
          newConfig[maxKey] === "" ? null : parseFloat(newConfig[maxKey]);

        // Just update when there's no pairing
        if (!hasGroup) {
          delete newErrors[key];
          setErrors(newErrors);
          return { ...prev, config: newConfig };
        }

        // Reset error initially
        delete newErrors[minKey];
        delete newErrors[maxKey];

        // Validation rules --------------
        if (minVal !== null && maxVal !== null) {
          if (minVal >= maxVal) {
            if (key === minKey) {
              newErrors[minKey] =
                `Min value cannot be greater than Max (${maxVal})`;
            } else {
              newErrors[maxKey] =
                `Max value cannot be less than Min (${minVal})`;
            }
          }
        }

        setErrors(newErrors);
        return { ...prev, config: newConfig };
      });
    },
    [errors, fields],
  );
  const hiddenFields = useMemo(
    () => ["gasPrice", "gasLimit", "slippage", "Consolidated_Balance"],
    [],
  );
  // Auto-group Min-Max fields
  const grouped = useMemo(() => {
    const g: Record<string, { min?: string; max?: string }> = {};
    Object.keys(fields ?? {}).forEach((key) => {
      if (key.endsWith("Min") || key.endsWith("Max")) {
        const base = key.replace(/Min|Max$/, "");
        if (!g[base]) g[base] = {};
        if (key.endsWith("Min")) g[base].min = key;
        if (key.endsWith("Max")) g[base].max = key;
      }
    });
    return g;
  }, [fields]);
  const getRequiredErrors = () => {
    const newErr: Record<string, string> = {};

    Object.entries(fields).forEach(([key, meta]) => {
      // Skip hidden fields
      if (hiddenFields.includes(key)) return;

      // Skip grouped fields - those are already validated separately
      if (grouped[key.replace(/Min|Max$/, "")]) return;

      const val = formData.config[key];

      if (
        meta.required === true && // only required when explicitly set
        (val === undefined || val === null || val === "")
      ) {
        newErr[key] = `${meta.label || firstCapital(key)} is required`;
      }
    });

    return newErr;
  };

  // Fetch user-created bot for this strategy
  const fetchExisting = async () => {
    try {
      const res: any = await dispatch(
        getRobot({
          category: strategy, // "Common Robots"
          type: "decentralized",
        }),
      ).unwrap();

      // Find matching bot by name == strategyKey
      const match = res?.result?.find(
        (bot: any) => bot.name.toLowerCase() === strategyKey.toLowerCase(),
      );
      if (match) {
        setExistingRobot(match);
        setEnabled(match.status === true);
        setFormData({
          category: match.category,
          pair: match.pair || "",
          strategy: strategyKey,
          config: match.parameters || {},
        });
      } else {
        setExistingRobot(null);
        setEnabled(false);
        setFormData({
          category: match.category,
          pair: "",
          strategy: strategyKey,
          config: {},
        });
      }
    } catch {}
  };
  const isAnotherBotActive =
    activeBotId && existingRobot?._id !== activeBotId && enabled === false;

  const handleStatusChange = async (newStatus: boolean) => {
    if (
      newStatus === true &&
      activeBotId &&
      activeBotId !== existingRobot?._id
    ) {
      toast.error("Another bot is already running in this category", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      return;
    }

    if (!existingRobot?._id) return;

    setStatusLoading(true);

    try {
      const payload = {
        id: existingRobot._id,
        status: newStatus,
      };

      await dispatch(updateStatusAPI(payload)).unwrap();

      setEnabled(newStatus);
      setExistingRobot({ ...existingRobot, status: newStatus });

      if (categoryType === "COMMON") {
        dispatch(
          newStatus
            ? setActiveCommonBot(existingRobot._id)
            : clearActiveCommonBot(),
        );
      } else {
        dispatch(
          newStatus
            ? setActiveStrategyBot(existingRobot._id)
            : clearActiveStrategyBot(),
        );
      }

      toast.success(`Robot ${newStatus ? "enabled" : "disabled"} successfully`);
    } catch {
      toast.error("Failed to update robot status", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
      setEnabled(!newStatus);
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    fetchExisting();
  }, []);

  const saveBot = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      category: strategy,
      type: "decentralized",
      name: strategyKey,
      parameters: Object.fromEntries(
        Object.entries(formData.config).map(([k, v]) => {
          if (k === "description" || fields[k]?.type === "text") {
            return [k, v === "" ? "" : v];
          }
          return [k, v === "" ? 0 : Number(v)];
        }),
      ),
      status: enabled,
      pair: formData?.pair,
      description: title,
    };

    if (existingRobot?._id) {
      payload._id = existingRobot._id;
    }

    try {
      await dispatch(createRobotApi(payload)).unwrap();
      toast.success(existingRobot ? "Robot updated!" : "Robot created!", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });
      setOpen(false);
      fetchExisting();
    } catch {
      toast.error("Failed to save robot", {
        style: { backgroundColor: "#dc2626", color: "white" },
      });
    }
  };
  return (
    <>
      {/* CARD */}
      <Card
        className={`group relative overflow-hidden backdrop-blur-xl rounded-[20px] border border-white/5 p-5 flex flex-col justify-between min-h-[160px] transition-all duration-300 hover:border-[#B2A4FF]/30 hover:shadow-[0_0_30px_rgba(178,164,255,0.1)] ${
          enabled
            ? "bg-[#B2A4FF]/10 text-white"
            : "bg-white/[0.02] text-white/70"
        }`}
      >
        {/* Decorative Glow */}
        <div
          className={`absolute -top-12 -right-12 w-24 h-24 blur-[40px] rounded-full transition-all duration-500 ${enabled ? "bg-[#B2A4FF]/30" : "bg-transparent group-hover:bg-[#B2A4FF]/10"}`}
        />

        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-[#555] uppercase tracking-widest block">
              {strategy}
            </span>
            <h3 className="text-lg font-black text-white tracking-tight uppercase leading-tight">
              {title}
            </h3>
          </div>
          <button
            onClick={() => setOpen(true)}
            disabled={enabled}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30"
          >
            <SlidersHorizontal size={16} />
          </button>
        </div>

        <div className="relative z-10 flex justify-between items-end mt-6">
          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-black text-[#555] uppercase tracking-widest">
              Process State
            </span>
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${enabled ? "bg-green-500 shadow-[0_0_8px_#22c55e]" : "bg-red-500 shadow-[0_0_8px_#ef4444]"}`}
              />
              <span
                className={`text-[11px] font-black uppercase ${enabled ? "text-green-500" : "text-[#555]"}`}
              >
                {enabled ? "Running" : "Inactive"}
              </span>
            </div>
          </div>

          {statusLoading ? (
            <div className="flex items-center p-2">
              <div className="w-5 h-5 border-2 border-[#B2A4FF] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="scale-110">
              <Switch
                checked={enabled}
                onCheckedChange={(status: boolean) =>
                  handleStatusChange(status)
                }
                disabled={!existingRobot || statusLoading || isAnotherBotActive}
                className="data-[state=checked]:bg-[#B2A4FF]"
              />
            </div>
          )}
        </div>
      </Card>

      {/* MODAL */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="text-white bg-[#1f2128] border border-gray-700 max-w-[650px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>

          <form className="space-y-5 mt-4" onSubmit={saveBot}>
            {/* Exchange */}
            {/* Trading Pair */}
            <div>
              <p className="text-sm mb-1">Category</p>
              <Input
                placeholder="Category Name"
                className="bg-[#2B3139]"
                value={firstCapital(formData.category)}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
              />
            </div>

            {/* Strategy – read only */}
            <div>
              <p className="text-sm mb-1">Name</p>
              <Input
                disabled
                value={firstCapital(strategyKey)}
                className="bg-[#2B3139]/50 text-[13px] placeholder:text-[13px] h-[40px]"
              />
            </div>

            {/* Grouped Min/Max Inputs */}
            {Object.entries(grouped).map(([base, pair]) => (
              <div key={base}>
                <p className="text-sm mb-1">{firstCapital(base)}</p>

                <div className="flex gap-2">
                  {/* MIN INPUT */}
                  {pair.min && (
                    <div className="flex-1">
                      <Input
                        type="number"
                        onWheel={(e) => e.currentTarget.blur()} // ⛔ block scroll change
                        className={`bg-[#2B3139] text-[13px] h-[40px] ${
                          errors[pair.min] ? "border border-red-500" : ""
                        }`}
                        placeholder="Min"
                        value={formData?.config[pair.min] ?? ""}
                        onChange={(e) => updateField(pair.min!, e.target.value)}
                      />
                      {errors[pair.min] && (
                        <p className="text-red-500 text-[11px] mt-1">
                          {errors[pair.min]}
                        </p>
                      )}
                    </div>
                  )}

                  {/* MAX INPUT */}
                  {pair.max && (
                    <div className="flex-1">
                      <Input
                        type="number"
                        onWheel={(e) => e.currentTarget.blur()} // ⛔ block scroll change
                        className={`bg-[#2B3139] text-[13px] h-[40px] ${
                          errors[pair.max] ? "border border-red-500" : ""
                        }`}
                        placeholder="Max"
                        value={formData?.config[pair.max] ?? ""}
                        onChange={(e) => updateField(pair.max!, e.target.value)}
                      />
                      {errors[pair.max] && (
                        <p className="text-red-500 text-[11px] mt-1">
                          {errors[pair.max]}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {/* Other Single Fields */}
            {Object.entries(fields ?? {})
              .filter(
                ([key]) =>
                  !grouped[key.replace(/Min|Max$/, "")] &&
                  !hiddenFields.includes(key),
              )
              .map(([key, meta]) => {
                const label =
                  key === "maxconsumption"
                    ? `${firstCapital(key)} Token`
                    : firstCapital(key);

                return (
                  <div key={key}>
                    <p className="text-sm mb-1">
                      {meta.label || label}
                      {meta.required !== false && (
                        <span className="text-red-500 ml-1">*</span>
                      )}
                    </p>

                    {key === "description" ? (
                      <textarea
                        value={formData.config[key] || ""}
                        onChange={(e) => {
                          let value = e.target.value;

                          value = value.replace(/[^a-zA-Z0-9\s.,]/g, "");

                          value = value.replace(/\s+/g, " ");

                          value = value.replace(/^\s+/, "");

                          updateField(key, value, "text");
                        }}
                        className="bg-[#2B3139] w-full rounded h-[85px] p-2 text-[13px] text-white border border-gray-600 focus:border-indigo-500 focus:outline-none"
                        placeholder={meta.label || firstCapital(key)}
                      />
                    ) : (
                      <Input
                        type={meta?.type || "text"}
                        onWheel={(e) => e.currentTarget.blur()}
                        value={formData?.config[key] ?? ""}
                        onChange={(e) => updateField(key, e.target.value)}
                        className="bg-[#2B3139] text-[13px] h-[40px]"
                      />
                    )}
                  </div>
                );
              })}

            <Button
              type="submit"
              disabled={
                Object.keys(errors).length > 0 || // min/max errors
                Object.keys(getRequiredErrors()).length > 0 // empty required fields
              }
              className="bg-indigo-600 w-full py-2 rounded disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {existingRobot ? "UPDATE" : "CREATE"}
            </Button>
            {/* Submit Button */}
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default BotCard;
