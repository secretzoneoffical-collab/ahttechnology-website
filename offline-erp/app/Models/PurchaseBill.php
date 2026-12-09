<?php
namespace App\\Models;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\SoftDeletes;
class PurchaseBill extends Model {
 use SoftDeletes;
 protected $fillable=['number','supplier_id','warehouse_id','bill_date','due_date','supplier_reference','status','subtotal','discount_total','tax_total','grand_total','notes','created_by','posted_at'];
 protected function casts():array{return ['bill_date'=>'date','due_date'=>'date','subtotal'=>'decimal:2','discount_total'=>'decimal:2','tax_total'=>'decimal:2','grand_total'=>'decimal:2','posted_at'=>'datetime'];}
 public function supplier(){return $this->belongsTo(Supplier::class);}
 public function warehouse(){return $this->belongsTo(Warehouse::class);}
 public function lines(){return $this->hasMany(PurchaseBillLine::class);}
}