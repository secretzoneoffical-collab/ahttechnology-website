<?php

use Illuminate\\Support\\Facades\\Artisan;

Artisan::command('aht:about', function () {
    $this->info('AHT Offline ERP - local LAN edition');
    $this->line('Core operations are designed to run without internet access.');
})->purpose('Display AHT Offline ERP information');