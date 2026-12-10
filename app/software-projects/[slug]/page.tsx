import Link from "next/link";
import { notFound } from "next/navigation";
import LanguageSwitcher from "@/components/language-switcher";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const categories: Record<string,string> = {
  erp:"ERP", pos:"POS", crm:"CRM", inventory:"إدارة المخزون",
  automation:"Automation", custom_software:"Custom Software", other:"Software"
};
const statuses: Record<string,string> = {
  in_progress:"قيد التطوير", testing:"اختبار", ready:"جاهز", delivered:"تم التسليم"
};

export default async function SoftwareProjectPublicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: project } = await supabase.from("software_projects")
    .select("name,slug,category,summary,description,status,tech_stack,cover_image_url")
    .eq("slug", slug).eq("is_published", true).maybeSingle();
  if (!project) notFound();

  return (
    <main>
      <header className="site-header"><div className="container nav">
        <Link className="brand" href="/"><span className="brand-mark">AHT</span><span>ALI HANY TECHNOLOGY</span></Link>
        <nav className="nav-links"><Link href="/software-projects">كل المشاريع</Link><Link href="/services">الخدمات</Link><Link href="/contact">تواصل معنا</Link></nav>
        <LanguageSwitcher /><Link className="nav-cta" href="/contact">ناقش مشروعك ↗</Link>
      </div></header>
      <section className="hero" lang="ar" dir="rtl"><div className="container">
        <span className="eyebrow">{categories[project.category] || project.category} / AHT SOFTWARE</span>
        <h1>{project.name}</h1><p className="hero-copy">{project.summary}</p>
        <div className="hero-actions"><Link className="button-primary" href="/contact">اطلب نظام مشابه ↗</Link><Link className="button-secondary" href="/software-projects">كل المشاريع</Link></div>
      </div></section>
      <section className="section" lang="ar" dir="rtl"><div className="container split">
        <div className="split-copy"><span className="eyebrow">عن المشروع</span><h2>حل برمجي مصمم لاحتياج عملي.</h2><p>{project.description || project.summary}</p></div>
        <div className="principles"><div className="principle"><strong>حالة المشروع</strong><span>{statuses[project.status] || "حل برمجي"}</span></div><div className="principle"><strong>التقنيات</strong><span>{project.tech_stack?.length ? project.tech_stack.join(" · ") : "حسب متطلبات المشروع"}</span></div><div className="principle"><strong>تطوير من AHT</strong><span>حلول عملية قابلة للتوسع والصيانة.</span></div></div>
      </div></section>
      <section className="section"><div className="container"><div className="contact-band"><div><h2>محتاج نظام مشابه؟</h2><p>تواصل مع AHT لمناقشة متطلبات مشروعك.</p></div><Link className="button-primary" href="/contact">تواصل معنا ↗</Link></div></div></section>
      <footer className="footer"><div className="container footer-inner"><span>© {new Date().getFullYear()} AHT — Ali Hany Technology</span><Link href="/software-projects">العودة للمشاريع</Link></div></footer>
    </main>
  );
}
