<!doctype html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>تسجيل الدخول - AHT ERP</title>
    <style>
        *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f6f8;font-family:Tahoma,Arial,sans-serif;color:#172b4d}
        .panel{width:min(420px,calc(100% - 32px));background:#fff;border:1px solid #dce3ea;border-radius:16px;padding:30px;box-shadow:0 12px 40px #172b4d12}
        h1{margin:0 0 8px;font-size:24px}.sub{color:#667085;margin:0 0 24px;font-size:14px}
        label{display:block;margin:16px 0 7px;font-size:14px}input{width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:8px;font:inherit}
        button{width:100%;margin-top:20px;padding:12px;border:0;border-radius:8px;background:#2878b5;color:#fff;font:inherit;cursor:pointer}
        .error{color:#b42318;font-size:13px;margin-top:6px}.remember{display:flex;align-items:center;gap:8px;margin-top:14px;font-size:13px}.remember input{width:auto}
    </style>
</head>
<body>
<main class="panel">
    <h1>AHT Offline ERP</h1><p class="sub">تسجيل الدخول إلى النظام المحلي</p>
    <form method="POST" action="{{ route('login.store') }}">@csrf
        <label for="email">البريد الإلكتروني</label>
        <input id="email" name="email" type="email" value="{{ old('email') }}" required autofocus autocomplete="username">
        @error('email')<div class="error">{{ $message }}</div>@enderror
        <label for="password">كلمة المرور</label>
        <input id="password" name="password" type="password" required autocomplete="current-password">
        @error('password')<div class="error">{{ $message }}</div>@enderror
        <label class="remember"><input type="checkbox" name="remember" value="1"> تذكرني على هذا الجهاز</label>
        <button type="submit">تسجيل الدخول</button>
    </form>
</main>
</body>
</html>