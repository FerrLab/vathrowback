<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('statsim_flights', function (Blueprint $table) {
            $table->id();
            $table->string('vatsimid')->index();
            $table->string('callsign')->nullable()->index();
            $table->string('departure')->nullable()->index();
            $table->string('destination')->nullable()->index();
            $table->string('aircraft')->nullable()->index();
            $table->string('altitude')->nullable()->index();
            // No index: nothing filters on the route, and MySQL cannot index a text column without a length.
            $table->text('route')->nullable();
            $table->timestamp('departed')->nullable()->index();
            $table->timestamp('arrived')->nullable()->index();
            $table->timestamp('loggedOn');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('statsim_flights');
    }
};
