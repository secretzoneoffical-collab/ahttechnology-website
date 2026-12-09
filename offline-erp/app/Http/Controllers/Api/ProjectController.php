<?php
namespace App\\Http\\Controllers\\Api;
use App\\Http\\Controllers\\Controller;
use App\\Models\\Project;
use App\\Services\\DocumentNumberService;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
class ProjectController extends Controller {
 public function index(): JsonResponse {return response()->json(Project::with('customer')->withCount('invoices')->orderByDesc('id')->paginate(25));}
 public function store(Request $request,DocumentNumberService $numbers): JsonResponse {
  $data=$request->validate(['name'=>'required|string|max:255','customer_id'=>'nullable|exists:customers,id','status'=>'nullable|in:draft,active,on_hold,completed,cancelled','start_date'=>'nullable|date','due_date'=>'nullable|date|after_or_equal:start_date','budget'=>'nullable|numeric|min:0','description'=>'nullable|string']);
  $data['code']=$numbers->next('project');
  return response()->json(['data'=>Project::create($data)],201);
 }
 public function show(Project $project): JsonResponse {return response()->json(['data'=>$project->load(['customer','invoices'])]);}
 public function update(Request $request,Project $project): JsonResponse {
  $project->update($request->validate(['name'=>'sometimes|required|string|max:255','customer_id'=>'nullable|exists:customers,id','status'=>'sometimes|required|in:draft,active,on_hold,completed,cancelled','start_date'=>'nullable|date','due_date'=>'nullable|date|after_or_equal:start_date','budget'=>'nullable|numeric|min:0','description'=>'nullable|string']));
  return response()->json(['data'=>$project->refresh()]);
 }
 public function destroy(Project $project): JsonResponse {
  if($project->invoices()->exists()) return response()->json(['message'=>'لا يمكن حذف مشروع مرتبط بفواتير.'],409);
  $project->delete(); return response()->json(['message'=>'تم حذف المشروع.']);
 }
}