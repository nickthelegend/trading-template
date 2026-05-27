'use client';

import { TradingChartProps, SeriesConfig } from '@/lib/types';
import {
    createChart,
    ColorType,
    ISeriesApi,
    CandlestickSeries,
    AreaSeries,
    HistogramSeries,
    LineSeries,
    IChartApi
} from 'lightweight-charts';
import React, { useEffect, useRef } from 'react';

export const TradingChart: React.FC<TradingChartProps> = ({
    height = 300,
    seriesConfigs,
    onVisibleRangeChange,
    visibleRange,
    title,
    labels,
    isDark = false
}) => {
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesInstancesRef = useRef<{ series: ISeriesApi<any>; type: string }[]>([]);
    const isSyncingRef = useRef(false);

    // Initialize Chart
    useEffect(() => {
        if (!chartContainerRef.current) return;

        const bgColor = isDark ? '#0b0e11' : '#ffffff';
        const textColor = isDark ? '#929292' : '#333';
        const gridColor = isDark ? '#1e222d' : '#f0f3fa';

        const chart = createChart(chartContainerRef.current, {
            layout: {
                background: { type: ColorType.Solid, color: bgColor },
                textColor: textColor,
                fontSize: 10,
            },
            grid: {
                vertLines: { color: gridColor },
                horzLines: { color: gridColor },
            },
            width: chartContainerRef.current.clientWidth || 300,
            height: height,
            timeScale: {
                borderColor: gridColor,
                timeVisible: true,
                secondsVisible: false,
                visible: title === undefined,
            },
            rightPriceScale: {
                borderColor: gridColor,
                scaleMargins: {
                    top: 0.1,
                    bottom: 0.1,
                },
            },
            handleScroll: true,
            handleScale: true,
        });

        chartRef.current = chart;

        const handleResize = () => {
            if (chartContainerRef.current && chartRef.current) {
                chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
            }
        };

        if (onVisibleRangeChange) {
            chart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
                if (isSyncingRef.current) return;
                onVisibleRangeChange(range);
            });
        }

        window.addEventListener('resize', handleResize);

        // Initial Setup
        seriesConfigs.forEach(config => {
            let series: ISeriesApi<any>;
            switch (config.type) {
                case 'candlestick': series = chart.addSeries(CandlestickSeries, config.options); break;
                case 'area': series = chart.addSeries(AreaSeries, config.options); break;
                case 'histogram': series = chart.addSeries(HistogramSeries, config.options); break;
                case 'line': series = chart.addSeries(LineSeries, config.options); break;
                default: return;
            }

            if (config.data && config.data.length > 0) {
                const first = config.data[0];
                const isOHLC = 'open' in first && 'high' in first;
                const isSingleValue = 'value' in first;

                if ((config.type === 'candlestick' && isOHLC) ||
                    (config.type !== 'candlestick' && (isSingleValue || isOHLC)) ||
                    (config.type === 'histogram')) {
                    try {
                        series.setData(config.data);
                    } catch (e) {
                        console.warn(`Initial data set failed for ${config.type}`);
                    }
                }
            }
            seriesInstancesRef.current.push({ series, type: config.type });
        });

        return () => {
            window.removeEventListener('resize', handleResize);
            if (chartRef.current) {
                chartRef.current.remove();
                chartRef.current = null;
            }
            seriesInstancesRef.current = [];
        };
    }, [height, title, isDark]);

    // Update Data and Series
    useEffect(() => {
        const chart = chartRef.current;
        if (!chart) return;

        const configs = seriesConfigs;
        const instances = seriesInstancesRef.current;

        const needsRecreate = configs.length !== instances.length ||
            configs.some((config, i) => config.type !== instances[i].type);

        if (needsRecreate) {
            instances.forEach(item => {
                try { chart.removeSeries(item.series); } catch (e) { }
            });
            seriesInstancesRef.current = [];

            configs.forEach(config => {
                let series: ISeriesApi<any>;
                switch (config.type) {
                    case 'candlestick': series = chart.addSeries(CandlestickSeries, config.options); break;
                    case 'area': series = chart.addSeries(AreaSeries, config.options); break;
                    case 'histogram': series = chart.addSeries(HistogramSeries, config.options); break;
                    case 'line': series = chart.addSeries(LineSeries, config.options); break;
                    default: return;
                }

                if (config.data && config.data.length > 0) {
                    const first = config.data[0];
                    const isOHLC = 'open' in first && 'high' in first;
                    const isSingleValue = 'value' in first;

                    if ((config.type === 'candlestick' && isOHLC) ||
                        (config.type !== 'candlestick' && (isSingleValue || isOHLC)) ||
                        (config.type === 'histogram')) {
                        try {
                            series.setData(config.data);
                        } catch (e) {
                            console.warn(`Series recreation set data failed for ${config.type}`);
                        }
                    }
                }
                seriesInstancesRef.current.push({ series, type: config.type });
            });
        } else {
            configs.forEach((config, i) => {
                const item = instances[i];
                if (item && config.data && config.data.length > 0) {
                    const first = config.data[0];
                    const isOHLC = 'open' in first && 'high' in first;
                    const isSingleValue = 'value' in first;

                    if ((config.type === 'candlestick' && isOHLC) ||
                        (config.type !== 'candlestick' && (isSingleValue || isOHLC)) ||
                        (config.type === 'histogram')) {
                        try {
                            item.series.setData(config.data);
                        } catch (e) {
                            console.warn(`Data update failed for ${config.type}`);
                        }
                    }
                }
            });
        }
    }, [seriesConfigs]);

    // Sync Visible Range
    useEffect(() => {
        if (chartRef.current && visibleRange) {
            const timeScale = chartRef.current.timeScale();
            const currentRange = timeScale.getVisibleLogicalRange();

            if (!currentRange) {
                isSyncingRef.current = true;
                timeScale.setVisibleLogicalRange(visibleRange);
                isSyncingRef.current = false;
                return;
            }

            const isSame = Math.abs(currentRange.from - visibleRange.from) < 0.01 &&
                Math.abs(currentRange.to - visibleRange.to) < 0.01;

            if (!isSame) {
                isSyncingRef.current = true;
                timeScale.setVisibleLogicalRange(visibleRange);
                requestAnimationFrame(() => {
                    isSyncingRef.current = false;
                });
            }
        }
    }, [visibleRange]);

    return (
        <div className={`relative w-full border-b ${isDark ? 'border-gray-800 bg-[#0b0e11]' : 'border-gray-50 bg-white'}`} style={{ height }}>
            <div ref={chartContainerRef} className="w-full h-full" />

            {/* Labels Overlay */}
            <div className={`absolute top-1 left-4 flex flex-wrap gap-2 text-[9px] font-medium pointer-events-none z-20 ${isDark ? 'bg-black/30' : 'bg-white/80'} px-1 rounded`}>
                {title && <span className="text-gray-500 uppercase font-bold">{title}</span>}
                {labels?.map((label, i) => (
                    <span key={i} style={{ color: label.color }}>{label.text}</span>
                ))}
            </div>
        </div>
    );
};
