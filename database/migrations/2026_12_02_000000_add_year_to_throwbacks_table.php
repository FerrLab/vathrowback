<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('throwbacks', function (Blueprint $table) {
            $table->unsignedSmallInteger('year')->nullable()->after('cid');
        });

        // Every throwback created before this migration belongs to the 2025 edition.
        DB::table('throwbacks')->whereNull('year')->update(['year' => 2025]);

        Schema::table('throwbacks', function (Blueprint $table) {
            $table->unsignedSmallInteger('year')->nullable(false)->change();
            $table->dropUnique(['cid']);
            $table->unique(['cid', 'year']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('throwbacks', function (Blueprint $table) {
            $table->dropUnique(['cid', 'year']);
            $table->dropColumn('year');
            $table->unique('cid');
        });
    }
};
