"use client";

import { useState } from "react";
import { Calculator, CheckCircle2, IndianRupee, Leaf, Sparkles, TrendingUp } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/utils";

export function SavingsCalculator({
  userSpent = 0,
  userEarned = 0,
}: {
  userSpent?: number;
  userEarned?: number;
}) {
  const [booksCount, setBooksCount] = useState<number>(4);
  const [needDrafter, setNeedDrafter] = useState<boolean>(true);
  const [needCycle, setNeedCycle] = useState<boolean>(false);
  const [needCalc, setNeedCalc] = useState<boolean>(true);

  // New retail benchmark prices vs College Loop campus second-hand prices
  const retailBookPrice = 650;
  const loopBookPrice = 220;

  const retailDrafterPrice = 900;
  const loopDrafterPrice = 300;

  const retailCyclePrice = 4500;
  const loopCyclePrice = 1400;

  const retailCalcPrice = 1100;
  const loopCalcPrice = 400;

  const totalRetail =
    booksCount * retailBookPrice +
    (needDrafter ? retailDrafterPrice : 0) +
    (needCycle ? retailCyclePrice : 0) +
    (needCalc ? retailCalcPrice : 0);

  const totalLoop =
    booksCount * loopBookPrice +
    (needDrafter ? loopDrafterPrice : 0) +
    (needCycle ? loopCyclePrice : 0) +
    (needCalc ? loopCalcPrice : 0);

  const totalSaved = Math.max(0, totalRetail - totalLoop);
  const savedPercent = totalRetail > 0 ? Math.round((totalSaved / totalRetail) * 100) : 0;
  const wasteKgPrevented = ((booksCount * 0.8) + (needDrafter ? 1.2 : 0) + (needCycle ? 14 : 0) + (needCalc ? 0.3 : 0)).toFixed(1);

  return (
    <Card className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-card via-card to-emerald-500/5 shadow-md">
      <CardHeader className="space-y-1.5 pb-4">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <Leaf className="h-3.5 w-3.5" />
            SIT Circular Economy Impact
          </div>
          <span className="text-xs font-bold text-muted-foreground flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" /> IDT Lab Metrics
          </span>
        </div>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <span>Campus Savings &amp; Waste Calculator</span>
        </CardTitle>
        <CardDescription className="text-xs">
          Calculate your semester savings and environmental waste prevented by acquiring gear from SIT seniors.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Interactive Controls */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Books Slider */}
          <div className="space-y-2 rounded-2xl border border-border/70 bg-muted/30 p-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground">Semester VTU Textbooks:</label>
              <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-extrabold text-primary">
                {booksCount} books
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={8}
              value={booksCount}
              onChange={(e) => setBooksCount(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>0 books</span>
              <span>4 books</span>
              <span>8 books</span>
            </div>
          </div>

          {/* Toggle Checklist */}
          <div className="space-y-2 rounded-2xl border border-border/70 bg-muted/30 p-4">
            <label className="text-xs font-bold text-foreground block">Additional Campus Essentials:</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setNeedDrafter(!needDrafter)}
                className={`rounded-xl border p-2 text-center text-xs font-semibold transition ${
                  needDrafter
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                📐 Drafter
              </button>

              <button
                type="button"
                onClick={() => setNeedCalc(!needCalc)}
                className={`rounded-xl border p-2 text-center text-xs font-semibold transition ${
                  needCalc
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                ⚡ Sci-Calc
              </button>

              <button
                type="button"
                onClick={() => setNeedCycle(!needCycle)}
                className={`rounded-xl border p-2 text-center text-xs font-semibold transition ${
                  needCycle
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                🚲 Bicycle
              </button>
            </div>
          </div>
        </div>

        {/* Calculation Result Dashboard */}
        <div className="grid gap-4 sm:grid-cols-3">
          {/* Box 1: Retail vs Loop */}
          <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-1">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
              Market Store Retail
            </span>
            <p className="text-xl font-bold text-muted-foreground line-through">
              {formatINR(totalRetail)}
            </p>
            <p className="text-xs text-muted-foreground">Brand new in town shops</p>
          </div>

          {/* Box 2: Total on College Loop */}
          <div className="rounded-2xl border border-border/70 bg-card p-4 space-y-1">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider block">
              College Loop Price
            </span>
            <p className="text-xl font-bold text-primary">
              {formatINR(totalLoop)}
            </p>
            <p className="text-xs text-muted-foreground">Direct senior UPI payment</p>
          </div>

          {/* Box 3: Total Money Saved */}
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-1">
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider block flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" /> Your Direct Savings
            </span>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {formatINR(totalSaved)}
            </p>
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {savedPercent}% financial relief!
            </p>
          </div>
        </div>

        {/* Green Footprint Banner */}
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-emerald-900 dark:text-emerald-200">
                Prevented ~{wasteKgPrevented} kg of Campus Landfill Waste
              </p>
              <p className="text-emerald-800/80 dark:text-emerald-300/80">
                Reusing paper, electronics &amp; metal within SIT Hostels instead of throwing them away.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 font-bold text-emerald-800 dark:text-emerald-200 shrink-0">
            <CheckCircle2 className="h-3.5 w-3.5" />
            100% Circular Campus
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
