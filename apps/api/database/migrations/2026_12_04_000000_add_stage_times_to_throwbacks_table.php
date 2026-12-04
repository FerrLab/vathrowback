<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('throwbacks', function (Blueprint $table) {
            // When the recap first reached each stage of the pipeline. With created_at and
            // delivered_at they say how long it spent in every stage (ThrowbackPipelineService).
            // Null: the stage was not reached yet, or was passed before these columns existed.
            $table->timestamp('queued_at')->nullable();
            $table->timestamp('fetching_at')->nullable();
            $table->timestamp('building_at')->nullable();

            // The dashboard counts the recaps of each stage every ten seconds.
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::table('throwbacks', function (Blueprint $table) {
            $table->dropIndex(['status']);
        });

        Schema::table('throwbacks', function (Blueprint $table) {
            $table->dropColumn(['queued_at', 'fetching_at', 'building_at']);
        });
    }
};
