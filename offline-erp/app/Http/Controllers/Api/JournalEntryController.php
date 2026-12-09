<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\Account;
use App\\Models\\JournalEntry;
use App\\Services\\DocumentNumberService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Validation\\ValidationException;
class JournalEntryController extends Controller {
 public function index():JsonResponse{return response()->json(JournalEntry::with('lines.account')->latest('entry_date')->paginate(25));}
 public function store(Request $request,DocumentNumberService $numbers):JsonResponse {
  $data=$request->validate(['entry_date'=>'required|date','description'=>'required|string|max:255','lines'=>'required|array|min:2','lines.*.account_id'=>'required|exists:accounts,id','lines.*.description'=>'nullable|string|max:255','lines.*.customer_id'=>'nullable|exists:customers,id','lines.*.supplier_id'=>'nullable|exists:suppliers,id','lines.*.debit'=>'required|numeric|min:0','lines.*.credit'=>'required|numeric|min:0']);
  $this->assertBalanced($data['lines']);
  $entry=DB::transaction(function()use($data,$numbers,$request){
   $entry=JournalEntry::create(['number'=>$numbers->next('journal'),'entry_date'=>$data['entry_date'],'description'=>$data['description'],'source_type'=>'manual_journal','status'=>'draft','created_by'=>$request->user()->id]);
   foreach($data['lines'] as $line){$account=Account::whereKey($line['account_id'])->where('is_active',true)->firstOrFail();$this->validateControlDimensions($account,$line);$entry->lines()->create($line+['description'=>$line['description']??null]);}
   return $entry->load('lines.account');
  });
  return response()->json(['data'=>$entry],201);
 }
 public function show(JournalEntry $journalEntry):JsonResponse{return response()->json(['data'=>$journalEntry->load('lines.account')]);}
 public function post(JournalEntry $journalEntry):JsonResponse {
  $posted=DB::transaction(function()use($journalEntry){
   $entry=JournalEntry::with('lines.account')->lockForUpdate()->findOrFail($journalEntry->id);
   if($entry->status!=='draft')throw ValidationException::withMessages(['status'=>'لا يمكن ترحيل قيد غير مسودة.']);
   $lines=$entry->lines->map(fn($line)=>['debit'=>(float)$line->debit,'credit'=>(float)$line->credit])->all();$this->assertBalanced($lines);
   if($entry->lines->contains(fn($line)=>!$line->account->is_active))throw ValidationException::withMessages(['lines'=>'يوجد حساب غير نشط في القيد.']);
   $entry->update(['status'=>'posted','source_id'=>$entry->id,'posted_by'=>auth()->id(),'posted_at'=>now()]);
   return $entry->refresh()->load('lines.account');
  },3);
  return response()->json(['message'=>'تم ترحيل القيد.','data'=>$posted]);
 }
 public function destroy(JournalEntry $journalEntry):JsonResponse {
  if($journalEntry->status!=='draft')return response()->json(['message'=>'القيد المرحل لا يُحذف؛ يجب إنشاء قيد عكسي.'],409);
  $journalEntry->delete();return response()->json(['message'=>'تم حذف مسودة القيد.']);
 }
 private function assertBalanced(array $lines):void {
  $debit=0.0;$credit=0.0;
  foreach($lines as $line){$d=(float)$line['debit'];$c=(float)$line['credit'];if(($d>0&&$c>0)||($d<=0&&$c<=0))throw ValidationException::withMessages(['lines'=>'كل سطر يجب أن يحتوي على قيمة مدين أو دائن فقط.']);$debit+=$d;$credit+=$c;}
  if($debit<=0||abs(round($debit,2)-round($credit,2))>0.01)throw ValidationException::withMessages(['lines'=>'القيد غير متوازن. يجب تساوي إجمالي المدين والدائن.']);
 }
 private function validateControlDimensions(Account $account,array $line):void {
  if($account->code==='1300'&&empty($line['customer_id']))throw ValidationException::withMessages(['lines'=>'يجب تحديد العميل عند استخدام حساب العملاء.']);
  if($account->code==='2100'&&empty($line['supplier_id']))throw ValidationException::withMessages(['lines'=>'يجب تحديد المورد عند استخدام حساب الموردين.']);
 }
}