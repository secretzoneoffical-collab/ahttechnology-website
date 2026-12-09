@extends('layouts.app')
@section('title',$config['title'])
@section('heading',$config['title'])
@section('content')
<div class="card">
 <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
  <div><h2 style="margin:0">{{$config['title']}}</h2><p style="color:#667085;margin:8px 0 0">إضافة وتعديل وإدارة السجلات.</p></div>
  <button type="button" id="new-record">إضافة سجل جديد</button>
 </div>
 <div id="record-form-wrap" hidden style="margin-top:20px;padding-top:18px;border-top:1px solid #dce3ea">
  <h3 id="form-title">سجل جديد</h3>
  <form id="record-form"><div id="fields-grid" class="form-grid"></div><div id="form-error" class="error" role="alert"></div>
   <div style="display:flex;gap:8px;margin-top:16px"><button type="submit">حفظ</button><button type="button" id="cancel-form" style="background:#667085">إلغاء</button></div>
  </form>
 </div>
 <div id="status" role="status" style="margin:14px 0;color:#667085"></div>
 <div style="overflow:auto;margin-top:18px"><table style="width:100%;border-collapse:collapse;min-width:650px"><thead><tr id="table-head"></tr></thead><tbody id="table-body"></tbody></table></div>
 <div id="pagination" style="display:flex;justify-content:space-between;align-items:center;margin-top:16px"></div>
</div>
<style>
.form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px}
.form-grid label{display:grid;gap:6px;font-size:14px;color:#344054}
.form-grid input,.form-grid select{width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:7px;font:inherit}
.form-grid .check{display:flex;align-items:center;gap:8px;padding-top:24px}.form-grid .check input{width:auto}
#table-head th,#table-body td{padding:11px;border-bottom:1px solid #e4e7ec;text-align:right;white-space:nowrap}
#table-head th{background:#f8fafc;color:#475467;font-weight:700}
.action{padding:6px 10px;margin:0 3px;font-size:13px}.secondary{background:#667085}.delete{background:#a83232}
</style>
<script>
(() => {
 const moduleName=@json($module), config=@json($config), endpoint='/api/'+@json($config['endpoint']);
 const csrf=document.querySelector('meta[name="csrf-token"]').content;
 const wrap=document.getElementById('record-form-wrap'), form=document.getElementById('record-form');
 const grid=document.getElementById('fields-grid'), body=document.getElementById('table-body');
 const status=document.getElementById('status'), error=document.getElementById('form-error');
 let editingId=null, currentPage=1, lastPage=1;
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 async function api(url,options={}) {
  const response=await fetch(url,{credentials:'same-origin',...options,headers:{'Accept':'application/json','Content-Type':'application/json','X-CSRF-TOKEN':csrf,...(options.headers||{})}});
  const data=await response.json().catch(()=>({message:'استجابة غير صالحة من الخادم'}));
  if(!response.ok){const validation=data.errors?Object.values(data.errors).flat().join('، '):data.message;throw new Error(validation||'حدث خطأ أثناء تنفيذ الطلب');}
  return data;
 }
 function renderForm(record={}) {
  grid.innerHTML='';
  config.fields.forEach(field=>{
   const holder=document.createElement('label');
   if(field.type==='checkbox'){
    holder.className='check';const input=document.createElement('input');input.type='checkbox';input.name=field.name;input.checked=record[field.name]??field.default??false;holder.append(input,document.createTextNode(field.label));
   }else{
    holder.append(document.createTextNode(field.label));
    let input;
    if(field.type==='select'){input=document.createElement('select');Object.entries(field.options).forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;input.append(option);});}
    else{input=document.createElement('input');input.type=field.type||'text';if(field.step)input.step=field.step;if(field.min)input.min=field.min;}
    input.name=field.name;input.required=!!field.required;input.value=record[field.name]??field.default??'';holder.append(input);
   }
   grid.append(holder);
  });
 }
 function values(){
  const result={};config.fields.forEach(field=>{const input=form.elements.namedItem(field.name);result[field.name]=field.type==='checkbox'?input.checked:(input.value===''?null:(field.type==='number'?Number(input.value):input.value));});
  return result;
 }
 async function load(page=1){
  currentPage=page;status.textContent='جارٍ تحميل البيانات...';
  try{
   const data=await api(endpoint+'?page='+page);const rows=data.data||[];lastPage=data.last_page||1;
   const headers=Object.entries(config.columns);document.getElementById('table-head').innerHTML=headers.map(([,label])=>'<th>'+esc(label)+'</th>').join('')+'<th>إجراءات</th>';
   body.innerHTML='';
   rows.forEach(record=>{
    const tr=document.createElement('tr');
    headers.forEach(([key])=>{const td=document.createElement('td');td.textContent=typeof record[key]==='boolean'?(record[key]?'نعم':'لا'):(record[key]??'—');tr.append(td);});
    const actions=document.createElement('td');const edit=document.createElement('button');edit.className='action secondary';edit.textContent='تعديل';edit.onclick=()=>openEdit(record);
    const del=document.createElement('button');del.className='action delete';del.textContent='حذف';del.onclick=()=>remove(record.id);
    actions.append(edit,del);tr.append(actions);body.append(tr);
   });
   status.textContent='عدد السجلات في الصفحة: '+rows.length+' — الصفحة '+currentPage+' من '+lastPage;
   document.getElementById('pagination').innerHTML='<button class="secondary" '+(currentPage<=1?'disabled':'')+' id="prev">السابق</button><span>'+currentPage+' / '+lastPage+'</span><button class="secondary" '+(currentPage>=lastPage?'disabled':'')+' id="next">التالي</button>';
   document.getElementById('prev').onclick=()=>load(currentPage-1);document.getElementById('next').onclick=()=>load(currentPage+1);
  }catch(e){status.textContent=e.message;}
 }
 function openEdit(record){editingId=record.id;document.getElementById('form-title').textContent='تعديل السجل '+(record.code||'');renderForm(record);wrap.hidden=false;error.textContent='';}
 document.getElementById('new-record').onclick=()=>{editingId=null;document.getElementById('form-title').textContent='إضافة سجل جديد';form.reset();renderForm();wrap.hidden=false;error.textContent='';};
 document.getElementById('cancel-form').onclick=()=>{wrap.hidden=true;};
 form.onsubmit=async event=>{event.preventDefault();error.textContent='';try{await api(editingId?endpoint+'/'+editingId:endpoint,{method:editingId?'PUT':'POST',body:JSON.stringify(values())});wrap.hidden=true;await load(currentPage);}catch(e){error.textContent=e.message;}};
 async function remove(id){if(!confirm('هل أنت متأكد من حذف هذا السجل؟'))return;try{await api(endpoint+'/'+id,{method:'DELETE'});await load(currentPage);}catch(e){status.textContent=e.message;}}
 renderForm();load();
})();
</script>
@endsection