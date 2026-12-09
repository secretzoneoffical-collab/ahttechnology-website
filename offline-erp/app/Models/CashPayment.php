<?php
namespace App\\Models;
use Illuminate\\Database\\Eloquent\\Model;
class CashPayment extends Model {
 protected $fillable=['number','supplier_id','payment_date','amount','method','reference','notes','status','created_by','posted_at'];
 protected function casts(): array {return ['payment_date'=>'date','amount'=>'decimal:2','posted_at'=>'datetime'];}
 public function supplier(){return $this->belongsTo(Supplier::class);}
}