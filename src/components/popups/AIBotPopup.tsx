import { Input } from "../ui/input";
import Popup from "../ui/Popup";
import { Button } from "../ui/button";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  formData: any;
  setFormData: (value: any) => void;
  errors: Record<string, string>;
  onSubmit: (e: React.FormEvent) => void;
  selectedBot: any;
}

export default function AIBotPopup({
  isOpen,
  onClose,
  formData,
  setFormData,
  errors,
  onSubmit,
  selectedBot,
}: Props) {
  return (
    <Popup
      isOpen={isOpen}
      onClose={onClose}
      title={`Edit - ${selectedBot?.strategy ?? "Bot"}`}
    >
      <form
        onSubmit={onSubmit}
        className="space-y-5 mt-4 h-[430px] overflow-auto pr-1 text-gray-200"
      >
        {/* Exchange */}
        <div>
          <p className="mb-2 text-[18px]">Exchange</p>
          <select
            value={formData.exchange}
            onChange={(e) =>
              setFormData({ ...formData, exchange: e.target.value })
            }
            className="bg-[#2B3139] px-3 py-2 rounded h-[48px] w-full"
          >
            <option value="binance">Binance</option>
          </select>
        </div>

        {/* Pair */}
        <div>
          <p className="mb-2 text-[18px]">Pair</p>
          <Input
            type="text"
            value={formData.pair}
            onChange={(e) => setFormData({ ...formData, pair: e.target.value })}
          />
          {errors.pair && <p className="text-red-400 text-xs">{errors.pair}</p>}
        </div>

        {/* Strategy */}
        <div>
          <p className="mb-2 text-[18px]">Strategy</p>
          <Input
            type="text"
            value={formData.strategy}
            onChange={(e) =>
              setFormData({ ...formData, strategy: e.target.value })
            }
          />
          {errors.strategy && (
            <p className="text-red-400 text-xs">{errors.strategy}</p>
          )}
        </div>

        {/* Invest Funds */}
        <div>
          <p className="mb-2 text-[18px]">Invest Funds</p>
          <Input
            type="number"
            value={formData.config.investFunds}
            onChange={(e) =>
              setFormData({
                ...formData,
                config: { ...formData.config, investFunds: e.target.value },
              })
            }
          />
          {errors.investFunds && (
            <p className="text-red-400 text-xs">{errors.investFunds}</p>
          )}
        </div>
        <div>
          <p className="mb-2 text-[18px]">Interval (sec)</p>
          <Input
            type="number"
            value={formData.config.intervalSec}
            onChange={(e) =>
              setFormData({
                ...formData,
                config: { ...formData.config, intervalSec: e.target.value },
              })
            }
          />
          {errors.investFunds && (
            <p className="text-red-400 text-xs">{errors.investFunds}</p>
          )}
        </div>

        {/* Launch Mode */}
        <div>
          <p className="mb-2 text-[18px]">Launch Mode</p>
          <select
            value={formData.config.launchMode}
            onChange={(e) =>
              setFormData({
                ...formData,
                config: { ...formData.config, launchMode: e.target.value },
              })
            }
            className="bg-[#2B3139] px-3 py-2 rounded h-[48px] w-full"
          >
            <option value="">Select Mode</option>
            <option value="Immediate">Immediate</option>
            <option value="Scheduled">Scheduled</option>
          </select>
          {errors.launchMode && (
            <p className="text-red-400 text-xs">{errors.launchMode}</p>
          )}
        </div>

        {/* Invest Token */}
        <div>
          <p className="mb-2 text-[18px]">Invest Token</p>
          <Input
            type="text"
            value={formData.config.investToken}
            onChange={(e) =>
              setFormData({
                ...formData,
                config: { ...formData.config, investToken: e.target.value },
              })
            }
          />
        </div>

        {/* Price Range */}
        <div>
          <p className="mb-2 text-[18px]">Price Range</p>
          <div className="flex gap-4">
            <Input
              type="number"
              placeholder="Min"
              value={formData.config.minPrice}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  config: { ...formData.config, minPrice: e.target.value },
                })
              }
            />
            <Input
              type="number"
              placeholder="Max"
              value={formData.config.maxPrice}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  config: { ...formData.config, maxPrice: e.target.value },
                })
              }
            />
          </div>
          {errors.priceRange && (
            <p className="text-red-400 text-xs">{errors.priceRange}</p>
          )}
        </div>

        {/* Sheet Number */}
        <div>
          <p className="mb-2 text-[18px]">Sheet Number</p>
          <Input
            type="text"
            value={formData.config.sheetNumber}
            onChange={(e) =>
              setFormData({
                ...formData,
                config: { ...formData.config, sheetNumber: e.target.value },
              })
            }
          />
        </div>

        {/* Note */}
        <div>
          <p className="mb-2 text-[18px] capitalize">Note</p>
          <textarea
            value={formData.config.note}
            onChange={(e) =>
              setFormData({
                ...formData,
                config: { ...formData.config, note: e.target.value },
              })
            }
            className="bg-[#2B3139] p-2 rounded w-full h-[70px]"
          />
        </div>

        {/* Submit */}
        <div className="flex justify-center pt-2">
          <Button type="submit" className="px-8 bg-indigo-600 hover:bg-indigo-700">
            SAVE
          </Button>
        </div>
      </form>
    </Popup>
  );
}
