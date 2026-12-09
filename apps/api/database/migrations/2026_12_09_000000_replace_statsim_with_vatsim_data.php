<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The flights and ATC sessions now come from VATSIM's own data: the connections of every
     * member and the flight plans they filed. Everything that was downloaded from StatSim goes.
     */
    public function up(): void
    {
        // One row per connection to the network, pilots and controllers alike, under VATSIM's id.
        Schema::create('vatsim_connections', function (Blueprint $table) {
            $table->unsignedBigInteger('id')->primary();
            $table->unsignedBigInteger('cid');
            $table->string('callsign');
            $table->timestamp('connected_at');
            $table->timestamp('disconnected_at');

            $table->index(['cid', 'connected_at']);
        });

        // Every flight plan as it was filed or amended. Most carry no connection: those are
        // matched to one by member, callsign and time.
        Schema::create('vatsim_flight_plans', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('connection_id')->nullable()->index();
            $table->unsignedBigInteger('cid');
            $table->string('callsign');
            $table->string('flight_rules', 8)->nullable();
            $table->string('aircraft')->nullable();
            $table->string('departure', 16)->nullable();
            $table->string('destination', 16)->nullable();
            $table->timestamp('filed_at');

            $table->index(['cid', 'filed_at']);
        });

        Schema::create('vatsim_imports', function (Blueprint $table) {
            $table->id();
            $table->text('source');
            $table->string('status')->index();
            $table->unsignedBigInteger('connections')->default(0);
            $table->unsignedBigInteger('flight_plans')->default(0);
            // The first and last connection of the file: which part of which year it holds.
            $table->timestamp('data_from')->nullable();
            $table->timestamp('data_to')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->text('error')->nullable();
            $table->timestamps();
        });

        // The id of the VATSIM connection for rows built from VATSIM's data; rows of older
        // recaps keep the StatSim id they were built from.
        Schema::table('flights', fn (Blueprint $table) => $table->renameColumn('statsim_id', 'source_id'));
        Schema::table('atc_sessions', fn (Blueprint $table) => $table->renameColumn('statsim_id', 'source_id'));

        Schema::dropIfExists('statsim_flight_downloads');
        Schema::dropIfExists('statsim_flights');
        // The log of the requests made to StatSim.
        Schema::dropIfExists('requests');
    }

    /**
     * Brings the tables back, empty: what was downloaded from StatSim is not restored.
     */
    public function down(): void
    {
        Schema::create('requests', function (Blueprint $table) {
            $table->id();
            $table->text('method')->nullable();
            $table->text('url')->nullable();
            $table->text('parameters')->nullable();
            $table->text('body')->nullable();
            $table->text('status')->nullable();
            $table->text('response')->nullable();
            $table->timestamp('requested_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('statsim_flights', function (Blueprint $table) {
            $table->id();
            $table->string('vatsimid')->index();
            $table->string('callsign')->nullable()->index();
            $table->string('departure')->nullable()->index();
            $table->string('destination')->nullable()->index();
            $table->string('aircraft')->nullable()->index();
            $table->string('altitude')->nullable()->index();
            $table->text('route')->nullable();
            $table->timestamp('departed')->nullable()->index();
            $table->timestamp('arrived')->nullable()->index();
            $table->timestamp('loggedOn')->index();
            $table->timestamps();

            $table->index(['vatsimid', 'loggedOn']);
        });

        Schema::create('statsim_flight_downloads', function (Blueprint $table) {
            $table->id();
            $table->date('date')->unique();
            $table->string('status')->index();
            $table->unsignedInteger('flights')->default(0);
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->text('error')->nullable();
            $table->timestamps();
        });

        Schema::table('flights', fn (Blueprint $table) => $table->renameColumn('source_id', 'statsim_id'));
        Schema::table('atc_sessions', fn (Blueprint $table) => $table->renameColumn('source_id', 'statsim_id'));

        Schema::dropIfExists('vatsim_imports');
        Schema::dropIfExists('vatsim_flight_plans');
        Schema::dropIfExists('vatsim_connections');
    }
};
