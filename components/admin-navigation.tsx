"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const groups = [
  {
    label: "مساحة العمل",
    items: [
      { href: "/admin", label: "لوحة التحكم", icon: "⌂", exact: true },
      { href: "/admin/requests", label: "طلبات الخدمات", icon: "▤" },
      { href: "/admin/projects", label: "مشاريع العملاء", icon: "◫" },
      { href: "/admin/software-projects", label: "المشاريع البرمجية", icon: "⌘" },
      { href: "/admin/customers", label: "العملاء", icon: "♙" },
    ],
  },
  {
    label: "العمليات",
    items: [
      { href: "/admin/sales", label: "المبيعات", icon: "↗" },
      { href: "/admin/purchases", label: "المشتريات", icon: "↙" },
      { href: "/admin/inventory", label: "المخزون والمخازن", icon: "▦" },
      { href: "/admin/accounting", label: "الحسابات والمالية", icon: "ج" },
    ],
  },
  {
    label: "إدارة المؤسسة",
    items: [
      { href: "/admin/team", label: "فريق العمل", icon: "♧" },
      { href: "/admin/users", label: "المستخدمون", icon: "◎" },
    ],
  },
];

export default function AdminNavigation({ profileName }: { profileName: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <button
        className="admin-mobile-trigger"
        type="button"
        aria-label={mobileOpen ? "إغلاق القائمة" : "فتح القائمة"}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((open) => !open)}
      >
        <span>{mobileOpen ? "×" : "☰"}</span>
        <strong>AHT ERP</strong>
        <small>القائمة</small>
      </button>
      {mobileOpen ? <button className="admin-mobile-backdrop" aria-label="إغلاق القائمة" onClick={() => setMobileOpen(false)} /> : null}
      <aside className={`admin-sidebar admin-sidebar-pro${mobileOpen ? " is-open" : ""}`}>
        <Link className="admin-brand" href="/admin" onClick={() => setMobileOpen(false)}>
          <span className="admin-brand-mark">A</span>
          <span><strong>AHT</strong><small>BUSINESS SUITE</small></span>
        </Link>

        <div className="admin-workspace">
          <span className="admin-workspace-mark">●</span>
          <span><strong>مساحة الإدارة</strong><small>النظام الرئيسي</small></span>
          <span className="admin-workspace-chevron">⌄</span>
        </div>

        <nav className="admin-nav admin-nav-pro" aria-label="القائمة الرئيسية">
          {groups.map((group) => (
            <div className="admin-nav-group" key={group.label}>
              <p>{group.label}</p>
              {group.items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={active ? "is-active" : ""}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span className="admin-nav-icon" aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                    {active ? <i aria-hidden="true" /> : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <Link href="/dashboard" onClick={() => setMobileOpen(false)}><span className="admin-nav-icon">↗</span> بوابة الحساب</Link>
          <Link href="/" onClick={() => setMobileOpen(false)}><span className="admin-nav-icon">⌕</span> عرض الموقع</Link>
          <div className="admin-user-card">
            <span className="admin-user-avatar">{profileName.trim().charAt(0) || "A"}</span>
            <span><strong>{profileName || "مدير النظام"}</strong><small>مدير النظام</small></span>
            <span className="admin-user-presence" title="متصل" />
          </div>
        </div>
      </aside>
    </>
  );
}
