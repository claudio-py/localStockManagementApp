<?php

namespace App\Http\Controllers;

use App\Models\Item;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ItemExportController extends Controller
{
    public function export(): BinaryFileResponse
    {
        $items = Item::with(['marca:id,nome', 'categorias:id,nome'])
            ->orderBy('nome')
            ->get();

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();

        // Set headers (matching import format)
        $headers = ['nome', 'descricao', 'valor', 'estoque', 'marca', 'categorias'];
        $sheet->fromArray($headers, null, 'A1');

        // Style headers
        $headerStyle = [
            'font' => ['bold' => true],
            'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => 'E2E8F0'],
            ],
        ];
        $sheet->getStyle('A1:F1')->applyFromArray($headerStyle);

        // Add data rows
        $row = 2;
        foreach ($items as $item) {
            $sheet->fromArray([
                $item->nome,
                $item->descricao ?? '',
                $item->valor,
                $item->estoque,
                $item->marca?->nome ?? '',
                $item->categorias->pluck('nome')->implode(', '),
            ], null, "A{$row}");
            $row++;
        }

        // Auto-size columns
        foreach (range('A', 'F') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }

        // Format valor column as number with 2 decimal places
        $lastRow = $row - 1;
        if ($lastRow >= 2) {
            $sheet->getStyle("C2:C{$lastRow}")
                ->getNumberFormat()
                ->setFormatCode('#,##0.00');
        }

        // Generate filename with date
        $filename = 'itens_export_' . date('Y-m-d') . '.xlsx';
        $tempPath = storage_path('app/' . $filename);

        // Save to temp file
        $writer = new Xlsx($spreadsheet);
        $writer->save($tempPath);

        return response()->download($tempPath, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ])->deleteFileAfterSend(true);
    }
}
