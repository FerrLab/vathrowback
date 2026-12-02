<?php

namespace App\Filament\Resources\AirportResource\Pages;

use App\Filament\Resources\AirportResource;
use App\Jobs\ImportAirports;
use Filament\Actions\Action;
use Filament\Forms\Components\FileUpload;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ListRecords;

class ListAirports extends ListRecords
{
    protected static string $resource = AirportResource::class;

    public const UPLOAD_DISK = 'local';

    protected function getHeaderActions(): array
    {
        return [
            Action::make('import')
                ->label('Import airports')
                ->icon('heroicon-o-arrow-up-tray')
                ->modalDescription('Upload airports.csv from ourairports.com/data. Existing airports are updated, new ones added.')
                ->schema([
                    FileUpload::make('file')
                        ->label('airports.csv')
                        ->disk(self::UPLOAD_DISK)
                        ->directory('airport-imports')
                        ->visibility('private')
                        ->acceptedFileTypes(['text/csv', 'text/plain', 'application/csv', 'application/vnd.ms-excel'])
                        ->maxSize(51200)
                        ->required(),
                ])
                ->action(function (array $data) {
                    ImportAirports::dispatch(self::UPLOAD_DISK, $data['file']);

                    Notification::make()
                        ->title('Airport import queued')
                        ->body('The airports will appear here once the queue has processed the file.')
                        ->success()
                        ->send();
                }),
        ];
    }
}
