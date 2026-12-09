@extends('layouts.app')
@section('title',$config['title'])
@section('heading',$config['title'])
@section('content')
<div class="card">
 <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h2 style="margin:0">{{$config['title']}}</h2><p style="color:#667085">إنشاء مسودة ثم مراجعتها وترحيلها محاسبياً.</p></div><button id="new-doc" type="button">مستند جديد</button></div>
 <div id="doc-form-wrap" hidden style="border-top:1px solid #dce3ea;margin-top:18px;padding-top:18px">
  <form id="doc-form"><div id="doc-fields" class="form-grid"></div>
   @if($config['lines'])
   <div style="display:flex;justify-content:space-between;align-items:center;margin:22px 0 10px"><h3 style="margin:0">بنود المستند</h3><button id="add-line" type="button" class="secondary">إضافة بند</button></div>
   <div style="overflow:auto"><table style="width:100%;min-width:760px;border-collapse:collapse"><thead><tr><th>الصنف (اختياري)</th><th>البيان</th><th>الكمية</th><th>السعر / التكلفة</th><th>الخصم</th><th></th></tr></thead><tbody id="lines-body"></tbody></table></div>
   @endif
   <div id="doc-error" class="error" role="alert"></div><div style="display:flex;gap:8px;margin-top:16px"><button type="submit">حفظ كمسودة</button><button type="button" id="cancel-doc" class="secondary">إلغاء</button></div>
  </form>
 </div>
 <div id="doc-status" style="color:#667085;margin:16px 0"></div>
 <div style="overflow:auto"><table style="width:100%;min-width:700px;border-collapse:collapse"><thead><tr><th>رقم المستند</th><th>{{$config['partnerLabel']}}</th><th>التاريخ</th><th>الإجمالي</th><th>الحالة</th><th>إجراء</th></tr></thead><tbody id="doc-rows"></tbody></table></div>
</div>
<style>
.form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}.form-grid label{display:grid;gap:6px;font-size:14px}.form-grid input,.form-grid select,.line-input{padding:9px;border:1px solid #cbd5e1;border-radius:7px;font:inherit;min-width:100px;width:100%}
th,td{padding:10px;border-bottom:1px solid #e4e7ec;text-align:right;white-space:nowrap}.secondary{background:#667085}.danger{background:#a83232}
</style>
<script>
(()=> {
 const config=@json($config),endpoint='/api/'+@json($config['endpoint']),csrf=document.querySelector('meta[name="csrf-token"]').content;
 const wrap=document.getElementById('doc-form-wrap'),form=document.getElementById('doc-form'),fields=document.getElementById('doc-fields'),rowsBody=document.getElementById('doc-rows'),linesBody=document.getElementById('lines-body'),status=document.getElementById('doc-status'),error=document.getElementById('doc-error');
 const lookups={};
 async function api(url,options={}){const r=await fetch(url,{credentials:'same-origin',...options,headers:{'Accept':'application/json','Content-Type':'application/json','X-CSRF-TOKEN':csrf,...(options.headers||{})}});const d=await r.json().catch(()=>({message:'استجابة غير صالحة'}));if(!r.ok)throw new Error(d.errors?Object.values(d.errors).flat().join('، '):d.message||'حدث خطأ');return d;}
 async function lookup(source){if(!lookups[source]){const d=await api('/api/'+source+'?per_page=100');lookups[source]=d.data||d;}return lookups[source];}
 async function buildFields(){fields.innerHTML='';for(const f of config.fields){const label=document.createElement('label');label.append(document.createTextNode(f.label));let input;
  if(f.type==='lookup'){input=document.createElement('select');const empty=document.createElement('option');empty.value='';empty.textContent='اختر...';input.append(empty);for(const row of await lookup(f.source)){const o=document.createElement('option');o.value=row.id;o.textContent=(row.code?row.code+' - ':'')+row.name;input.append(o);}}
  else if(f.type==='select'){input=document.createElement('select');for(const [v,t] of Object.entries(f.options)){const o=document.createElement('option');o.value=v;o.textContent=t;input.append(o);}}
  else{input=document.createElement('input');input.type=f.type||'text';if(f.min)input.min=f.min;if(f.step)input.step=f.step;}
  input.name=f.name;input.required=!!f.required;if(f.default)input.value=f.default;if(f.type==='date'&&f.required){const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());input.value=d.toISOString().slice(0,10);}label.append(input);fields.append(label);
 }}
 function addLine(){const tr=document.createElement('tr');const product=document.createElement('select');product.className='line-input product-id';const blank=document.createElement('option');blank.value='';blank.textContent='خدمة / بند حر';product.append(blank);(lookups.products||[]).forEach(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=p.code+' - '+p.name;product.append(o);});
  const desc=document.createElement('input');desc.className='line-input description';desc.required=true;desc.placeholder='وصف البند';
  const qty=document.createElement('input');qty.className='line-input quantity';qty.type='number';qty.min='0.0001';qty.step='0.0001';qty.value='1';
  const price=document.createElement('input');price.className='line-input price';price.type='number';price.min='0';price.step='0.0001';price.value='0';
  const discount=document.createElement('input');discount.className='line-input discount';discount.type='number';discount.min='0';discount.step='0.01';discount.value='0';
  product.onchange=()=>{const p=(lookups.products||[]).find(x=>String(x.id)===product.value);if(p){desc.value=p.name;price.value=config.endpoint==='sales-invoices'?p.sale_price:p.purchase_price;}};
  const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.className='danger';remove.onclick=()=>tr.remove();
  [product,desc,qty,price,discount,remove].forEach(el=>{const td=document.createElement('td');td.append(el);tr.append(td);});linesBody.append(tr);
 }
 async function newDocument(){form.reset();fields.innerHTML='';if(linesBody)linesBody.replaceChildren();error.textContent='';await buildFields();if(config.lines){await lookup('products');addLine();}wrap.hidden=false;}
 async function load(){status.textContent='جارٍ تحميل المستندات...';try{const d=await api(endpoint+'?per_page=100');rowsBody.innerHTML='';(d.data||[]).forEach(row=>{const tr=document.createElement('tr');const partner=row.customer?.name||row.supplier?.name||(row.from_warehouse?.name&&row.to_warehouse?.name?row.from_warehouse.name+' ← '+row.to_warehouse.name:(row.warehouse?.name||'—'));const date=row.invoice_date||row.bill_date||row.receipt_date||row.payment_date||row.transfer_date||row.adjustment_date||'—';const total=['stock-transfers','stock-adjustments'].includes(config.endpoint)?(row.lines_count??0)+' بند':(row.grand_total??row.amount??0);[row.number,partner,date,Number(total).toLocaleString('ar-EG',{minimumFractionDigits:2})+' ج.م',row.status==='posted'?'مرحّل':'مسودة'].forEach(v=>{const td=document.createElement('td');td.textContent=v??'—';tr.append(td);});
   const td=document.createElement('td');if(row.status==='draft'){const post=document.createElement('button');post.textContent='ترحيل';post.onclick=async()=>{if(!confirm('ترحيل المستند وإنشاء القيد وحركة المخزون؟'))return;try{await api(endpoint+'/'+row.id+'/post',{method:'POST',body:'{}'});await load();}catch(e){status.textContent=e.message;}};td.append(post);}else{td.textContent='مكتمل';}tr.append(td);rowsBody.append(tr);});status.textContent='عدد المستندات: '+(d.total??(d.data||[]).length);}catch(e){status.textContent=e.message;}}
 document.getElementById('new-doc').onclick=newDocument;document.getElementById('cancel-doc').onclick=()=>wrap.hidden=true;
 @if($config['lines']) document.getElementById('add-line').onclick=addLine; @endif
 form.onsubmit=async e=>{e.preventDefault();error.textContent='';try{const payload={};config.fields.forEach(f=>{const v=form.elements.namedItem(f.name).value;payload[f.name]=v===''?null:(f.type==='lookup'?Number(v):f.type==='number'?Number(v):v);});
  if(config.lines){payload.lines=[...linesBody.querySelectorAll('tr')].map(tr=>({product_id:tr.querySelector('.product-id').value?Number(tr.querySelector('.product-id').value):null,description:tr.querySelector('.description').value,quantity:Number(tr.querySelector('.quantity').value),unit_price:Number(tr.querySelector('.price').value),unit_cost:Number(tr.querySelector('.price').value),discount_amount:Number(tr.querySelector('.discount').value)}));}
  await api(endpoint,{method:'POST',body:JSON.stringify(payload)});wrap.hidden=true;await load();
 }catch(err){error.textContent=err.message;}};
 load();
})();
</script>
@endsection