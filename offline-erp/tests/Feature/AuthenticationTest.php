<?php
namespace Tests\\Feature;
use App\\Models\\User;
use Illuminate\\Foundation\\Testing\\RefreshDatabase;
use Tests\\TestCase;
class AuthenticationTest extends TestCase {
 use RefreshDatabase;
 public function test_guest_is_redirected_to_login():void {$this->get('/')->assertRedirect('/login');}
 public function test_active_user_can_login_and_open_local_health_check():void {
  $user=User::create(['name'=>'Local Admin','email'=>'admin@example.test','password'=>'A-strong-test-password-123','is_active'=>true]);
  $this->post('/login',['email'=>$user->email,'password'=>'A-strong-test-password-123'])->assertRedirect('/');
  $this->getJson('/health/local')->assertOk()->assertJsonPath('mode','offline-lan')->assertJsonPath('database','connected');
 }
 public function test_inactive_user_cannot_login():void {
  $user=User::create(['name'=>'Disabled','email'=>'disabled@example.test','password'=>'A-strong-test-password-123','is_active'=>false]);
  $this->from('/login')->post('/login',['email'=>$user->email,'password'=>'A-strong-test-password-123'])->assertRedirect('/login')->assertSessionHasErrors('email');
 }
}