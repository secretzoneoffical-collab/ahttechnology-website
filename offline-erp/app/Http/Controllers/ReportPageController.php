<?php
namespace App\\Http\\Controllers;
use Illuminate\\View\\View;
class ReportPageController extends Controller {
 public function index():View{return view('reports.index');}
}