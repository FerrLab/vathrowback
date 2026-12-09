<?php

namespace App\Filament\Resources\VatsimImportResource\Pages;

use App\Enum\VatsimImport\Status;
use App\Filament\Resources\VatsimImportResource;
use App\Jobs\ImportVatsimData;
use App\Models\VatsimImport;
use Filament\Actions\Action;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ListRecords;

class ListVatsimImports extends ListRecords
{
    protected static string $resource = VatsimImportResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('import')
                ->label('Import data')
                ->icon('heroicon-o-arrow-down-tray')
                ->modalHeading('Import VATSIM data')
                ->modalDescription('Downloads the archive VATSIM sent (connections and flight plans, as a .tar.gz) and imports it on a queue of its own. A year takes several minutes. Importing a newer file of the same year replaces what is there.')
                ->modalSubmitActionLabel('Queue import')
                ->schema([
                    TextInput::make('source')
                        ->label('Address of the archive')
                        ->helperText('An https address anyone can download from. A Google Drive link shared with "anyone with the link" works.')
                        ->required()
                        ->url()
                        ->startsWith('https://')
                        ->maxLength(2000),
                ])
                ->action(function (array $data): void {
                    ImportVatsimData::dispatch(VatsimImport::create(['source' => $data['source'], 'status' => Status::PENDING]));

                    Notification::make()->title('Import queued')->body('This page follows it.')->success()->send();
                }),
        ];
    }
}
