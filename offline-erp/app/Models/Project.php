<?php
namespace App\\Models;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\SoftDeletes;
class Project extends Model {
 use SoftDeletes;
 protected $fillable=['code','name','customer_id','status','start_date','due_date','budget','description'];
 protected function casts(): array {return ['start_date'=>'date','due_date'=>'date','budget'=>'decimal:2'];}
 public function customer(){return $this->belongsTo(Customer::class);}
 public function invoices(){return $this->hasMany(SalesInvoice::class);}
}