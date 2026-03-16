<?php

namespace App\Traits;

trait NormalizesText
{
    /**
     * Normalize text: convert to uppercase and remove accents.
     * 
     * Examples:
     * - "Informática" → "INFORMATICA"
     * - "Açúcar" → "ACUCAR"
     * - "São Paulo" → "SAO PAULO"
     */
    public static function normalizeText(?string $text): ?string
    {
        if ($text === null || $text === '') {
            return $text;
        }

        // First convert to uppercase
        $text = \mb_strtoupper($text, 'UTF-8');

        // Remove accents using manual replacement (reliable across all PHP configurations)
        return self::removeAccents($text);
    }

    /**
     * Remove accents from uppercase text.
     */
    private static function removeAccents(string $text): string
    {
        $replacements = [
            // Uppercase vowels with accents
            'Á' => 'A', 'À' => 'A', 'Ã' => 'A', 'Â' => 'A', 'Ä' => 'A',
            'É' => 'E', 'È' => 'E', 'Ê' => 'E', 'Ë' => 'E',
            'Í' => 'I', 'Ì' => 'I', 'Î' => 'I', 'Ï' => 'I',
            'Ó' => 'O', 'Ò' => 'O', 'Õ' => 'O', 'Ô' => 'O', 'Ö' => 'O',
            'Ú' => 'U', 'Ù' => 'U', 'Û' => 'U', 'Ü' => 'U',
            'Ç' => 'C',
            'Ñ' => 'N',
            // Lowercase (in case input wasn't fully uppercased)
            'á' => 'A', 'à' => 'A', 'ã' => 'A', 'â' => 'A', 'ä' => 'A',
            'é' => 'E', 'è' => 'E', 'ê' => 'E', 'ë' => 'E',
            'í' => 'I', 'ì' => 'I', 'î' => 'I', 'ï' => 'I',
            'ó' => 'O', 'ò' => 'O', 'õ' => 'O', 'ô' => 'O', 'ö' => 'O',
            'ú' => 'U', 'ù' => 'U', 'û' => 'U', 'ü' => 'U',
            'ç' => 'C',
            'ñ' => 'N',
        ];

        return \strtr($text, $replacements);
    }
}
