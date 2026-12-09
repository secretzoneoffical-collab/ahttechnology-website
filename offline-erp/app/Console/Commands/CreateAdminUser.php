<?php
namespace App\\Console\\Commands;
use App\\Models\\User;
use Illuminate\\Console\\Command;
use Illuminate\\Support\\Facades\\Validator;
class CreateAdminUser extends Command {
 protected $signature='aht:create-admin';
 protected $description='Create the first local ERP administrator';
 public function handle():int {
  $name=$this->ask('Administrator name','System Administrator');
  $email=strtolower(trim((string)$this->ask('Administrator email')));
  $password=(string)$this->secret('Password (minimum 12 characters)');
  $confirmation=(string)$this->secret('Confirm password');
  $validator=Validator::make(['name'=>$name,'email'=>$email,'password'=>$password],['name'=>'required|string|max:255','email'=>'required|email|unique:users,email','password'=>'required|string|min:12']);
  if($validator->fails()){$this->error($validator->errors()->first());return self::FAILURE;}
  if($password!==$confirmation){$this->error('Passwords do not match.');return self::FAILURE;}
  User::create(['name'=>$name,'email'=>$email,'password'=>$password,'is_active'=>true]);
  $this->info('Local administrator created successfully.');
  return self::SUCCESS;
 }
}