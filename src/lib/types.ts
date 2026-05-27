import { CandlestickData, LogicalRange, Time } from 'lightweight-charts';

export interface SeriesConfig {
  type: 'candlestick' | 'area' | 'histogram' | 'line';
  data: any[];
  options?: any;
}

export interface TradingChartProps {
  height?: number;
  seriesConfigs: SeriesConfig[];
  onVisibleRangeChange?: (range: LogicalRange | null) => void;
  visibleRange?: LogicalRange | null;
  title?: string;
  labels?: { text: string; color: string }[];
  isDark?: boolean;
}

export interface MarketStatsProps {
  price: number;
  change: number;
  high: number;
  low: number;
  volumeETH: string;
  volumeUSDT: string;
  fairPrice?: number;
}

export interface HeaderProps {}

export interface IndicatorData {
  ma5: (number | null)[];
  ma10: (number | null)[];
  ma30: (number | null)[];
  ma60: (number | null)[];
  volMa5: (number | null)[];
  volMa10: (number | null)[];
  rsi6: (number | null)[];
  rsi12: (number | null)[];
  rsi24: (number | null)[];
  obv: number[];
  maObv: (number | null)[];
}
