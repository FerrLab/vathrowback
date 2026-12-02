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
        Schema::table('statsim_flights', function (Blueprint $table) {
            $table->index(['vatsimid', 'loggedOn']);
            $table->index('loggedOn');
        });

        Schema::create('statsim_flight_downloads', function (Blueprint $table) {
            $table->id();
            $table->date('date')->unique();
            $table->string('status')->index();
            $table->unsignedInteger('flights')->default(0);
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->text('error')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('statsim_flight_downloads');

        Schema::table('statsim_flights', function (Blueprint $table) {
            $table->dropIndex(['loggedOn']);
            $table->dropIndex(['vatsimid', 'loggedOn']);
        });
    }
};
