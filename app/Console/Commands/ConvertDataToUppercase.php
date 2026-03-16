<?php

namespace App\Console\Commands;

use App\Models\Categoria;
use App\Models\Item;
use App\Models\Marca;
use App\Traits\NormalizesText;
use Illuminate\Console\Command;

class ConvertDataToUppercase extends Command
{
    use NormalizesText;

    protected $signature = 'data:uppercase';

    protected $description = 'Normalize all Item, Marca, and Categoria names (uppercase + remove accents)';

    public function handle(): int
    {
        $this->info('Normalizing data (uppercase + accent removal)...');

        // Convert Items
        $items = Item::withTrashed()->get();
        $itemCount = 0;
        foreach ($items as $item) {
            $changed = false;
            
            $normalizedNome = self::normalizeText($item->nome);
            if ($item->nome !== $normalizedNome) {
                $item->nome = $normalizedNome;
                $changed = true;
            }
            
            if ($item->descricao) {
                $normalizedDescricao = self::normalizeText($item->descricao);
                if ($item->descricao !== $normalizedDescricao) {
                    $item->descricao = $normalizedDescricao;
                    $changed = true;
                }
            }
            
            if ($changed) {
                $item->saveQuietly(); // Skip model events to avoid re-triggering
                $itemCount++;
            }
        }
        $this->info("  Items normalized: {$itemCount}");

        // Convert Marcas
        $marcas = Marca::withTrashed()->get();
        $marcaCount = 0;
        foreach ($marcas as $marca) {
            $normalizedNome = self::normalizeText($marca->nome);
            if ($marca->nome !== $normalizedNome) {
                $marca->nome = $normalizedNome;
                $marca->saveQuietly();
                $marcaCount++;
            }
        }
        $this->info("  Marcas normalized: {$marcaCount}");

        // Convert Categorias
        $categorias = Categoria::withTrashed()->get();
        $categoriaCount = 0;
        foreach ($categorias as $categoria) {
            $normalizedNome = self::normalizeText($categoria->nome);
            if ($categoria->nome !== $normalizedNome) {
                $categoria->nome = $normalizedNome;
                $categoria->saveQuietly();
                $categoriaCount++;
            }
        }
        $this->info("  Categorias normalized: {$categoriaCount}");

        $total = $itemCount + $marcaCount + $categoriaCount;
        $this->info("Done! Total records normalized: {$total}");

        return Command::SUCCESS;
    }
}
