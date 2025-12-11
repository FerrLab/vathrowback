<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('flight_destination_airport_rankings', function (Blueprint $table) {
            $table->id();

            $table->foreignIdFor(\App\Models\Throwback::class)->references('id')->on('throwbacks')->onDelete('cascade');

            $table->string('icao');
            $table->integer('arrivals');

            $table->integer('total_distance');
            $table->integer('total_duration');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('flight_destination_airport_rankings');
    }
};
