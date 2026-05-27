import { MarketStatsProps } from '@/lib/types';
import React from 'react';

export const MarketStats: React.FC<MarketStatsProps> = ({
    price,
    change,
    high,
    low,
    volumeETH,
    volumeUSDT,
    fairPrice
}) => {
    const isPositive = change >= 0;
    const displayFairPrice = fairPrice || price;

    return (
        <div className="p-4 bg-white flex justify-between items-start border-b border-gray-50">
            <div className="flex flex-col items-start">
                <div className="flex flex-col items-end">
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 self-end mb-1">
                        <span>آخر سعر</span>
                        <span className="text-[8px]">▼</span>
                    </div>
                    <div className="text-[32px] font-bold text-gray-800 tracking-tighter leading-none">
                        {price > 0 ? price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '---'}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-medium mt-1 self-end">
                        <span className={isPositive ? 'text-green-500' : 'text-red-500'}>
                            {isPositive ? '+' : ''}{change.toFixed(2)}%
                        </span>
                        <span className="text-gray-400">≈ {price.toLocaleString()} USD</span>
                    </div>
                    <div className="text-[10px] text-gray-400 mt-1 flex gap-1 self-end">
                        <span className="text-gray-800 font-medium">
                            {displayFairPrice > 0 ? displayFairPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '---'}
                        </span>
                        <span>السعر العادل</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[10px] font-bold text-right py-1">
                <div className="flex flex-col">
                    <span className="text-gray-400 uppercase tracking-tighter">24h(ETH) حجم</span>
                    <span className="text-gray-800">{volumeETH}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-gray-400 uppercase tracking-tighter">24 ساعة صعود</span>
                    <span className="text-gray-800 font-bold">{high > 0 ? high.toLocaleString() : '---'}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-gray-400 uppercase tracking-tighter">حجم 24 ساعة (USDT)</span>
                    <span className="text-gray-800">{volumeUSDT}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-gray-400 uppercase tracking-tighter">24 ساعة هبوط</span>
                    <span className="text-gray-800 font-bold">{low > 0 ? low.toLocaleString() : '---'}</span>
                </div>
            </div>
        </div>
    );
};
