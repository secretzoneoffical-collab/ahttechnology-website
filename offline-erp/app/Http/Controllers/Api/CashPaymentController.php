<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\CashPayment;
use App\\Services\\AccountingPostingService;
use App\\Services\\DocumentNumberService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
class CashPaymentController extends Controller {
 public function index():JsonResponse{return response()->json(CashPayment::with('supplier')->latest('payment_date')->paginate(25));}
 public function store(Request $request,DocumentNumberService $numbers):JsonResponse {
  $data=$request->validate(['supplier_id'=>'required|exists:suppliers,id','payment_date'=>'required|date','amount'=>'required|numeric|gt:0','method'=>'required|in:cash,bank','reference'=>'nullable|string|max:100','notes'=>'nullable|string']);
  $data['number']=$numbers->next('payment');$data['status']='draft';$data['created_by']=$request->user()->id;
  return response()->json(['data'=>CashPayment::create($data)],201);
 }
 public function post(CashPayment $cashPayment,AccountingPostingService $posting):JsonResponse {
  $entry=$posting->postPayment($cashPayment,request()->user()->id);
  return response()->json(['message'=>'تم ترحيل سند الصرف والقيد المحاسبي.','journal'=>$entry]);
 }
}