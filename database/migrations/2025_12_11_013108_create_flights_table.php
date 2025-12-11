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
        Schema::create('flights', function (Blueprint $table) {
            $table->id();

            $table->foreignIdFor(\App\Models\FetchTask::class)->references('id')->on('fetch_tasks')->cascadeOnDelete();

            $table->foreignIdFor(\App\Models\Throwback::class)->references('id')->on('throwbacks')->cascadeOnDelete();

            $table->string('statsim_id')->index();

            $table->string('callsign')->index();

            $table->string('departure')->index();
            $table->string('destination')->index();

            $table->string('aircraft')->index();

            $table->string('altitude');
            $table->string('route');

            $table->timestamp('departed')->index();
            $table->timestamp('arrived')->index();
            $table->timestamp('logged_on');

            $table->integer('distance')->default(0);
            $table->integer('flight_time')->default(0);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('flights');
    }
};
