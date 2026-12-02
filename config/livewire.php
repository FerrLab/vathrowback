<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Component Layout
    |--------------------------------------------------------------------------
    |
    | Livewire 4 defaults to "layouts::app" (resources/views/layouts). This
    | app keeps its layouts in resources/views/components/layouts, as in
    | Livewire 3, so point full-page components at that view instead.
    |
    */

    'component_layout' => 'components.layouts.app',

    /*
    |--------------------------------------------------------------------------
    | Temporary File Uploads
    |--------------------------------------------------------------------------
    |
    | Livewire's defaults, except uploads may be up to 50 MB (the default is
    | 12 MB) so admins can upload the airports CSV, which is about 13 MB.
    | PHP's upload_max_filesize and post_max_size must allow it as well.
    |
    */

    'temporary_file_upload' => [
        'disk' => env('LIVEWIRE_TEMPORARY_FILE_UPLOAD_DISK'),
        'rules' => ['required', 'file', 'max:51200'],
        'directory' => null,
        'middleware' => null,
        'preview_mimes' => [
            'png', 'gif', 'bmp', 'svg', 'wav', 'mp4',
            'mov', 'avi', 'wmv', 'mp3', 'm4a',
            'jpg', 'jpeg', 'mpga', 'webp', 'wma',
        ],
        'max_upload_time' => 5,
        'cleanup' => true,
    ],

];
