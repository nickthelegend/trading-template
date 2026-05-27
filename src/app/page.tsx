'use client';

import { IndicatorData } from '@/lib/types';
import { Header } from '@/components/Header';
import { MarketStats } from '@/components/MarketStats';
import { TradingChart } from '@/components/TradingChart';
import { calculateMA, calculateRSI, calculateOBV } from '@/lib/indicators';
import { CandlestickData, Time, LogicalRange } from 'lightweight-charts';
import { Maximize2, ChevronLeft, Plus } from 'lucide-react';
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { TradingSkeleton } from '@/components/Skeleton';

const TIMEFRAME_MAP: Record<string, string> = {
  'الخط': '1m',
  '15m': '15m',
  '1h': '1h',
  '4h': '4h',
  '1D': '1d',
  'أسبوع': '1w',
  '5m': '5m',
};

export default function TradingPage() {
  const [price, setPrice] = useState<number | null>(null);
  const [marketStats, setMarketStats] = useState({
    change: 0,
    high: 0,
    low: 0,
    volumeETH: '0',
    volumeUSDT: '0'
  });
  const [chartData, setChartData] = useState<CandlestickData[]>([]);
  const [activeTimeframe, setActiveTimeframe] = useState('5m');
  const [isLineChart, setIsLineChart] = useState(false);
  const [visibleRange, setVisibleRange] = useState<LogicalRange | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);

  const fetchTickerData = useCallback(async () => {
    try {
      const response = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=ETHUSDT');
      const data = await response.json();
      setMarketStats({
        change: parseFloat(data.priceChangePercent),
        high: parseFloat(data.highPrice),
        low: parseFloat(data.lowPrice),
        volumeETH: (parseFloat(data.volume) / 1000).toFixed(3) + 'K',
        volumeUSDT: (parseFloat(data.quoteVolume) / 1000000).toFixed(3) + 'M'
      });
    } catch (error) {
      console.error('Error fetching ticker data:', error);
    }
  }, []);

  const fetchHistoricalData = useCallback(async (timeframe: string) => {
    setIsLoading(true);
    const interval = TIMEFRAME_MAP[timeframe] || '5m';
    try {
      const response = await fetch(
        `https://api.binance.com/api/v3/klines?symbol=ETHUSDT&interval=${interval}&limit=500`
      );
      const data = await response.json();
      if (!Array.isArray(data)) {
        setIsLoading(false);
        return;
      }

      const formattedData: CandlestickData[] = data.map((d: any) => ({
        time: (d[0] / 1000) as Time,
        open: parseFloat(d[1]),
        high: parseFloat(d[2]),
        low: parseFloat(d[3]),
        close: parseFloat(d[4]),
        volume: parseFloat(d[5]),
      }));
      setChartData(formattedData);
      if (formattedData.length > 0) {
        setPrice(formattedData[formattedData.length - 1].close);
      }
    } catch (error) {
      console.error('Error fetching historical data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistoricalData(activeTimeframe);
    fetchTickerData();
    setIsLineChart(activeTimeframe === 'الخط');

    let isMounted = true;
    const interval = TIMEFRAME_MAP[activeTimeframe] || '5m';
    const ws = new WebSocket(`wss://stream.binance.com:9443/ws/ethusdt@kline_${interval}`);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      if (!isMounted) return;
      const message = JSON.parse(event.data);
      const kline = message.k;
      const newPrice = parseFloat(kline.c);
      setPrice(newPrice);

      setChartData((prevData) => {
        if (prevData.length === 0) return prevData;
        const lastBar = prevData[prevData.length - 1];
        const klineTime = (kline.t / 1000) as Time;

        if (klineTime === lastBar.time) {
          const updatedData = [...prevData];
          updatedData[updatedData.length - 1] = {
            ...lastBar,
            high: Math.max(lastBar.high, newPrice),
            low: Math.min(lastBar.low, newPrice),
            close: newPrice,
            volume: parseFloat(kline.v),
          } as any;
          return updatedData;
        } else if (klineTime > lastBar.time) {
          return [
            ...prevData,
            {
              time: klineTime,
              open: parseFloat(kline.o),
              high: parseFloat(kline.h),
              low: parseFloat(kline.l),
              close: newPrice,
              volume: parseFloat(kline.v),
            } as any,
          ];
        }
        return prevData;
      });
    };

    return () => {
      isMounted = false;
      ws.close();
      wsRef.current = null;
    };
  }, [activeTimeframe, fetchHistoricalData, fetchTickerData]);

  // Periodic ticker update for 24h stats
  useEffect(() => {
    const tickerInterval = setInterval(fetchTickerData, 10000);
    return () => clearInterval(tickerInterval);
  }, [fetchTickerData]);

  const indicators = useMemo<IndicatorData | null>(() => {
    if (chartData.length === 0) return null;
    const closes = chartData.map(d => d.close);
    const volumes = chartData.map(d => (d as any).volume || 0);
    const obv = calculateOBV(closes, volumes);

    return {
      ma5: calculateMA(closes, 5),
      ma10: calculateMA(closes, 10),
      ma30: calculateMA(closes, 30),
      ma60: calculateMA(closes, 60),
      volMa5: calculateMA(volumes, 5),
      volMa10: calculateMA(volumes, 10),
      rsi6: calculateRSI(closes, 6),
      rsi12: calculateRSI(closes, 12),
      rsi24: calculateRSI(closes, 24),
      obv: obv,
      maObv: calculateMA(obv, 30),
    };
  }, [chartData]);

  const handleVisibleRangeChange = useCallback((range: LogicalRange | null) => {
    setVisibleRange(range);
  }, []);

  const timeframes = ['الخط', '15m', '1h', '4h', '1D', 'أسبوع', '5m'];

  if (isLoading && chartData.length === 0) {
    return <TradingSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900 overflow-x-hidden">
      <Header />

      <main className="flex-1 flex flex-col bg-white">
        <MarketStats
          price={price || 0}
          change={marketStats.change}
          high={marketStats.high}
          low={marketStats.low}
          volumeETH={marketStats.volumeETH}
          volumeUSDT={marketStats.volumeUSDT}
        />

        <div className="flex items-center justify-between px-4 py-2 border-t border-b border-gray-50 text-xs font-medium text-gray-500">
          <div className="flex items-center gap-2">
            <ChevronLeft size={16} />
            <span className="text-gray-800">لماذا يرتفع سعر ETH؟</span>
            <span className="bg-blue-50 text-blue-600 px-1 rounded text-[10px]">AI</span>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-50 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-4">
            <button className="p-1 hover:bg-gray-50 rounded">
              <Maximize2 size={16} className="text-gray-400" />
            </button>
            <div className="flex items-center gap-3 text-gray-400">
              <div className="flex flex-col gap-[2px]">
                <div className="w-3 h-[2px] bg-gray-300" />
                <div className="w-3 h-[2px] bg-gray-300" />
                <div className="w-3 h-[2px] bg-gray-300" />
              </div>
              <div className="flex flex-col gap-[2px] rotate-90">
                <div className="w-3 h-[2px] bg-gray-300" />
                <div className="w-3 h-[2px] bg-gray-300" />
                <div className="w-3 h-[2px] bg-gray-300" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
            {timeframes.map((tf) => (
              <button
                key={tf}
                onClick={() => setActiveTimeframe(tf)}
                className={`whitespace-nowrap pb-1 transition-all relative ${activeTimeframe === tf ? 'text-blue-600' : 'hover:text-gray-800'
                  }`}
              >
                {tf}
                {activeTimeframe === tf && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-600 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-1 border-b border-gray-50 text-[10px] text-gray-400">
          <span>Data Points: {chartData.length}</span>
          <span>Status: {chartData.length > 0 ? 'Connected' : 'Connecting...'}</span>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar pb-24 bg-white">
          <TradingChart
            height={320}
            visibleRange={visibleRange}
            onVisibleRangeChange={handleVisibleRangeChange}
            isDark={false}
            seriesConfigs={[
              {
                type: isLineChart ? 'area' : 'candlestick',
                data: isLineChart ? chartData.map(d => ({ time: d.time, value: d.close })) : chartData,
                options: isLineChart ? {
                  lineColor: '#2962FF',
                  topColor: 'rgba(41, 98, 255, 0.28)',
                  bottomColor: 'rgba(41, 98, 255, 0.05)',
                  lineWidth: 2,
                } : {
                  upColor: '#26a69a',
                  downColor: '#ef5350',
                  borderVisible: false,
                  wickUpColor: '#26a69a',
                  wickDownColor: '#ef5350',
                }
              },
              { type: 'line', data: chartData.map((d, i) => ({ time: d.time, value: indicators?.ma5?.[i] })).filter(v => v.value != null), options: { color: '#FF9800', lineWidth: 1 } },
              { type: 'line', data: chartData.map((d, i) => ({ time: d.time, value: indicators?.ma10?.[i] })).filter(v => v.value != null), options: { color: '#2196F3', lineWidth: 1 } },
              { type: 'line', data: chartData.map((d, i) => ({ time: d.time, value: indicators?.ma30?.[i] })).filter(v => v.value != null), options: { color: '#9C27B0', lineWidth: 1 } },
              { type: 'line', data: chartData.map((d, i) => ({ time: d.time, value: indicators?.ma60?.[i] })).filter(v => v.value != null), options: { color: '#E91E63', lineWidth: 1 } },
            ]}
            labels={[
              { text: `MA5:${indicators?.ma5?.[(indicators?.ma5?.length || 0) - 1]?.toFixed(2) || '0.00'}`, color: '#FF9800' },
              { text: `MA10:${indicators?.ma10?.[(indicators?.ma10?.length || 0) - 1]?.toFixed(2) || '0.00'}`, color: '#2196F3' },
              { text: `MA30:${indicators?.ma30?.[(indicators?.ma30?.length || 0) - 1]?.toFixed(2) || '0.00'}`, color: '#9C27B0' },
              { text: `MA60:${indicators?.ma60?.[(indicators?.ma60?.length || 0) - 1]?.toFixed(2) || '0.00'}`, color: '#E91E63' },
            ]}
          />

          <TradingChart
            height={120}
            title="VOL"
            isDark={false}
            visibleRange={visibleRange}
            onVisibleRangeChange={handleVisibleRangeChange}
            seriesConfigs={[
              {
                type: 'histogram',
                data: chartData.map(d => ({
                  time: d.time,
                  value: (d as any).volume || 0,
                  color: d.close >= d.open ? 'rgba(38, 166, 154, 0.5)' : 'rgba(239, 83, 80, 0.5)'
                })),
                options: { priceFormat: { type: 'volume' } }
              },
              { type: 'line', data: chartData.map((d, i) => ({ time: d.time, value: indicators?.volMa5?.[i] })).filter(v => v.value != null), options: { color: '#FF9800', lineWidth: 1 } },
              { type: 'line', data: chartData.map((d, i) => ({ time: d.time, value: indicators?.volMa10?.[i] })).filter(v => v.value != null), options: { color: '#2196F3', lineWidth: 1 } },
            ]}
            labels={[
              { text: `VOL:${(chartData[chartData.length - 1] as any)?.volume?.toFixed(2) || '0.00'}K`, color: '#333' },
              { text: `MA5:${indicators?.volMa5?.[(indicators?.volMa5?.length || 0) - 1]?.toFixed(2) || '0.00'}M`, color: '#FF9800' },
              { text: `MA10:${indicators?.volMa10?.[(indicators?.volMa10?.length || 0) - 1]?.toFixed(2) || '0.00'}M`, color: '#2196F3' },
            ]}
          />

          <TradingChart
            height={100}
            title="RSI"
            isDark={false}
            visibleRange={visibleRange}
            onVisibleRangeChange={handleVisibleRangeChange}
            seriesConfigs={[
              { type: 'line', data: chartData.map((d, i) => ({ time: d.time, value: indicators?.rsi6?.[i] })).filter(v => v.value != null), options: { color: '#9C27B0', lineWidth: 1 } },
              { type: 'line', data: chartData.map((d, i) => ({ time: d.time, value: indicators?.rsi12?.[i] })).filter(v => v.value != null), options: { color: '#FF9800', lineWidth: 1 } },
              { type: 'line', data: chartData.map((d, i) => ({ time: d.time, value: indicators?.rsi24?.[i] })).filter(v => v.value != null), options: { color: '#E91E63', lineWidth: 1 } },
            ]}
            labels={[
              { text: `RSI6:${indicators?.rsi6?.[(indicators?.rsi6?.length || 0) - 1]?.toFixed(2) || '0.00'}`, color: '#9C27B0' },
              { text: `RSI12:${indicators?.rsi12?.[(indicators?.rsi12?.length || 0) - 1]?.toFixed(2) || '0.00'}`, color: '#FF9800' },
              { text: `RSI24:${indicators?.rsi24?.[(indicators?.rsi24?.length || 0) - 1]?.toFixed(2) || '0.00'}`, color: '#E91E63' },
            ]}
          />
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-4 flex items-center gap-4 z-50">
        <button className="flex-1 bg-[#ef5350] hover:bg-red-600 text-white font-bold py-3 rounded-lg transition-colors text-lg">
          إغلاق
        </button>
        <button className="flex-1 bg-[#26a69a] hover:bg-emerald-600 text-white font-bold py-3 rounded-lg transition-colors text-lg">
          فتح
        </button>
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-400">
            <Plus size={24} />
          </div>
          <span className="text-[10px] text-gray-400">سريع</span>
        </div>
      </div>
    </div>
  );
}
