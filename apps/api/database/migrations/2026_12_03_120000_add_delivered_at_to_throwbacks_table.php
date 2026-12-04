<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('throwbacks', function (Blueprint $table) {
            // When the recap was handed to the member (the status became "done"). The pace of
            // the queue is measured from it (QueuePaceService). `updated_at` cannot do that:
            // it moves again whenever the stats are recalculated.
            // Null: not delivered yet, or delivered before this column existed.
            $table->timestamp('delivered_at')->nullable()->index();
        });
    }

    public function down(): void
    {
        Schema::table('throwbacks', function (Blueprint $table) {
            $table->dropIndex(['delivered_at']);
        });

        Schema::table('throwbacks', function (Blueprint $table) {
            $table->dropColumn('delivered_at');
        });
    }
};
