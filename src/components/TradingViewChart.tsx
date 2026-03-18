import { useEffect, useRef, useState } from "react";
import { ExchangeName } from "../utils/pairFormatter";
import { resolveTradingViewSymbol } from "../utils/resolveTradingViewSymbol";

interface TradingViewChartProps {
  symbol?: string; // User pair format like "BTC/USDT"
  exchange?: ExchangeName;
  title?: string;
  showHeader?: boolean;
  height?: number;
  className?: string;
}

export function TradingViewChart({
  symbol,
  exchange,
  title,
  showHeader = false,
  height = 500,
  className,
}: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const containerIdRef = useRef(
    `tv_chart_${Math.random().toString(36).slice(2)}`,
  );
  const [actualExchange, setActualExchange] = useState<string | null>(null);

  useEffect(() => {
    if (!symbol || !exchange || !containerRef.current) return;

    let isMounted = true;

    containerRef.current.id = containerIdRef.current;

    const resolved = resolveTradingViewSymbol(exchange, symbol);
    const tvSymbol = resolved.symbol;
    const displayEx = resolved.exchange;

    const createWidget = () => {
      if (!isMounted) return;

      // Clean up any existing widget before creating a new one
      if (widgetRef.current) {
        try {
          widgetRef.current.remove();
        } catch {
          // ignore cleanup issues
        }
        widgetRef.current = null;
      }

      const widget = new window.TradingView.widget({
        symbol: tvSymbol,
        container_id: containerIdRef.current,
        autosize: true,
        interval: "15",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        allow_symbol_change: false,
      });

      widgetRef.current = widget;
      setActualExchange(displayEx);
    };

    if (!window.TradingView) {
      const script = document.createElement("script");
      script.src = "https://s3.tradingview.com/tv.js";
      script.async = true;
      script.onload = createWidget;
      document.body.appendChild(script);
    } else {
      createWidget();
    }

    return () => {
      isMounted = false;
      if (widgetRef.current) {
        try {
          widgetRef.current.remove();
        } catch (e) {
          console.warn("TradingView cleanup skipped", e);
        }
        widgetRef.current = null;
      }
    };
  }, [symbol, exchange]);

  if (!symbol || !exchange) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-900/50 rounded-xl ${className}`}
        style={{ height }}
      >
        <p className="text-gray-400">Loading chart...</p>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {showHeader && (
        <div className="px-4 py-2 border-b border-white/5">
          <h3 className="text-white font-bold">{title ?? symbol}</h3>
        </div>
      )}
      <div className="relative">
        {actualExchange &&
          actualExchange !== (exchange as string).toUpperCase() && (
            <div className="absolute top-2 right-2 z-10 bg-black/60 backdrop-blur-md border border-gray-700 px-2 py-1 rounded text-[10px] text-gray-300 font-bold uppercase pointer-events-none">
              Chart Source: {actualExchange}
            </div>
          )}
        <div
          ref={containerRef}
          id={containerIdRef.current}
          style={{ height }}
          className="w-full bg-gray-900 rounded-b-xl"
        />
      </div>
    </div>
  );
}

declare global {
  interface Window {
    TradingView: any;
  }
}
