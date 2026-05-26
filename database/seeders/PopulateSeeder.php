<?php

namespace Database\Seeders;

use App\Models\Categoria;
use App\Models\Cliente;
use App\Models\Item;
use App\Models\Log;
use App\Models\Marca;
use App\Models\User;
use App\Models\Venda;
use App\Models\VendaItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PopulateSeeder extends Seeder
{
    public function run(): void
    {
        $estoquista = User::where('email', 'estoquista@gmail.com')->first();
        $vendedor = User::where('email', 'vendedor@gmail.com')->first();
        $gerente = User::where('email', 'gerente@gmail.com')->first();
        $admin = User::where('email', 'claudio.3777@gmail.com')->first();

        // --- CATEGORIAS (created by estoquista) ---
        $catData = ['Informatica', 'Perifericos', 'Moveis', 'Papelaria', 'Eletronicos', 'Acessorios'];
        $categorias = [];
        foreach ($catData as $nome) {
            $cat = Categoria::firstOrCreate(
                ['nome' => mb_strtoupper($nome, 'UTF-8')],
                ['created_by' => $estoquista->id]
            );
            $categorias[$cat->nome] = $cat;
            Log::registrar($estoquista->id, 'create', 'categorias', ['nome' => $cat->nome]);
        }

        // --- MARCAS (created by estoquista) ---
        $marcaData = [
            'Dell' => ['INFORMATICA', 'PERIFERICOS'],
            'HP' => ['INFORMATICA', 'PERIFERICOS'],
            'Samsung' => ['ELETRONICOS', 'INFORMATICA'],
            'Logitech' => ['PERIFERICOS', 'ACESSORIOS'],
            'BIC' => ['PAPELARIA'],
        ];
        $marcas = [];
        foreach ($marcaData as $nome => $cats) {
            $marca = Marca::firstOrCreate(
                ['nome' => mb_strtoupper($nome, 'UTF-8')],
                ['created_by' => $estoquista->id]
            );
            $catIds = collect($cats)->map(fn($c) => $categorias[$c]->id)->toArray();
            $marca->categorias()->syncWithoutDetaching($catIds);
            $marcas[$marca->nome] = $marca;
            Log::registrar($estoquista->id, 'create', 'marcas', ['nome' => $marca->nome, 'categorias' => $cats]);
        }

        // --- ITEMS (created by estoquista) ---
        $itemData = [
            ['Notebook Dell Inspiron 15', 'Notebook 15.6 polegadas, 8GB RAM, 256GB SSD', 3499.90, 8, 'DELL', ['INFORMATICA']],
            ['Notebook HP 250 G9', 'Notebook 14 polegadas, 4GB RAM, 128GB SSD', 2199.90, 5, 'HP', ['INFORMATICA']],
            ['Monitor Samsung 24', 'Monitor LED 24 polegadas Full HD', 899.90, 12, 'SAMSUNG', ['ELETRONICOS', 'INFORMATICA']],
            ['Mouse Logitech M190', 'Mouse sem fio ergonomico', 79.90, 30, 'LOGITECH', ['PERIFERICOS']],
            ['Teclado Logitech K120', 'Teclado USB com fio ABNT2', 69.90, 25, 'LOGITECH', ['PERIFERICOS']],
            ['Impressora HP DeskJet 2774', 'Impressora multifuncional Wi-Fi', 449.90, 6, 'HP', ['PERIFERICOS', 'INFORMATICA']],
            ['Pen Drive Samsung 64GB', 'Pen drive USB 3.1 64GB', 49.90, 40, 'SAMSUNG', ['ACESSORIOS', 'INFORMATICA']],
            ['Cadeira Escritorio Presidente', 'Cadeira giratoria com apoio de braco', 599.90, 4, null, ['MOVEIS']],
            ['Mesa Escritorio 120cm', 'Mesa em MDP com 2 gavetas', 389.90, 3, null, ['MOVEIS']],
            ['Caneta BIC Cristal Azul (caixa)', 'Caixa com 50 canetas esferograficas', 39.90, 50, 'BIC', ['PAPELARIA']],
            ['Resma Papel A4 500 folhas', 'Papel sulfite A4 75g branco', 29.90, 60, null, ['PAPELARIA']],
            ['Headset Logitech H390', 'Headset USB com microfone', 189.90, 15, 'LOGITECH', ['PERIFERICOS', 'ACESSORIOS']],
            ['Webcam Logitech C270', 'Webcam HD 720p USB', 199.90, 10, 'LOGITECH', ['PERIFERICOS']],
            ['Hub USB Samsung', 'Hub USB-C 4 portas', 89.90, 20, 'SAMSUNG', ['ACESSORIOS', 'INFORMATICA']],
        ];
        $items = [];
        foreach ($itemData as [$nome, $desc, $valor, $estoque, $marcaNome, $cats]) {
            $item = Item::create([
                'nome' => $nome,
                'descricao' => $desc,
                'valor' => $valor,
                'estoque' => $estoque,
                'marca_id' => $marcaNome ? $marcas[$marcaNome]->id : null,
                'created_by' => $estoquista->id,
            ]);
            $catIds = collect($cats)->map(fn($c) => $categorias[$c]->id)->toArray();
            $item->categorias()->attach($catIds);
            $items[$item->nome] = $item;
            Log::registrar($estoquista->id, 'create', 'items', ['nome' => $item->nome, 'estoque' => $estoque, 'valor' => $valor]);
        }

        // --- CLIENTES (created by vendedor) ---
        $clienteData = [
            ['Maria Silva', '(11) 98765-4321', 'maria.silva@email.com', 'Rua das Flores, 123 - Centro'],
            ['Joao Oliveira', '(11) 91234-5678', 'joao.oliveira@email.com', 'Av. Paulista, 456 - Bela Vista'],
            ['Pedro Santos', '(21) 99876-5432', 'pedro.santos@email.com', 'Rua do Comercio, 789 - Lapa'],
            ['Lucia Ferreira', '(11) 97654-3210', 'lucia.ferreira@email.com', 'Rua Sao Paulo, 321 - Vila Mariana'],
            ['Empresa Tech Solutions', '(11) 3333-4444', 'contato@techsolutions.com', 'Rua da Industria, 500 - Mooca'],
        ];
        $clientes = [];
        foreach ($clienteData as [$nome, $tel, $email, $end]) {
            $cliente = Cliente::create([
                'nome' => $nome,
                'telefone' => $tel,
                'email' => $email,
                'endereco' => $end,
                'created_by' => $vendedor->id,
            ]);
            $clientes[$cliente->nome] = $cliente;
            Log::registrar($vendedor->id, 'create', 'clientes', ['nome' => $cliente->nome]);
        }

        // --- VENDAS ---
        // Item names are normalized (uppercased) by the model boot hook
        // Client names are NOT normalized (Cliente doesn't use NormalizesText)

        // Sale 1: by vendedor, for Empresa Tech Solutions
        $this->createVenda($vendedor, $clientes['Empresa Tech Solutions'], 'Compra corporativa - equipamentos para escritorio', [
            [$items['NOTEBOOK DELL INSPIRON 15'], 2],
            [$items['NOTEBOOK HP 250 G9'], 1],
            [$items['MONITOR SAMSUNG 24'], 2],
        ]);

        // Sale 2: by vendedor, walk-in (no client)
        $this->createVenda($vendedor, null, 'Venda balcao - kit perifericos', [
            [$items['MOUSE LOGITECH M190'], 3],
            [$items['TECLADO LOGITECH K120'], 3],
            [$items['HEADSET LOGITECH H390'], 1],
        ]);

        // Sale 3: by vendedor, for Roberto Mendes (create inline)
        $roberto = Cliente::create([
            'nome' => 'Roberto Mendes',
            'telefone' => '(11) 95555-1234',
            'created_by' => $vendedor->id,
        ]);
        Log::registrar($vendedor->id, 'create', 'clientes', ['nome' => $roberto->nome]);

        $this->createVenda($vendedor, $roberto, 'Material de escritorio - entrega imediata', [
            [$items['CANETA BIC CRISTAL AZUL (CAIXA)'], 5],
            [$items['RESMA PAPEL A4 500 FOLHAS'], 10],
            [$items['PEN DRIVE SAMSUNG 64GB'], 2],
        ]);

        // Sale 4: by gerente, for Maria Silva
        $this->createVenda($gerente, $clientes['Maria Silva'], 'Venda gerente - combo escritorio', [
            [$items['IMPRESSORA HP DESKJET 2774'], 1],
            [$items['CADEIRA ESCRITORIO PRESIDENTE'], 1],
        ]);

        // Sale 5: by admin, for Joao Oliveira
        $this->createVenda($admin, $clientes['Joao Oliveira'], 'Venda admin principal - escritorio completo', [
            [$items['MESA ESCRITORIO 120CM'], 1],
            [$items['CANETA BIC CRISTAL AZUL (CAIXA)'], 2],
        ]);
    }

    private function createVenda(User $seller, ?Cliente $cliente, string $obs, array $lineItems): void
    {
        DB::transaction(function () use ($seller, $cliente, $obs, $lineItems) {
            $total = 0;
            foreach ($lineItems as [$item, $qty]) {
                $total += $item->valor * $qty;
            }

            $venda = Venda::create([
                'cliente_id' => $cliente?->id,
                'user_id' => $seller->id,
                'total' => $total,
                'observacoes' => $obs,
            ]);

            foreach ($lineItems as [$item, $qty]) {
                VendaItem::create([
                    'venda_id' => $venda->id,
                    'item_id' => $item->id,
                    'quantidade' => $qty,
                    'preco_unitario' => $item->valor,
                    'subtotal' => $item->valor * $qty,
                ]);
                $item->decrement('estoque', $qty);
            }

            Log::registrar($seller->id, 'create', 'vendas', [
                'venda_id' => $venda->id,
                'total' => $total,
                'itens' => count($lineItems),
            ]);
        });
    }
}
