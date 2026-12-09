<?php
namespace App\\Models;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\SoftDeletes;
class Supplier extends Model {
 use SoftDeletes;
 protected $fillable=['code','name','phone','email','tax_number','address','credit_limit','is_active','notes'];
 protected function casts(): array { return ['credit_limit'=>'decimal:2','is_active'=>'boolean']; }
 public function bills(){return $this->hasMany(PurchaseBill::class);}
}