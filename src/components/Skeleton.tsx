'use client';

import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => {
    return (
        <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
    );
};

export const TradingSkeleton: React.FC = () => {
    return (
        <div className="flex flex-col w-full h-full bg-white p-4 space-y-4">
            {/* Header Skeleton */}
            <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                </div>
                <div className="flex items-center space-x-2">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-6 w-6" />
                </div>
            </div>

            {/* Stats Skeleton */}
            <div className="flex justify-between items-start pt-4">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-12 w-48" />
                    <Skeleton className="h-4 w-32" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1"><Skeleton className="h-3 w-12" /><Skeleton className="h-4 w-16" /></div>
                    <div className="space-y-1"><Skeleton className="h-3 w-12" /><Skeleton className="h-4 w-16" /></div>
                    <div className="space-y-1"><Skeleton className="h-3 w-12" /><Skeleton className="h-4 w-16" /></div>
                    <div className="space-y-1"><Skeleton className="h-3 w-12" /><Skeleton className="h-4 w-16" /></div>
                </div>
            </div>

            {/* Chart Skeletons */}
            <div className="flex-1 space-y-4">
                <Skeleton className="h-[320px] w-full" />
                <Skeleton className="h-[120px] w-full" />
                <Skeleton className="h-[100px] w-full" />
            </div>

            {/* Bottom Bar Skeleton */}
            <div className="flex space-x-4 pt-4">
                <Skeleton className="h-14 flex-1 rounded-lg" />
                <Skeleton className="h-14 flex-1 rounded-lg" />
                <div className="flex flex-col items-center space-y-1">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <Skeleton className="h-2 w-8" />
                </div>
            </div>
        </div>
    );
};
