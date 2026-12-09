<?php
namespace App\\Models;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\SoftDeletes;
class Product extends Model {
 use SoftDeletes;
 protected $fillable=['code','name','category_id','barcode','unit','sale_price','purchase_price','tax_rate','is_taxable','track_stock','is_active'];
 protected function casts(): array {return ['sale_price'=>'decimal:4','purchase_price'=>'decimal:4','tax_rate'=>'decimal:4','is_taxable'=>'boolean','track_stock'=>'boolean','is_active'=>'boolean'];}
 public function category(){return $this->belongsTo(ProductCategory::class,'category_id');}
 public function stockMovements(){return $this->hasMany(StockMovement::class);}
}