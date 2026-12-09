import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import AdminNavigation from "@/components/admin-navigation";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const { profile } = await requireAdmin();

  return (
    <div className="admin-shell admin-shell-pro" dir="rtl">
      <AdminNavigation profileName={profile.full_name || "مدير النظام"} />
      <div className="admin-main admin-main-pro">
        <header className="admin-topbar admin-topbar-pro">
          <div className="admin-topbar-context">
            <span className="admin-topbar-kicker">AHT BUSINESS SUITE</span>
            <strong>نظام إدارة الأعمال</strong>
          </div>
          <div className="admin-topbar-actions">
            <span className="admin-live-indicator"><i /> النظام متصل</span>
            <form action="/auth/signout" method="post">
              <button className="admin-signout" type="submit"><span aria-hidden="true">↪</span> تسجيل الخروج</button>
            </form>
          </div>
        </header>
        {children}
        <footer className="admin-app-footer">
          <span>© AHT — Business Systems &amp; IT Solutions</span>
          <span>بيئة الإدارة الداخلية</span>
        </footer>
      </div>
    </div>
  );
}
