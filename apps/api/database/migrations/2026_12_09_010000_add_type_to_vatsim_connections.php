<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * VATSIM's own word on what a connection was: 1 pilot, 2 controller, 4 observer. Empty for
     * connections imported from a file without the column, which are told apart by callsign.
     */
    public function up(): void
    {
        Schema::table('vatsim_connections', function (Blueprint $table) {
            $table->unsignedTinyInteger('type')->nullable()->after('callsign');
        });
    }

    public function down(): void
    {
        Schema::table('vatsim_connections', function (Blueprint $table) {
            $table->dropColumn('type');
        });
    }
};
