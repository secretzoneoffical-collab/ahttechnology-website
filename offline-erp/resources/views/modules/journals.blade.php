@extends('layouts.app')
@section('title','قيود اليومية')
@section('heading','قيود اليومية')
@section('content')
<div class="card">
 <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h2 style="margin:0">قيود اليومية اليدوية</h2><p style="color:#667085">كل قيد يجب أن يكون متوازناً قبل الترحيل.</p></div><button id="new-journal">قيد جديد</button></div>
 <div id="journal-form-wrap" hidden style="border-top:1px solid #dce3ea;margin-top:18px;padding-top:18px">
  <form id="journal-form"><div class="form-grid"><label>تاريخ القيد<input type="date" name="entry_date" required></label><label>البيان<input name="description" required maxlength="255"></label></div>
   <div style="display:flex;justify-content:space-between;align-items:center;margin:20px 0 10px"><h3 style="margin:0">سطور القيد</h3><button id="add-journal-line" type="button" class="secondary">إضافة سطر</button></div>
   <div style="overflow:auto"><table style="width:100%;min-width:950px;border-collapse:collapse"><thead><tr><th>الحساب</th><th>العميل (إن وجد)</th><th>المورد (إن وجد)</th><th>البيان</th><th>مدين</th><th>دائن</th><th></th></tr></thead><tbody id="journal-lines"></tbody></table></div>
   <div id="journal-totals" style="margin-top:12px;font-weight:700"></div><div id="journal-error" class="error"></div>
   <div style="display:flex;gap:8px;margin-top:16px"><button type="submit">حفظ القيد كمسودة</button><button id="cancel-journal" type="button" class="secondary">إلغاء</button></div>
  </form>
 </div>
 <div id="journal-status" style="margin:16px 0;color:#667085"></div>
 <div style="overflow:auto"><table style="width:100%;min-width:750px;border-collapse:collapse"><thead><tr><th>رقم القيد</th><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الحالة</th><th>إجراء</th></tr></thead><tbody id="journal-rows"></tbody></table></div>
</div>
<style>.form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}.form-grid label{display:grid;gap:6px}.form-grid input,.line-input{padding:9px;border:1px solid #cbd5e1;border-radius:7px;font:inherit;width:100%;min-width:100px}th,td{padding:10px;border-bottom:1px solid #e4e7ec;text-align:right;white-space:nowrap}.secondary{background:#667085}.danger{background:#a83232}</style>
<script>
(()=> {
 const csrf=document.querySelector('meta[name="csrf-token"]').content,apiRoot='/api/journal-entries',lines=document.getElementById('journal-lines'),rows=document.getElementById('journal-rows'),wrap=document.getElementById('journal-form-wrap'),form=document.getElementById('journal-form'),status=document.getElementById('journal-status'),error=document.getElementById('journal-error'),totals=document.getElementById('journal-totals');
 let accounts=[],customers=[],suppliers=[];
 async function api(url,options={}){const r=await fetch(url,{credentials:'same-origin',...options,headers:{'Accept':'application/json','Content-Type':'application/json','X-CSRF-TOKEN':csrf,...(options.headers||{})}});const d=await r.json().catch(()=>({message:'استجابة غير صالحة'}));if(!r.ok)throw new Error(d.errors?Object.values(d.errors).flat().join('، '):d.message||'حدث خطأ');return d;}
 async function loadLookups(){const [a,c,s]=await Promise.all([api('/api/accounts'),api('/api/customers?per_page=100'),api('/api/suppliers?per_page=100')]);accounts=a.data||[];customers=c.data||[];suppliers=s.data||[];}
 function select(options,placeholder,cls){const el=document.createElement('select');el.className='line-input '+cls;const blank=document.createElement('option');blank.value='';blank.textContent=placeholder;el.append(blank);options.forEach(x=>{const o=document.createElement('option');o.value=x.id;o.textContent=(x.code?x.code+' - ':'')+x.name;el.append(o);});return el;}
 function addLine(){const tr=document.createElement('tr'),account=select(accounts,'اختر الحساب','account'),customer=select(customers,'—','customer'),supplier=select(suppliers,'—','supplier'),desc=document.createElement('input'),debit=document.createElement('input'),credit=document.createElement('input'),remove=document.createElement('button');
  desc.className='line-input description';desc.placeholder='البيان';debit.className='line-input debit';credit.className='line-input credit';[debit,credit].forEach(x=>{x.type='number';x.min='0';x.step='0.01';x.value='0';x.oninput=updateTotals;});
  remove.type='button';remove.className='danger';remove.textContent='×';remove.onclick=()=>{tr.remove();updateTotals();};
  [account,customer,supplier,desc,debit,credit,remove].forEach(x=>{const td=document.createElement('td');td.append(x);tr.append(td);});lines.append(tr);
 }
 function updateTotals(){let d=0,c=0;lines.querySelectorAll('tr').forEach(tr=>{d+=Number(tr.querySelector('.debit').value||0);c+=Number(tr.querySelector('.credit').value||0);});totals.textContent='إجمالي المدين: '+d.toFixed(2)+' ج.م — إجمالي الدائن: '+c.toFixed(2)+' ج.م — الفرق: '+(d-c).toFixed(2);}
 async function openForm(){try{await loadLookups();form.reset();lines.replaceChildren();const dt=new Date();dt.setMinutes(dt.getMinutes()-dt.getTimezoneOffset());form.elements.entry_date.value=dt.toISOString().slice(0,10);addLine();addLine();updateTotals();error.textContent='';wrap.hidden=false;}catch(e){status.textContent=e.message;}}
 async function load(){try{const d=await api(apiRoot);rows.innerHTML='';(d.data||[]).forEach(entry=>{const tr=document.createElement('tr');const debit=entry.lines.reduce((s,l)=>s+Number(l.debit),0),credit=entry.lines.reduce((s,l)=>s+Number(l.credit),0);[entry.number,entry.entry_date,entry.description,debit.toFixed(2),credit.toFixed(2),entry.status==='posted'?'مرحّل':'مسودة'].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.append(td);});const td=document.createElement('td');if(entry.status==='draft'){const post=document.createElement('button');post.textContent='ترحيل';post.onclick=async()=>{if(!confirm('ترحيل القيد؟'))return;try{await api(apiRoot+'/'+entry.id+'/post',{method:'POST',body:'{}'});load();}catch(e){status.textContent=e.message;}};td.append(post);}else td.textContent='مكتمل';tr.append(td);rows.append(tr);});status.textContent='عدد القيود: '+(d.total??(d.data||[]).length);}catch(e){status.textContent=e.message;}}
 document.getElementById('new-journal').onclick=openForm;document.getElementById('add-journal-line').onclick=addLine;document.getElementById('cancel-journal').onclick=()=>wrap.hidden=true;
 form.onsubmit=async e=>{e.preventDefault();error.textContent='';const payload={entry_date:form.elements.entry_date.value,description:form.elements.description.value,lines:[...lines.querySelectorAll('tr')].map(tr=>({account_id:Number(tr.querySelector('.account').value),customer_id:tr.querySelector('.customer').value?Number(tr.querySelector('.customer').value):null,supplier_id:tr.querySelector('.supplier').value?Number(tr.querySelector('.supplier').value):null,description:tr.querySelector('.description').value||null,debit:Number(tr.querySelector('.debit').value||0),credit:Number(tr.querySelector('.credit').value||0)}))};try{await api(apiRoot,{method:'POST',body:JSON.stringify(payload)});wrap.hidden=true;load();}catch(e){error.textContent=e.message;}};
 load();
})();
</script>
@endsection