<?php
namespace App\\Models;
use Illuminate\\Database\\Eloquent\\Model;
class CashReceipt extends Model {
 protected $fillable=['number','customer_id','receipt_date','amount','method','reference','notes','status','created_by','posted_at'];
 protected function casts(): array {return ['receipt_date'=>'date','amount'=>'decimal:2','posted_at'=>'datetime'];}
 public function customer(){return $this->belongsTo(Customer::class);}
}