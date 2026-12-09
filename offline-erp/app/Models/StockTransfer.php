<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class StockTransfer extends Model {
 protected $fillable=['number','from_warehouse_id','to_warehouse_id','transfer_date','status','notes','created_by','posted_at'];
 protected function casts():array{return ['transfer_date'=>'date','posted_at'=>'datetime'];}
 public function fromWarehouse(){return $this->belongsTo(Warehouse::class,'from_warehouse_id');}
 public function toWarehouse(){return $this->belongsTo(Warehouse::class,'to_warehouse_id');}
 public function lines(){return $this->hasMany(StockTransferLine::class);}
}