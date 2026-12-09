@extends('layouts.app')
@section('title','التقارير')
@section('heading','التقارير المالية والمخزنية')
@section('content')
<div class="card">
 <h2 style="margin-top:0">التقارير</h2>
 <div class="filters"><label>من تاريخ <input type="date" id="from"></label><label>إلى تاريخ <input type="date" id="to"></label><button id="refresh">تحديث التقرير</button></div>
 <div class="tabs" id="tabs"></div><div id="report-status" style="color:#667085;margin:14px 0"></div>
 <div style="overflow:auto"><table style="width:100%;border-collapse:collapse;min-width:650px"><thead id="report-head"></thead><tbody id="report-body"></tbody></table></div>
 <div id="report-total" style="margin-top:16px;font-weight:700"></div>
</div>
<style>
.filters{display:flex;align-items:end;gap:12px;flex-wrap:wrap;margin:18px 0}.filters label{display:grid;gap:6px}.filters input{padding:9px;border:1px solid #cbd5e1;border-radius:7px}.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0}.tabs button{background:#e8eef5;color:#172b4d}.tabs button.active{background:#2878b5;color:white}th,td{padding:11px;border-bottom:1px solid #e4e7ec;text-align:right;white-space:nowrap}th{background:#f8fafc}
</style>
<script>
(()=> {
 const reports=[
  {key:'customers',label:'أرصدة العملاء',url:'/api/reports/customer-balances',cols:[['code','الكود'],['name','العميل'],['balance','الرصيد']]},
  {key:'suppliers',label:'أرصدة الموردين',url:'/api/reports/supplier-balances',cols:[['code','الكود'],['name','المورد'],['balance','الرصيد']]},
  {key:'trial',label:'ميزان المراجعة',url:'/api/reports/trial-balance',cols:[['code','كود الحساب'],['name','الحساب'],['account_type','النوع'],['debit','مدين'],['credit','دائن']]},
  {key:'income',label:'قائمة الدخل',url:'/api/reports/income-statement',cols:[['code','كود الحساب'],['name','الحساب'],['account_type','النوع'],['debit','مدين'],['credit','دائن']]},
  {key:'stock',label:'أرصدة المخزون',url:'/api/reports/stock-balances',cols:[['product_code','كود الصنف'],['product_name','الصنف'],['warehouse_name','المخزن'],['quantity','الرصيد']]},
  {key:'vat',label:'ملخص الضريبة',url:'/api/reports/vat-summary',cols:[['code','كود الحساب'],['name','الحساب'],['debit','مدين'],['credit','دائن']]}
 ];
 const csrf=document.querySelector('meta[name="csrf-token"]').content,tabs=document.getElementById('tabs'),head=document.getElementById('report-head'),body=document.getElementById('report-body'),status=document.getElementById('report-status'),total=document.getElementById('report-total');
 let active=reports[0];
 async function load(){status.textContent='جارٍ تحميل التقرير...';const p=new URLSearchParams();if(document.getElementById('from').value)p.set('from',document.getElementById('from').value);if(document.getElementById('to').value)p.set('to',document.getElementById('to').value);
  try{const r=await fetch(active.url+(p.size?'?'+p.toString():''),{headers:{'Accept':'application/json','X-CSRF-TOKEN':csrf},credentials:'same-origin'});const d=await r.json();if(!r.ok)throw new Error(d.message||'تعذر تحميل التقرير');const rows=d.data||[];head.innerHTML='<tr>'+active.cols.map(c=>'<th>'+c[1]+'</th>').join('')+'</tr>';body.innerHTML='';
   rows.forEach(row=>{const tr=document.createElement('tr');active.cols.forEach(([key])=>{const td=document.createElement('td');const value=row[key];td.textContent=typeof value==='number'?value.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):(value??'—');tr.append(td);});body.append(tr);});
   let summary='عدد السجلات: '+rows.length;if(d.total!==undefined)summary+=' — الإجمالي: '+Number(d.total).toLocaleString('en-US',{minimumFractionDigits:2})+' ج.م';
   if(d.totals)summary+=' — إجمالي المدين: '+Number(d.totals.debit).toLocaleString('en-US',{minimumFractionDigits:2})+' — إجمالي الدائن: '+Number(d.totals.credit).toLocaleString('en-US',{minimumFractionDigits:2});
   if(d.net_profit!==undefined)summary+=' — صافي الربح: '+Number(d.net_profit).toLocaleString('en-US',{minimumFractionDigits:2})+' ج.م';
   total.textContent=summary;status.textContent='تم تحميل التقرير.';
  }catch(e){status.textContent=e.message;head.innerHTML='';body.innerHTML='';total.textContent='';}
 }
 reports.forEach(report=>{const b=document.createElement('button');b.textContent=report.label;b.onclick=()=>{active=report;[...tabs.children].forEach(x=>x.classList.remove('active'));b.classList.add('active');load();};tabs.append(b);if(report===active)b.classList.add('active');});
 document.getElementById('refresh').onclick=load;load();
})();
</script>
@endsection