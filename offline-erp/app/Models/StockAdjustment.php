<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class StockAdjustment extends Model {
 protected $fillable=['number','warehouse_id','adjustment_date','direction','reason','status','notes','created_by','posted_at'];
 protected function casts():array{return ['adjustment_date'=>'date','posted_at'=>'datetime'];}
 public function warehouse(){return $this->belongsTo(Warehouse::class);}
 public function lines(){return $this->hasMany(StockAdjustmentLine::class);}
}