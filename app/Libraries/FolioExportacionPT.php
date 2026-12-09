<?php

namespace App\Libraries;

final class FolioExportacionPT
{
    public static function formatear(string $folio, $tipo): string
    {
        $prefijos = [
            'normal' => 'PT',
            'refrendo' => 'REFRENDO PT',
            'pasivo' => 'PASIVO PT',
        ];

        if (!is_string($tipo) || !isset($prefijos[$tipo]) || trim($folio) === '') {
            return $folio;
        }

        $base = preg_replace('/^(?:(?:REFRENDO|PASIVO)\s+)?PT\s+/i', '', trim($folio));
        return $prefijos[$tipo] . ' ' . $base;
    }
}
