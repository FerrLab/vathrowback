<?php

namespace App\Filament\Resources\ThrowbackResource\Pages;

use App\Filament\Actions\DeleteAllRecapsAction;
use App\Filament\Resources\ThrowbackResource;
use Filament\Resources\Pages\ListRecords;

class ListThrowbacks extends ListRecords
{
    protected static string $resource = ThrowbackResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAllRecapsAction::make(),
        ];
    }
}
