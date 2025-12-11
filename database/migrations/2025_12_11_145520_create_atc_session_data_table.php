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
        Schema::create('atc_session_data', function (Blueprint $table) {
            $table->id();

            $table->foreignIdFor(\App\Models\Throwback::class)->references('id')->on('throwbacks')->onDelete('cascade');

            $table->string("callsign");
            $table->date('date');
            $table->integer('sessions');
            $table->integer('total_duration');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('atc_session_data');
    }
};
