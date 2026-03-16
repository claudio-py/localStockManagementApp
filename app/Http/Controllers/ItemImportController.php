<?php

namespace App\Http\Controllers;

use App\Imports\ItemsImport;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ItemImportController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Items/Import');
    }

    public function preview(Request $request): Response
    {
        $request->validate([
            'file' => 'required|file|mimes:xlsx,xls|max:10240', // 10MB max
        ], [
            'file.required' => 'Selecione um arquivo Excel.',
            'file.mimes' => 'O arquivo deve ser .xlsx ou .xls.',
            'file.max' => 'O arquivo não pode ter mais de 10MB.',
        ]);

        $file = $request->file('file');
        $path = $file->store('imports', 'local');
        $fullPath = Storage::disk('local')->path($path);

        $importer = new ItemsImport();
        $preview = $importer->preview($fullPath);

        // Store file path in session for import step
        session(['import_file_path' => $fullPath]);

        return Inertia::render('Items/Import', [
            'preview' => $preview,
            'fileName' => $file->getClientOriginalName(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $filePath = session('import_file_path');

        if (!$filePath || !file_exists($filePath)) {
            return redirect()->route('items.import')
                ->withErrors(['file' => 'Sessão expirada. Por favor, faça upload do arquivo novamente.']);
        }

        $importer = new ItemsImport();
        $result = $importer->import($filePath);

        // Clean up
        @unlink($filePath);
        session()->forget('import_file_path');

        // Clean up temp files in imports folder
        $this->cleanupOldImports();

        $totalProcessed = $result['imported'] + $result['updated'];
        if ($totalProcessed > 0) {
            $messages = [];
            if ($result['imported'] > 0) {
                $messages[] = "{$result['imported']} item(ns) criado(s)";
            }
            if ($result['updated'] > 0) {
                $messages[] = "{$result['updated']} estoque(s) atualizado(s)";
            }
            $message = implode(', ', $messages) . '.';
            if ($result['skipped'] > 0) {
                $message .= " {$result['skipped']} linha(s) ignorada(s) por erros.";
            }
            return redirect()->route('items.index')
                ->with('success', $message);
        }

        return redirect()->route('items.import')
            ->withErrors(['file' => 'Nenhum item foi importado. Verifique os erros e tente novamente.'])
            ->with('importErrors', $result['errors']);
    }

    public function template(): BinaryFileResponse
    {
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        // Set headers
        $headers = ['nome', 'descricao', 'valor', 'estoque', 'marca', 'categorias'];
        $sheet->fromArray($headers, null, 'A1');

        // Style headers
        $headerStyle = [
            'font' => ['bold' => true],
            'fill' => [
                'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                'startColor' => ['rgb' => 'E2E8F0'],
            ],
        ];
        $sheet->getStyle('A1:F1')->applyFromArray($headerStyle);

        // Add example row
        $example = [
            'Notebook Dell Inspiron',
            '15.6 polegadas, 8GB RAM',
            '2999.90',
            '10',
            'Dell',
            'Informática, Notebooks',
        ];
        $sheet->fromArray($example, null, 'A2');

        // Auto-size columns
        foreach (range('A', 'F') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        // Add comments/notes
        $sheet->getComment('A1')->getText()->createTextRun('Nome do item (obrigatório)');
        $sheet->getComment('B1')->getText()->createTextRun('Descrição do item (opcional)');
        $sheet->getComment('C1')->getText()->createTextRun('Valor/preço em reais (opcional, ex: 2999.90)');
        $sheet->getComment('D1')->getText()->createTextRun('Quantidade em estoque (obrigatório, número inteiro)');
        $sheet->getComment('E1')->getText()->createTextRun('Nome da marca (opcional, deve existir no sistema)');
        $sheet->getComment('F1')->getText()->createTextRun('Categorias separadas por vírgula (opcional, devem existir no sistema)');

        // Save to temp file
        $tempPath = storage_path('app/temp_template_' . uniqid() . '.xlsx');
        $writer = new Xlsx($spreadsheet);
        $writer->save($tempPath);

        return response()->download($tempPath, 'modelo_importacao_itens.xlsx')
            ->deleteFileAfterSend(true);
    }

    protected function cleanupOldImports(): void
    {
        $files = Storage::disk('local')->files('imports');
        $oneHourAgo = now()->subHour()->timestamp;

        foreach ($files as $file) {
            $path = Storage::disk('local')->path($file);
            if (filemtime($path) < $oneHourAgo) {
                @unlink($path);
            }
        }
    }
}
