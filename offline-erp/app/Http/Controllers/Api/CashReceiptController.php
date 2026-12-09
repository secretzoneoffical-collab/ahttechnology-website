<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\CashReceipt;
use App\\Services\\AccountingPostingService;
use App\\Services\\DocumentNumberService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
class CashReceiptController extends Controller {
 public function index():JsonResponse{return response()->json(CashReceipt::with('customer')->latest('receipt_date')->paginate(25));}
 public function store(Request $request,DocumentNumberService $numbers):JsonResponse {
  $data=$request->validate(['customer_id'=>'required|exists:customers,id','receipt_date'=>'required|date','amount'=>'required|numeric|gt:0','method'=>'required|in:cash,bank','reference'=>'nullable|string|max:100','notes'=>'nullable|string']);
  $data['number']=$numbers->next('receipt');$data['status']='draft';$data['created_by']=$request->user()->id;
  return response()->json(['data'=>CashReceipt::create($data)],201);
 }
 public function post(CashReceipt $cashReceipt,AccountingPostingService $posting):JsonResponse {
  $entry=$posting->postReceipt($cashReceipt,request()->user()->id);
  return response()->json(['message'=>'تم ترحيل سند القبض والقيد المحاسبي.','journal'=>$entry]);
 }
}