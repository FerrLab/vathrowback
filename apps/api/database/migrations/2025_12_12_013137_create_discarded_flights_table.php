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
        Schema::create('discarded_flights', function (Blueprint $table) {
            $table->id();
            $table->foreignIdFor(\App\Models\FetchTask::class)->references('id')->on('fetch_tasks')->onDelete(
                'cascade'
            );
            $table->jsonb("flight");
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('discarded_flights');
    }
};
