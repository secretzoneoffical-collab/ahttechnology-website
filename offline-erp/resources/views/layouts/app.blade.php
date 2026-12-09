<!doctype html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'لوحة التحكم') - {{ config('app.name') }}</title>
    <style>
        :root{font-family:Tahoma,Arial,sans-serif;color:#172b4d;background:#f4f6f8}
        *{box-sizing:border-box}body{margin:0}.shell{min-height:100vh;display:grid;grid-template-columns:250px 1fr}
        aside{background:#172b4d;color:#fff;padding:24px 16px}.brand{font-size:20px;font-weight:700;margin:0 0 8px}
        .muted{color:#aebdd0;font-size:12px}.nav{display:grid;gap:8px;margin-top:28px}.nav a{color:#e8f0fa;text-decoration:none;padding:11px 12px;border-radius:8px}
        .nav a.active,.nav a:hover{background:#2878b5}.main{min-width:0}.topbar{height:70px;background:#fff;border-bottom:1px solid #dce3ea;display:flex;align-items:center;justify-content:space-between;padding:0 28px}
        .content{padding:28px;max-width:1400px;margin:auto}.card{background:#fff;border:1px solid #dce3ea;border-radius:12px;padding:20px;box-shadow:0 2px 8px #172b4d08}
        .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px}.metric{font-size:28px;font-weight:700;margin-top:10px;color:#2878b5}
        button,.btn{border:0;border-radius:8px;padding:10px 16px;background:#2878b5;color:#fff;cursor:pointer;font:inherit}
        .danger{background:#a83232}.error{color:#a83232;font-size:13px;margin-top:6px}
        @media(max-width:800px){.shell{grid-template-columns:1fr}aside{padding:14px}.nav{grid-template-columns:repeat(2,1fr);margin-top:12px}.content{padding:16px}}
    </style>
</head>
<body>
<div class="shell">
    <aside>
        <p class="brand">AHT ERP</p><div class="muted">Business Systems &amp; IT Solutions</div>
        <nav class="nav">
            <a class="active" href="{{ route('dashboard') }}">لوحة التحكم</a>
            <a href="#" aria-disabled="true">العملاء والموردون — قريباً</a>
            <a href="#" aria-disabled="true">المبيعات والمشتريات — قريباً</a>
            <a href="#" aria-disabled="true">المخزون — قريباً</a>
            <a href="#" aria-disabled="true">الحسابات — قريباً</a>
            <a href="#" aria-disabled="true">المشاريع — قريباً</a>
        </nav>
    </aside>
    <main class="main">
        <header class="topbar">
            <strong>@yield('heading', 'نظام إدارة موارد المؤسسة')</strong>
            <form method="POST" action="{{ route('logout') }}">@csrf<button class="danger" type="submit">تسجيل الخروج</button></form>
        </header>
        <section class="content">@yield('content')</section>
    </main>
</div>
</body>
</html>