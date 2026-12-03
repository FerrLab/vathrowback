<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('statsim_flight_downloads', function (Blueprint $table) {
            // The hours of the day (0 to 23, UTC) for which StatSim has no flights, as a list.
            // Null: the day was downloaded before the hours were checked (see `statsim:gaps`).
            $table->json('empty_hours')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('statsim_flight_downloads', function (Blueprint $table) {
            $table->dropColumn('empty_hours');
        });
    }
};
