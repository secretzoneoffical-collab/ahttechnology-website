@extends('layouts.app')
@section('title','لوحة التحكم')
@section('heading','نظرة عامة')
@section('content')
<div class="card" style="margin-bottom:18px"><h2 style="margin-top:0">مرحباً، {{ auth()->user()->name }}</h2><p style="color:#667085;margin-bottom:0">ملخص مباشر للبيانات المرحلة في نظام AHT ERP المحلي.</p></div>
<div class="grid">
 @foreach([['العملاء',$metrics['customers']],['الموردون',$metrics['suppliers']],['المشاريع المفتوحة',$metrics['projects']],['فواتير البيع المرحلة',$metrics['sales']]] as [$label,$value])
 <article class="card"><div style="color:#667085">{{$label}}</div><div class="metric">{{number_format($value)}}</div></article>
 @endforeach
</div>
<div class="grid" style="margin-top:18px">
 <article class="card"><div style="color:#667085">رصيد العملاء المدين</div><div class="metric">{{number_format($metrics['customer_balance'],2)}} ج.م</div></article>
 <article class="card"><div style="color:#667085">رصيد الموردين الدائن</div><div class="metric">{{number_format($metrics['supplier_balance'],2)}} ج.م</div></article>
</div>
<div class="card" style="margin-top:18px"><h3 style="margin-top:0">حالة النظام</h3><p>وضع التشغيل: شبكة محلية (LAN)</p><p>قاعدة البيانات: PostgreSQL</p><p>المنطقة الزمنية: Africa/Cairo</p></div>
@endsection