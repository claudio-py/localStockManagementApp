<?php

namespace App\Imports;

use App\Models\Categoria;
use App\Models\Item;
use App\Models\Log;
use App\Models\Marca;
use App\Traits\NormalizesText;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use PhpOffice\PhpSpreadsheet\IOFactory;

class ItemsImport
{
    use NormalizesText;

    protected array $errors = [];
    protected int $importedCount = 0;
    protected int $updatedCount = 0;
    protected int $skippedCount = 0;

    /**
     * Expected columns (0-indexed):
     * 0: nome (required)
     * 1: descricao (optional)
     * 2: valor (optional, numeric)
     * 3: estoque (required, integer)
     * 4: marca (optional, lookup by name)
     * 5: categorias (optional, comma-separated names)
     */
    public function preview(string $filePath): array
    {
        $spreadsheet = IOFactory::load($filePath);
        $worksheet = $spreadsheet->getActiveSheet();
        $rows = $worksheet->toArray();

        // Skip header row
        $header = array_shift($rows);

        $previewData = [];
        $rowNumber = 1; // Start from 1 (after header)

        foreach ($rows as $row) {
            $rowNumber++;

            // Skip completely empty rows
            if ($this->isEmptyRow($row)) {
                continue;
            }

            $rowData = $this->parseRow($row, $rowNumber);
            $previewData[] = $rowData;
        }

        return [
            'header' => $header,
            'rows' => $previewData,
            'valid_count' => collect($previewData)->where('valid', true)->count(),
            'invalid_count' => collect($previewData)->where('valid', false)->count(),
            'new_count' => collect($previewData)->where('valid', true)->where('exists', false)->count(),
            'update_count' => collect($previewData)->where('valid', true)->where('exists', true)->count(),
        ];
    }

    public function import(string $filePath): array
    {
        $spreadsheet = IOFactory::load($filePath);
        $worksheet = $spreadsheet->getActiveSheet();
        $rows = $worksheet->toArray();

        // Skip header row
        array_shift($rows);

        $rowNumber = 1;
        $this->errors = [];
        $this->importedCount = 0;
        $this->updatedCount = 0;
        $this->skippedCount = 0;

        foreach ($rows as $row) {
            $rowNumber++;

            if ($this->isEmptyRow($row)) {
                continue;
            }

            $rowData = $this->parseRow($row, $rowNumber);

            if (!$rowData['valid']) {
                $this->errors[] = [
                    'row' => $rowNumber,
                    'errors' => $rowData['errors'],
                    'data' => $rowData['data'],
                ];
                $this->skippedCount++;
                continue;
            }

            $this->createOrUpdateItem($rowData['data'], $rowData['existing_item']);
        }

        return [
            'imported' => $this->importedCount,
            'updated' => $this->updatedCount,
            'skipped' => $this->skippedCount,
            'errors' => $this->errors,
        ];
    }

    protected function isEmptyRow(array $row): bool
    {
        return collect($row)->filter(fn($cell) => !empty(trim((string) $cell)))->isEmpty();
    }

    protected function parseRow(array $row, int $rowNumber): array
    {
        $data = [
            'nome' => trim((string) ($row[0] ?? '')),
            'descricao' => trim((string) ($row[1] ?? '')) ?: null,
            'valor' => $this->parseNumeric($row[2] ?? null),
            'estoque' => $this->parseInteger($row[3] ?? null),
            'marca_nome' => trim((string) ($row[4] ?? '')) ?: null,
            'categorias_nomes' => trim((string) ($row[5] ?? '')) ?: null,
        ];

        // Check if item already exists (normalized comparison)
        $existingItem = null;
        if (!empty($data['nome'])) {
            $normalizedName = self::normalizeText($data['nome']);
            $existingItem = Item::where('nome', $normalizedName)->first();
        }

        // Lookup marca (normalized)
        $marca = null;
        $marcaWarning = null;
        if ($data['marca_nome']) {
            $normalizedMarca = self::normalizeText($data['marca_nome']);
            $marca = Marca::where('nome', $normalizedMarca)->first();
            if (!$marca) {
                $marcaWarning = "Marca '{$data['marca_nome']}' não encontrada";
            }
        }
        $data['marca_id'] = $marca?->id;

        // Lookup categorias (normalized)
        $categorias = [];
        $categoriasWarnings = [];
        if ($data['categorias_nomes']) {
            $names = array_map('trim', explode(',', $data['categorias_nomes']));
            foreach ($names as $name) {
                if (empty($name)) continue;
                $normalizedCategoria = self::normalizeText($name);
                $categoria = Categoria::where('nome', $normalizedCategoria)->first();
                if ($categoria) {
                    $categorias[] = $categoria->id;
                } else {
                    $categoriasWarnings[] = "Categoria '{$name}' não encontrada";
                }
            }
        }
        $data['categorias_ids'] = $categorias;

        // Validate
        $validator = Validator::make($data, [
            'nome' => 'required|string|max:255',
            'descricao' => 'nullable|string',
            'valor' => 'nullable|numeric|min:0',
            'estoque' => 'required|integer|min:0',
        ], [
            'nome.required' => 'Nome é obrigatório',
            'nome.max' => 'Nome deve ter no máximo 255 caracteres',
            'valor.numeric' => 'Valor deve ser numérico',
            'valor.min' => 'Valor não pode ser negativo',
            'estoque.required' => 'Estoque é obrigatório',
            'estoque.integer' => 'Estoque deve ser um número inteiro',
            'estoque.min' => 'Estoque não pode ser negativo',
        ]);

        $errors = $validator->errors()->all();
        
        // Add warnings (not blocking)
        $warnings = [];
        if ($marcaWarning) {
            $warnings[] = $marcaWarning;
        }
        $warnings = array_merge($warnings, $categoriasWarnings);

        return [
            'row' => $rowNumber,
            'data' => $data,
            'valid' => $validator->passes(),
            'errors' => $errors,
            'warnings' => $warnings,
            'exists' => $existingItem !== null,
            'existing_item' => $existingItem,
            'current_stock' => $existingItem?->estoque,
        ];
    }

    protected function parseNumeric($value): ?float
    {
        if ($value === null || $value === '') {
            return null;
        }

        $value = (string) $value;
        
        // Check if it's already a valid number (international format with dot)
        if (is_numeric($value)) {
            return (float) $value;
        }
        
        // Handle Brazilian format (1.234,56 -> 1234.56)
        // First check if there's a comma (Brazilian decimal separator)
        if (strpos($value, ',') !== false) {
            $value = str_replace('.', '', $value);  // Remove thousand separators
            $value = str_replace(',', '.', $value);  // Convert decimal comma to dot
        }
        
        return is_numeric($value) ? (float) $value : null;
    }

    protected function parseInteger($value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }

        $value = (string) $value;
        
        return is_numeric($value) ? (int) $value : null;
    }

    protected function createOrUpdateItem(array $data, ?Item $existingItem): Item
    {
        if ($existingItem) {
            // Item exists - add stock to existing
            $oldStock = $existingItem->estoque;
            $existingItem->estoque += $data['estoque'];
            $existingItem->updated_by = Auth::id();
            $existingItem->save();

            Log::registrar(Auth::id(), 'import_stock_update', 'items', [
                'id' => $existingItem->id,
                'nome' => $existingItem->nome,
                'old_stock' => $oldStock,
                'added_stock' => $data['estoque'],
                'new_stock' => $existingItem->estoque,
            ]);

            $this->updatedCount++;
            return $existingItem;
        }

        // New item - create
        $item = Item::create([
            'nome' => $data['nome'],
            'descricao' => $data['descricao'],
            'valor' => $data['valor'],
            'estoque' => $data['estoque'],
            'marca_id' => $data['marca_id'],
            'created_by' => Auth::id(),
        ]);

        if (!empty($data['categorias_ids'])) {
            $item->categorias()->attach($data['categorias_ids']);
        }

        Log::registrar(Auth::id(), 'import', 'items', [
            'id' => $item->id,
            'nome' => $item->nome,
        ]);

        $this->importedCount++;
        return $item;
    }
}
