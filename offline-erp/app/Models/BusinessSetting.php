<?php
namespace App\\Models;
use Illuminate\\Database\\Eloquent\\Model;
class BusinessSetting extends Model {
 protected $fillable=['company_name','legal_name','tax_number','currency_code','currency_symbol','phone','address','logo_path'];
}