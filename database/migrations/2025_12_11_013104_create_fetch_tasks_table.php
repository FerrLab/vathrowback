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
        Schema::create('fetch_tasks', function (Blueprint $table) {
            $table->id();

            $table->foreignIdFor(\App\Models\Throwback::class)->references('id')->on('throwbacks')->cascadeOnDelete();

            $table->string('type');
            $table->timestamp('starts_at');
            $table->timestamp('ends_at');

            $table->string('status');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fetch_tasks');
    }
};
