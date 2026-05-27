/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function calculateMA(data: number[], period: number): (number | null)[] {
  const ma: (number | null)[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      ma.push(null);
      continue;
    }
    const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    ma.push(sum / period);
  }
  return ma;
}

export function calculateRSI(data: number[], period: number): (number | null)[] {
  if (data.length <= period) return new Array(data.length).fill(null);
  
  const rsi: (number | null)[] = [];
  let gains: number[] = [];
  let losses: number[] = [];

  for (let i = 1; i < data.length; i++) {
    const diff = data[i] - data[i - 1];
    gains.push(Math.max(0, diff));
    losses.push(Math.max(0, -diff));
  }

  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  for (let i = 0; i < period; i++) rsi.push(null);
  
  rsi.push(100 - 100 / (1 + avgGain / (avgLoss || 1)));

  for (let i = period + 1; i < data.length; i++) {
    avgGain = (avgGain * (period - 1) + gains[i - 1]) / period;
    avgLoss = (avgLoss * (period - 1) + losses[i - 1]) / period;
    rsi.push(100 - 100 / (1 + avgGain / (avgLoss || 1)));
  }

  return rsi;
}

export function calculateOBV(prices: number[], volumes: number[]): number[] {
  if (prices.length === 0) return [];
  const obv: number[] = [volumes[0] || 0];
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > prices[i - 1]) {
      obv.push(obv[i - 1] + (volumes[i] || 0));
    } else if (prices[i] < prices[i - 1]) {
      obv.push(obv[i - 1] - (volumes[i] || 0));
    } else {
      obv.push(obv[i - 1]);
    }
  }
  return obv;
}
