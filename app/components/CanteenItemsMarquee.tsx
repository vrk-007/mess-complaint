"use client";

import React, { useMemo } from "react";
import FoodIcon from "./FoodIcon";

export interface CanteenItemStat {
  item: string;
  avg: number;
  count: number;
}

interface CanteenItemsMarqueeProps {
  items: string[];
  itemStats?: CanteenItemStat[];
  selectedItem?: string;
  onSelectItem?: (item: string) => void;
}

export default function CanteenItemsMarquee({
  items,
  itemStats = [],
  selectedItem,
  onSelectItem,
}: CanteenItemsMarqueeProps) {
  const mergedItems = useMemo(() => {
    const statsByLower = new Map<string, CanteenItemStat>();
    for (const stat of itemStats) {
      if (stat.item && stat.item.trim()) {
        statsByLower.set(stat.item.trim().toLowerCase(), stat);
      }
    }

    const seen = new Set<string>();
    const list: CanteenItemStat[] = [];

    for (const rawItem of items) {
      const name = rawItem.trim();
      const key = name.toLowerCase();
      if (!name || seen.has(key)) continue;
      seen.add(key);
      const existing = statsByLower.get(key);
      list.push({
        item: name,
        avg: existing ? existing.avg : 0,
        count: existing ? existing.count : 0,
      });
    }

    // Include any rated items from DB not in static list
    for (const stat of itemStats) {
      const name = stat.item.trim();
      const key = name.toLowerCase();
      if (!name || seen.has(key)) continue;
      seen.add(key);
      list.push(stat);
    }

    // Sort highest rated first, then by count, then unrated alphabetically
    list.sort((a, b) => {
      if (a.count > 0 && b.count === 0) return -1;
      if (a.count === 0 && b.count > 0) return 1;
      if (b.avg !== a.avg) return b.avg - a.avg;
      if (b.count !== a.count) return b.count - a.count;
      return a.item.localeCompare(b.item);
    });

    return list;
  }, [items, itemStats]);

  if (mergedItems.length === 0) return null;

  // Duplicate list for seamless infinite scroll
  const tickerItems = [...mergedItems, ...mergedItems];
  const durationSec = Math.max(mergedItems.length * 2.6, 24);

  return (
    <div style={{ width: "100%", overflow: "hidden" }}>
      <style>{`
        @keyframes canteen-dishes-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .canteen-dishes-track {
          display: flex;
          gap: 8px;
          width: max-content;
          will-change: transform;
          animation: canteen-dishes-marquee ${durationSec}s linear infinite;
        }
        .canteen-dishes-viewport:hover .canteen-dishes-track,
        .canteen-dishes-viewport:active .canteen-dishes-track {
          animation-play-state: paused;
        }
        .canteen-dish-pill {
          flex-shrink: 0;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 7px 11px;
          border-radius: 12px;
          border: 1.5px solid #fed7aa;
          background: rgba(255, 255, 255, 0.92);
          box-shadow: 0 2px 6px rgba(249, 115, 22, 0.06);
          cursor: pointer;
          transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
          touch-action: manipulation;
          -webkit-tap-highlight-color: transparent;
          text-align: left;
        }
        .canteen-dish-pill:hover {
          border-color: #f97316;
          background: #ffffff;
          box-shadow: 0 3px 10px rgba(249, 115, 22, 0.14);
        }
        .canteen-dish-pill.is-selected {
          border-color: #f97316;
          background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
          box-shadow: 0 2px 8px rgba(249, 115, 22, 0.22);
        }
      `}</style>

      {/* Small Header Strip */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          marginBottom: 7,
          padding: "0 2px",
        }}
      >
        <span
          style={{
            fontSize: "10.5px",
            fontWeight: 800,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "#9a3412",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span>🔥</span> Current Dish Ratings
        </span>
        {onSelectItem && (
          <span
            style={{
              fontSize: "10.5px",
              fontWeight: 600,
              color: "#9a3412",
              opacity: 0.72,
            }}
          >
            Tap a dish to rate
          </span>
        )}
      </div>

      {/* Marquee Viewport with subtle side fades */}
      <div
        className="canteen-dishes-viewport"
        style={{
          overflow: "hidden",
          width: "100%",
          padding: "2px 0 4px",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
        }}
      >
        <div className="canteen-dishes-track">
          {tickerItems.map((dish, idx) => {
            const isSelected =
              Boolean(selectedItem) &&
              selectedItem?.toLowerCase() === dish.item.toLowerCase();
            const hasRatings = dish.count > 0;

            const badgeBg = !hasRatings
              ? "rgba(249, 115, 22, 0.08)"
              : dish.avg >= 4
              ? "rgba(34, 197, 94, 0.13)"
              : dish.avg >= 3
              ? "rgba(245, 158, 11, 0.14)"
              : "rgba(239, 68, 68, 0.12)";

            const badgeColor = !hasRatings
              ? "#9a3412"
              : dish.avg >= 4
              ? "#15803d"
              : dish.avg >= 3
              ? "#b45309"
              : "#b91c1c";

            return (
              <button
                key={`${dish.item}-${idx}`}
                type="button"
                onClick={() => onSelectItem?.(dish.item)}
                className={`canteen-dish-pill${isSelected ? " is-selected" : ""}`}
                title={
                  hasRatings
                    ? `${dish.item} — ⭐ ${dish.avg.toFixed(1)}/5 (${dish.count} rating${dish.count > 1 ? "s" : ""})`
                    : `${dish.item} — No ratings yet`
                }
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    background: "#fff7ed",
                    border: "1px solid #ffedd5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <FoodIcon name={dish.item} size="20px" />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      color: isSelected ? "#c2410c" : "#431407",
                      whiteSpace: "nowrap",
                      lineHeight: 1.2,
                    }}
                  >
                    {dish.item}
                  </span>

                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 3,
                      width: "fit-content",
                      padding: "1px 6px",
                      borderRadius: 6,
                      background: badgeBg,
                      color: badgeColor,
                      fontSize: "10.5px",
                      fontWeight: 800,
                      whiteSpace: "nowrap",
                      lineHeight: 1.3,
                    }}
                  >
                    {hasRatings ? (
                      <>
                        <span>⭐ {dish.avg.toFixed(1)}</span>
                        <span style={{ fontWeight: 600, opacity: 0.78 }}>
                          ({dish.count})
                        </span>
                      </>
                    ) : (
                      <span style={{ fontWeight: 600, opacity: 0.75 }}>
                        No ratings yet
                      </span>
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
