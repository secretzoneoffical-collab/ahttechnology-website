import Link from "next/link";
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

export default async function SoftwareProjectsPage() {
  const supabase = await createClient();
  const { data: projects } = await supabase.from("software_projects")
    .select("id,name,slug,project_kind,category,summary,status,cover_image_url,tech_stack")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <main>
      <header className="site-header"><div className="container nav">
        <Link className="brand" href="/"><span className="brand-mark">AHT</span><span>ALI HANY TECHNOLOGY</span></Link>
        <nav className="nav-links"><Link href="/services"><span data-locale="en">Services</span><span data-locale="ar">الخدمات</span></Link><Link href="/about"><span data-locale="en">About</span><span data-locale="ar">عن AHT</span></Link><Link href="/contact"><span data-locale="en">Contact</span><span data-locale="ar">تواصل معنا</span></Link></nav>
        <LanguageSwitcher /><Link className="nav-cta" href="/contact">ناقش مشروعك ↗</Link>
      </div></header>
      <section className="hero" data-locale="en"><div className="container"><span className="eyebrow">AHT SOFTWARE PROJECTS</span><h1>Software built to solve <span className="gradient-text">real business needs.</span></h1><p className="hero-copy">Explore AHT products and selected software solutions delivered for businesses.</p></div></section>
      <section className="hero" lang="ar" dir="rtl" data-locale="ar"><div className="container"><span className="eyebrow">المشاريع البرمجية من AHT</span><h1>أنظمة وبرامج بتحل <span className="gradient-text">مشاكل حقيقية في الشغل.</span></h1><p className="hero-copy">اكتشف منتجات AHT وبعض الحلول البرمجية التي تم تطويرها وتنفيذها لاحتياجات الشركات.</p></div></section>
      <section className="section"><div className="container">
        {!projects?.length ? <div className="admin-empty"><strong>قريبًا — مشاريع AHT البرمجية</strong><span>نعمل على تجهيز وعرض المنتجات والحلول البرمجية.</span></div> : <div className="service-grid">
          {projects.map((project) => <article className="service-card" key={project.id}>
            <span className="service-number">{categories[project.category] || project.category} / AHT</span>
            <h2>{project.name}</h2><p>{project.summary}</p>
            <p className="admin-note">{statuses[project.status] || "حل برمجي"} · {project.project_kind === "aht_product" ? "AHT Product" : "Business Solution"}</p>
            <Link className="button-secondary" href={"/software-projects/" + project.slug}>تفاصيل المشروع ↗</Link>
          </article>)}
        </div>}
      </div></section>
      <section className="section"><div className="container"><div className="contact-band"><div><h2>عندك فكرة لنظام أو برنامج؟</h2><p>احكيلنا عن احتياج شغلك ونناقش معاك الحل المناسب.</p></div><Link className="button-primary" href="/contact">اطلب مشروعك ↗</Link></div></div></section>
      <footer className="footer"><div className="container footer-inner"><span>© {new Date().getFullYear()} AHT — Ali Hany Technology</span><span>Software Projects</span></div></footer>
    </main>
  );
}
