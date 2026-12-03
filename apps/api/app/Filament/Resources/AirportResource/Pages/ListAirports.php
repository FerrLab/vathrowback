<?php

namespace App\Filament\Resources\AirportResource\Pages;

use App\Filament\Resources\AirportResource;
use App\Jobs\ImportAirports;
use Filament\Actions\Action;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ListRecords;

class ListAirports extends ListRecords
{
    protected static string $resource = AirportResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('import')
                ->label('Import airports')
                ->icon('heroicon-o-arrow-down-tray')
                ->requiresConfirmation()
                ->modalHeading('Import airports from OurAirports')
                ->modalDescription('Downloads the current airports.csv from ourairports.com (about 13 MB) and imports it on the queue. Existing airports are updated, new ones added.')
                ->modalSubmitActionLabel('Import')
                ->action(function () {
                    // The job downloads the file itself: a file saved here, on the web container,
                    // would not be on the disk of the container that works the queue.
                    ImportAirports::dispatch();

                    Notification::make()
                        ->title('Airport import queued')
                        ->body('The airports will appear here once the queue has downloaded and imported the file.')
                        ->success()
                        ->send();
                }),
        ];
    }
}
