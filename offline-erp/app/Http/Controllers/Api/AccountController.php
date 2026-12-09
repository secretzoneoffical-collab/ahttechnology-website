<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\Account;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
class AccountController extends Controller {
 public function index():JsonResponse{return response()->json(['data'=>Account::with('parent')->orderBy('code')->get()]);}
 public function store(Request $request):JsonResponse {
  $data=$request->validate(['code'=>'required|string|max:30|unique:accounts,code','name'=>'required|string|max:255','account_type'=>'required|in:asset,liability,equity,revenue,expense','parent_id'=>'nullable|exists:accounts,id','is_control'=>'sometimes|boolean','is_active'=>'sometimes|boolean']);
  if(!empty($data['parent_id'])){$parent=Account::findOrFail($data['parent_id']);if(!$parent->is_active)return response()->json(['message'=>'لا يمكن ربط الحساب بحساب رئيسي غير نشط.'],422);}
  return response()->json(['data'=>Account::create($data)],201);
 }
 public function update(Request $request,Account $account):JsonResponse {
  $data=$request->validate(['name'=>'sometimes|required|string|max:255','parent_id'=>'nullable|exists:accounts,id','is_control'=>'sometimes|boolean','is_active'=>'sometimes|boolean']);
  if(($data['parent_id']??null)==$account->id)return response()->json(['message'=>'لا يمكن جعل الحساب تابعاً لنفسه.'],422);
  $account->update($data);return response()->json(['data'=>$account->refresh()]);
 }
 public function destroy(Account $account):JsonResponse {
  if($account->children()->exists()||\\App\\Models\\JournalLine::where('account_id',$account->id)->exists())return response()->json(['message'=>'لا يمكن حذف حساب له حسابات فرعية أو حركات محاسبية.'],409);
  $account->delete();return response()->json(['message'=>'تم حذف الحساب.']);
 }
}