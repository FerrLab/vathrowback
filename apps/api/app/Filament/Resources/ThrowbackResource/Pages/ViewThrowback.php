<?php

namespace App\Filament\Resources\ThrowbackResource\Pages;

use App\Filament\Actions\RecalculateThrowbackStatsAction;
use App\Filament\Resources\ThrowbackResource;
use Filament\Actions\EditAction;
use Filament\Resources\Pages\ViewRecord;

class ViewThrowback extends ViewRecord
{
    protected static string $resource = ThrowbackResource::class;

    protected function getHeaderActions(): array
    {
        return [
            RecalculateThrowbackStatsAction::make(),
            EditAction::make(),
        ];
    }
}
