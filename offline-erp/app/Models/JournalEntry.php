<?php
namespace App\\Models;
use Illuminate\\Database\\Eloquent\\Model;
class JournalEntry extends Model {
 protected $fillable=['number','entry_date','description','source_type','source_id','status','created_by','posted_by','posted_at'];
 protected function casts(): array {return ['entry_date'=>'date','posted_at'=>'datetime'];}
 public function lines(){return $this->hasMany(JournalLine::class);}
}