<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class PurchaseBillLine extends Model {
 protected $fillable=['purchase_bill_id','product_id','description','quantity','unit_cost','discount_amount','tax_rate','tax_amount','line_total'];
 protected function casts():array{return ['quantity'=>'decimal:4','unit_cost'=>'decimal:4','discount_amount'=>'decimal:2','tax_rate'=>'decimal:4','tax_amount'=>'decimal:2','line_total'=>'decimal:2'];}
 public function product(){return $this->belongsTo(Product::class);}
}