<?php
namespace App\\Models;
use Illuminate\\Database\\Eloquent\\Model;
class StockMovement extends Model {
 protected $fillable=['product_id','warehouse_id','movement_at','movement_type','quantity_in','quantity_out','unit_cost','source_type','source_id','created_by'];
 protected function casts(): array {return ['movement_at'=>'datetime','quantity_in'=>'decimal:4','quantity_out'=>'decimal:4','unit_cost'=>'decimal:4'];}
}