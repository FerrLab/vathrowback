<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The hours of each day without flights are no longer kept: nothing reads them.
     */
    public function up(): void
    {
        Schema::table('statsim_flight_downloads', function (Blueprint $table) {
            $table->dropColumn('empty_hours');
        });
    }

    public function down(): void
    {
        Schema::table('statsim_flight_downloads', function (Blueprint $table) {
            $table->json('empty_hours')->nullable();
        });
    }
};
