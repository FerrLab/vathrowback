<?php

namespace App\Filament\Actions;

use App\Services\ThrowbackService;
use Filament\Actions\Action;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;

/**
 * "Delete all recaps": every recap of every year, with its flights and ATC sessions. For
 * starting over after the data the recaps are built from has changed.
 */
class DeleteAllRecapsAction
{
    /** What has to be typed before the button works. */
    public const CONFIRMATION = 'DELETE';

    public static function make(): Action
    {
        return Action::make('deleteAllRecaps')
            ->label('Delete all recaps')
            ->icon('heroicon-o-trash')
            ->color('danger')
            ->requiresConfirmation()
            ->modalHeading('Delete all recaps')
            ->modalDescription('Deletes every recap of every year, with its flights, ATC sessions, rankings and fetch tasks. Recaps that are being built are deleted too. The imported VATSIM data and the airports stay, so members can ask for their recap again. This cannot be undone.')
            ->modalSubmitActionLabel('Delete everything')
            ->schema([
                TextInput::make('confirmation')
                    ->label('Type '.self::CONFIRMATION.' to confirm')
                    ->required()
                    ->in([self::CONFIRMATION])
                    ->validationMessages(['in' => 'Type '.self::CONFIRMATION.', in capitals.']),
            ])
            ->action(function (ThrowbackService $throwbacks): void {
                $deleted = $throwbacks->deleteAll();

                Notification::make()
                    ->title('All recaps deleted')
                    ->body(sprintf(
                        '%s recaps, %s flights and %s ATC sessions.',
                        number_format($deleted['recaps']),
                        number_format($deleted['flights']),
                        number_format($deleted['atc_sessions']),
                    ))
                    ->success()
                    ->send();
            });
    }
}
