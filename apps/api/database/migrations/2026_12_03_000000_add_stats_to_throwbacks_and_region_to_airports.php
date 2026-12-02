<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('airports', function (Blueprint $table) {
            $table->string('country', 2)->nullable()->comment('ISO 3166-1 alpha-2');
            $table->string('continent', 2)->nullable()->comment('AF, AN, AS, EU, NA, OC or SA');
        });

        Schema::table('throwbacks', function (Blueprint $table) {
            $table->json('stats')->nullable();
            $table->unsignedInteger('online_seconds')->nullable()->index()->comment('Flight time plus ATC time, used to rank members');
        });
    }

    public function down(): void
    {
        Schema::table('throwbacks', function (Blueprint $table) {
            $table->dropIndex(['online_seconds']);
            $table->dropColumn(['stats', 'online_seconds']);
        });

        Schema::table('airports', function (Blueprint $table) {
            $table->dropColumn(['country', 'continent']);
        });
    }
};
