'use client';

import React from 'react';
import { Star, Bell, Share2, ArrowRight } from 'lucide-react';

export const Header: React.FC = () => {
    return (
        <header className="flex flex-col w-full bg-white border-b border-gray-100 px-4 py-2 z-10">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-4">
                    <button className="p-1 hover:bg-gray-50 rounded-full">
                        <Star size={20} className="text-gray-400" />
                    </button>
                    <button className="p-1 hover:bg-gray-50 rounded-full">
                        <Bell size={20} className="text-gray-400" />
                    </button>
                    <button className="p-1 hover:bg-gray-50 rounded-full">
                        <Share2 size={20} className="text-gray-400" />
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 font-bold text-lg">
                        <span className="text-gray-400">▼</span>
                        <span>ETHUSDT</span>
                    </div>
                    <ArrowRight size={20} className="text-gray-800" />
                </div>
            </div>

            <nav className="flex items-center justify-end gap-6 text-sm font-medium text-gray-500 overflow-x-auto no-scrollbar">
                <button className="hover:text-gray-900 whitespace-nowrap">قواعد التداول</button>
                <button className="hover:text-gray-900 whitespace-nowrap">معلومات</button>
                <button className="flex items-center gap-1 hover:text-gray-900 whitespace-nowrap">
                    <span className="bg-blue-50 text-blue-600 px-1 rounded text-[10px]">AI</span>
                    تحليل AI
                </button>
                <button className="text-blue-600 border-b-2 border-blue-600 pb-1 whitespace-nowrap">الأسواق</button>
            </nav>
        </header>
    );
};
