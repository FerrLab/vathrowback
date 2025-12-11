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
        Schema::create('flight_pair_rankings', function (Blueprint $table) {
            $table->id();

            $table->foreignIdFor(\App\Models\Throwback::class)->references('id')->on('throwbacks')->onDelete('cascade');

            $table->string('departure');
            $table->string('destination');

            $table->integer('operations');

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
        Schema::dropIfExists('flight_pair_rankings');
    }
};
