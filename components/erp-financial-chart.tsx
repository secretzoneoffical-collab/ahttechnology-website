"use client";

import { useMemo, useState } from "react";

type Point = { month: string; label: string; sales: number; purchases: number; receipts: number; payments: number; otherRevenue: number; otherExpenses: number };
type Props = { data: Point[]; currency?: string };

const series = [
  { key: "sales", label: "المبيعات", color: "#3B82F6" },
  { key: "purchases", label: "المشتريات", color: "#F59E0B" },
  { key: "receipts", label: "سندات القبض", color: "#22C55E" },
  { key: "payments", label: "سندات الصرف", color: "#EF4444" },
  { key: "otherRevenue", label: "الإيرادات الأخرى", color: "#A78BFA" },
  { key: "otherExpenses", label: "المصروفات الأخرى", color: "#EAB308" },
] as const;

const money = (value: number) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 0 }).format(value);
const shortMoney = (value: number) => value >= 1000000 ? (value / 1000000).toFixed(1) + "م" : value >= 1000 ? (value / 1000).toFixed(0) + "ألف" : money(value);

export default function ErpFinancialChart({ data, currency = "EGP" }: Props) {
  const [period, setPeriod] = useState<6 | 12>(12);
  const [active, setActive] = useState<string | null>(null);
  const visible = useMemo(() => data.slice(-period), [data, period]);
  const maxValue = Math.max(1, ...visible.flatMap((point) => series.map((item) => point[item.key])));
  const ceiling = Math.ceil(maxValue / 4 / 1000) * 1000 || 1000;
  const max = ceiling * 4;
  const x = (index: number) => 54 + (visible.length <= 1 ? 0 : index * (690 / (visible.length - 1)));
  const y = (value: number) => 190 - (value / max) * 160;
  const fmt = (v: number) => new Intl.NumberFormat("ar-EG", { style: "currency", currency, maximumFractionDigits: 0 }).format(v);

  return (
    <section className="admin-panel financial-chart-panel" dir="rtl">
      <div className="admin-panel-heading financial-chart-heading">
        <div><h2>الحركة المالية</h2><p>مقارنة جميع أنواع الحركة المالية في رسم بياني واحد.</p></div>
        <div className="financial-chart-period" role="group" aria-label="الفترة الزمنية">
          <button type="button" className={period === 6 ? "selected" : ""} onClick={() => setPeriod(6)}>آخر 6 شهور</button>
          <button type="button" className={period === 12 ? "selected" : ""} onClick={() => setPeriod(12)}>آخر 12 شهر</button>
        </div>
      </div>
      <div className="financial-chart-legend">
        {series.map((item) => <button type="button" key={item.key} className={active === item.key ? "is-active" : ""} onClick={() => setActive(active === item.key ? null : item.key)} aria-pressed={active === item.key}>
          <i style={{ background: item.color }} />{item.label}
        </button>)}
      </div>
      {visible.length ? <div className="financial-chart-scroll">
        <svg className="financial-chart-svg" viewBox="0 0 770 235" role="img" aria-label="رسم خطي يقارن المبيعات والمشتريات والقبض والصرف والإيرادات والمصروفات الأخرى شهريًا">
          {[0,1,2,3,4].map((tick) => {
            const value = max - tick * ceiling;
            const yy = 30 + tick * 40;
            return <g key={tick}><line x1="54" x2="744" y1={yy} y2={yy} stroke="rgba(148,163,184,.13)" strokeDasharray="4 5" /><text x="45" y={yy + 4} textAnchor="end" fill="#8297af" fontSize="10">{shortMoney(value)}</text></g>;
          })}
          {series.map((item) => {
            const points = visible.map((point, index) => `${x(index)},${y(point[item.key])}`).join(" ");
            return <g key={item.key} opacity={active && active !== item.key ? .12 : 1}>
              <polyline points={points} fill="none" stroke={item.color} strokeWidth={active === item.key ? 4 : 2.6} strokeLinecap="round" strokeLinejoin="round" />
              {visible.map((point, index) => <circle key={point.month} cx={x(index)} cy={y(point[item.key])} r={active === item.key ? 4.5 : 3.2} fill={item.color} stroke="#0e1a2b" strokeWidth="1.5"><title>{item.label} — {point.label}: {fmt(point[item.key])}</title></circle>)}
            </g>;
          })}
          {visible.map((point, index) => <text key={point.month} x={x(index)} y="216" textAnchor="middle" fill="#8da2bb" fontSize="10">{point.label}</text>)}
        </svg>
      </div> : <div className="admin-empty"><strong>لا توجد بيانات مالية في الفترة المحددة</strong><span>ستظهر الحركة تلقائيًا بعد ترحيل المستندات والسندات.</span></div>}
      <div className="financial-chart-footnote">القيم بالجنيه المصري · الفواتير والسندات المرحلة فقط · اضغط على اسم القسم لإبرازه أو إخفائه</div>
    </section>
  );
}
