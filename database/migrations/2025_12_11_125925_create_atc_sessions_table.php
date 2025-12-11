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
        Schema::create('atc_sessions', function (Blueprint $table) {
            $table->id();

            $table->foreignIdFor(\App\Models\FetchTask::class)->references('id')->on('fetch_tasks')->cascadeOnDelete();
            $table->foreignIdFor(\App\Models\Throwback::class)->references('id')->on('throwbacks')->cascadeOnDelete();

            $table->string('statsim_id')->index();
            $table->string('callsign')->index();
            $table->timestamp('logged_on')->index();
            $table->timestamp('logged_off')->index();

            $table->integer('duration');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('atc_sessions');
    }
};
