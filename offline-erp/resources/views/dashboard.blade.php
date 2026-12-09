@extends('layouts.app')

@section('title', 'لوحة التحكم')
@section('heading', 'نظرة عامة')

@section('content')
    <div class="card" style="margin-bottom:18px">
        <h2 style="margin-top:0">مرحباً، {{ auth()->user()->name }}</h2>
        <p style="color:#667085;margin-bottom:0">دي النسخة المحلية من AHT ERP. سيتم تفعيل المؤشرات بمجرد اكتمال وحدات البيانات.</p>
    </div>
    <div class="grid">
        @foreach (['العملاء','الموردون','المشاريع المفتوحة','فواتير البيع'] as $label)
            <article class="card"><div style="color:#667085">{{ $label }}</div><div class="metric">—</div><small style="color:#98a2b3">سيتم ربط المؤشر بقاعدة البيانات</small></article>
        @endforeach
    </div>
    <div class="card" style="margin-top:18px">
        <h3 style="margin-top:0">حالة النظام</h3>
        <p>وضع التشغيل: شبكة محلية (LAN)</p>
        <p>قاعدة البيانات: PostgreSQL</p>
        <p>المنطقة الزمنية: Africa/Cairo</p>
    </div>
@endsection