"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LanguageSwitcher from "@/components/language-switcher";
import { useSiteLanguage } from "@/components/language-provider";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const { language } = useSiteLanguage();
  const isArabic = language === "ar";
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (phone.trim().length < 7) {
      setError(isArabic ? "أدخل رقم هاتف صحيحًا (7 أرقام على الأقل)." : "Enter a valid phone number (at least 7 characters).");
      return;
    }
    if (password.length < 8) {
      setError(isArabic ? "كلمة المرور لازم تكون 8 أحرف على الأقل." : "Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError(isArabic ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signupError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            account_type: "customer",
            phone: phone.trim()
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`
        }
      });

      if (signupError) {
        setError(isArabic ? "تعذر إنشاء الحساب. راجع البيانات وحاول مرة أخرى." : "Unable to create the account. Check your details and try again.");
        return;
      }

      if (data.session) {
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      setSuccess(isArabic
        ? "تم إنشاء حساب العميل وربطه بملف عميل في AHT. راجع بريدك لتأكيد الحساب إذا طُلب منك ذلك، ثم سجّل الدخول."
        : "Your customer account has been created and linked to an AHT customer record. Check your email to confirm the account if prompted, then sign in.");
    } catch {
      setError(isArabic ? "حدث خطأ غير متوقع أثناء التسجيل. حاول مرة أخرى." : "An unexpected error occurred while signing up. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page" dir={isArabic ? "rtl" : "ltr"}>
      <section className="auth-card">
        <div style={{ display: "flex", justifyContent: "flex-end" }}><LanguageSwitcher /></div>
        <Link className="auth-brand" href="/">AHT <span>ALI HANY TECHNOLOGY</span></Link>
        <span className="eyebrow">{isArabic ? "إنشاء حساب جديد" : "CREATE AN ACCOUNT"}</span>
        <h1>{isArabic ? "انضم إلى AHT" : "Join AHT"}</h1>
        <p className="auth-muted">
          {isArabic ? "أنشئ حساب العميل للوصول إلى خدماتك وطلباتك ومشروعاتك ومتابعتها من مكان واحد." : "Create your customer account to access, submit, and track your AHT services and projects in one place."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="full_name">{isArabic ? "الاسم بالكامل" : "Full name"}</label>
          <input id="full_name" type="text" autoComplete="name" minLength={2} maxLength={160} required value={fullName} onChange={(event) => setFullName(event.target.value)} />

          <label htmlFor="signup_email">{isArabic ? "البريد الإلكتروني" : "Email address"}</label>
          <input id="signup_email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} />

          <label htmlFor="signup_phone">{isArabic ? "رقم الهاتف" : "Phone number"}</label>
          <input id="signup_phone" type="tel" autoComplete="tel" maxLength={30} required value={phone} onChange={(event) => setPhone(event.target.value)} />

          <label htmlFor="signup_password">{isArabic ? "كلمة المرور" : "Password"}</label>
          <input id="signup_password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />

          <label htmlFor="confirm_password">{isArabic ? "تأكيد كلمة المرور" : "Confirm password"}</label>
          <input id="confirm_password" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />

          {error && <p className="auth-error" role="alert">{error}</p>}
          {success && (
            <div className="auth-success" role="status">
              <p>{success}</p>
              <a
                href={`https://mail.google.com/mail/u/0/#inbox`}
                target="_blank"
                rel="noopener noreferrer"
                className="button-primary auth-submit"
                style={{ display: "block", textAlign: "center", textDecoration: "none", marginTop: "14px" }}
              >
                {isArabic ? "افتح Gmail لمراجعة رسالة التأكيد" : "Open Gmail to check your confirmation email"}
              </a>
            </div>
          )}
          <button className="button-primary auth-submit" type="submit" disabled={loading}>
            {loading ? (isArabic ? "جارٍ إنشاء الحساب..." : "Creating account...") : (isArabic ? "إنشاء الحساب" : "Create account")}
          </button>
        </form>

        <p className="auth-muted signup-footnote">
          {isArabic ? "التسجيل متاح للعملاء فقط. حسابات الموظفين ينشئها أو يعتمدها مسؤول AHT." : "Self-registration is for customers only. Staff accounts are created or approved by an AHT administrator."}
        </p>
        <Link className="auth-link" href="/login">{isArabic ? "لديك حساب بالفعل؟ تسجيل الدخول" : "Already have an account? Sign in"}</Link>
        <Link className="auth-back" href="/">{isArabic ? "العودة إلى الموقع الرئيسي" : "Back to website"}</Link>
      </section>
    </main>
  );
}
