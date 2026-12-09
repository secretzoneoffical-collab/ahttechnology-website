<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class StockTransferLine extends Model {
 protected $fillable=['stock_transfer_id','product_id','quantity'];
 protected function casts():array{return ['quantity'=>'decimal:4'];}
 public function product(){return $this->belongsTo(Product::class);}
}