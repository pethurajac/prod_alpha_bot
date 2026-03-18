import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

interface TradingViewChartProps {
  symbol?: string;
  title?: string;
  showHeader?: boolean;
  height?: number;
}

export function TradingViewChart({ 
  symbol = "BTCUSDT", 
  title,
  showHeader = true,
  height = 300 
}: TradingViewChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [price, setPrice] = useState<number>(0);
  const [priceChange, setPriceChange] = useState<number>(0);
  const [priceChangePercent, setPriceChangePercent] = useState<number>(0);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Fetch initial price from Binance API
    const fetchInitialPrice = async () => {
      try {
        const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`);
        const data = await response.json();
        setPrice(parseFloat(data.lastPrice));
        setPriceChange(parseFloat(data.priceChange));
        setPriceChangePercent(parseFloat(data.priceChangePercent));
      } catch (error) {
        console.error('Error fetching initial price:', error);
        // Fallback price
        setPrice(43250.00);
      }
    };

    fetchInitialPrice();

    // Connect to Binance WebSocket for real-time price updates
    const connectWebSocket = () => {
      wsRef.current = new WebSocket(`wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@ticker`);
      
      wsRef.current.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setPrice(parseFloat(data.c)); // Current price
        setPriceChange(parseFloat(data.p)); // Price change
        setPriceChangePercent(parseFloat(data.P)); // Price change percent
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      wsRef.current.onclose = () => {
        // Reconnect after 5 seconds if connection closes
        setTimeout(connectWebSocket, 5000);
      };
    };

    connectWebSocket();

    // Load TradingView widget
    if (chartContainerRef.current) {
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/tv.js';
      script.async = true;
      script.onload = () => {
        if (window.TradingView && chartContainerRef.current) {
          new window.TradingView.widget({
            autosize: true,
            symbol: `BINANCE:${symbol}`,
            interval: '15',
            timezone: 'Etc/UTC',
            theme: 'dark',
            style: '1',
            locale: 'en',
            toolbar_bg: '#151B2B',
            enable_publishing: false,
            hide_top_toolbar: false,
            hide_legend: false,
            save_image: false,
            container_id: chartContainerRef.current.id,
            backgroundColor: '#151B2B',
            gridColor: 'rgba(155, 165, 183, 0.1)',
            studies: [
              'MASimple@tv-basicstudies',
            ],
            overrides: {
              'paneProperties.background': '#151B2B',
              'paneProperties.backgroundType': 'solid',
              'paneProperties.vertGridProperties.color': 'rgba(155, 165, 183, 0.1)',
              'paneProperties.horzGridProperties.color': 'rgba(155, 165, 183, 0.1)',
              'mainSeriesProperties.candleStyle.upColor': '#22c55e',
              'mainSeriesProperties.candleStyle.downColor': '#ef4444',
              'mainSeriesProperties.candleStyle.borderUpColor': '#22c55e',
              'mainSeriesProperties.candleStyle.borderDownColor': '#ef4444',
              'mainSeriesProperties.candleStyle.wickUpColor': '#22c55e',
              'mainSeriesProperties.candleStyle.wickDownColor': '#ef4444',
            },
          });
        }
      };
      document.head.appendChild(script);
    }

    // Cleanup
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [symbol]);

  const isPositive = priceChange >= 0;
  const displaySymbol = title || symbol.replace('USDT', '/USDT').replace('BTC', 'BTC');

  const content = (
    <>
      {showHeader && (
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CardTitle>{displaySymbol}</CardTitle>
              <Badge variant="outline" className="text-xs">
                Binance
              </Badge>
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="text-2xl">
                ${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                <span>
                  {isPositive ? '+' : ''}{priceChange.toFixed(2)} ({isPositive ? '+' : ''}{priceChangePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>
        </CardHeader>
      )}
      <CardContent className={showHeader ? "" : "p-0"}>
        <div
          id={`tradingview_chart_${symbol}`}
          ref={chartContainerRef}
          className="w-full"
          style={{ height: `${height}px` }}
        />
      </CardContent>
    </>
  );

  if (!showHeader) {
    return <div className="w-full">{content}</div>;
  }

  return <Card>{content}</Card>;
}

// Extend Window interface for TradingView
declare global {
  interface Window {
    TradingView: any;
  }
}
