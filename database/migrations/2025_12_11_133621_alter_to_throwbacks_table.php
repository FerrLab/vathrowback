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
        Schema::table('throwbacks', function (Blueprint $table) {
            $table->string('job_batch_id')->nullable()->after('status')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('throwbacks', function (Blueprint $table) {
            $table->dropIndex('throwbacks_job_batch_id_index');
            $table->dropColumn('job_batch_id');
        });
    }
};
