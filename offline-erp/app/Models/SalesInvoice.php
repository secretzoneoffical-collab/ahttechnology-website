<?php
namespace App\\Models;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\SoftDeletes;
class SalesInvoice extends Model {
 use SoftDeletes;
 protected $fillable=['number','customer_id','project_id','warehouse_id','invoice_date','due_date','status','subtotal','discount_total','tax_total','grand_total','notes','created_by','posted_at'];
 protected function casts():array{return ['invoice_date'=>'date','due_date'=>'date','subtotal'=>'decimal:2','discount_total'=>'decimal:2','tax_total'=>'decimal:2','grand_total'=>'decimal:2','posted_at'=>'datetime'];}
 public function customer(){return $this->belongsTo(Customer::class);}
 public function project(){return $this->belongsTo(Project::class);}
 public function warehouse(){return $this->belongsTo(Warehouse::class);}
 public function lines(){return $this->hasMany(SalesInvoiceLine::class);}
}