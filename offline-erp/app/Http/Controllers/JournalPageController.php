<?php
namespace App\\Http\\Controllers;
use Illuminate\\View\\View;
class JournalPageController extends Controller {
 public function index():View{return view('modules.journals');}
}