<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class StockAdjustmentLine extends Model {
 protected $fillable=['stock_adjustment_id','product_id','quantity','unit_cost'];
 protected function casts():array{return ['quantity'=>'decimal:4','unit_cost'=>'decimal:4'];}
 public function product(){return $this->belongsTo(Product::class);}
}