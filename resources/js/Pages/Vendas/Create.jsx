import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import Modal from '@/Components/Modal';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import { useState, useMemo, useEffect } from 'react';

export default function Create({ items, clientes: initialClientes }) {
    const { flash } = usePage().props;
    const [clientes, setClientes] = useState(initialClientes);
    const [cart, setCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showClienteModal, setShowClienteModal] = useState(false);

    // Update clientes when props change (e.g., after adding a new client)
    useEffect(() => {
        setClientes(initialClientes);
    }, [initialClientes]);

    const { data, setData, post, processing, errors, reset } = useForm({
        cliente_id: '',
        observacoes: '',
        items: [],
    });

    const clienteForm = useForm({
        nome: '',
        telefone: '',
    });

    const filteredItems = useMemo(() => {
        if (!searchTerm) return items;
        const term = searchTerm.toLowerCase();
        return items.filter(item => 
            item.nome.toLowerCase().includes(term)
        );
    }, [items, searchTerm]);

    const addToCart = (item) => {
        const existingIndex = cart.findIndex(c => c.item_id === item.id);
        
        if (existingIndex >= 0) {
            const updated = [...cart];
            if (updated[existingIndex].quantidade < item.estoque) {
                updated[existingIndex].quantidade += 1;
                updated[existingIndex].subtotal = updated[existingIndex].quantidade * updated[existingIndex].preco_unitario;
                setCart(updated);
            }
        } else {
            setCart([...cart, {
                item_id: item.id,
                nome: item.nome,
                quantidade: 1,
                preco_unitario: parseFloat(item.valor) || 0,
                subtotal: parseFloat(item.valor) || 0,
                estoque: item.estoque,
            }]);
        }
    };

    const updateQuantity = (index, newQty) => {
        const updated = [...cart];
        const qty = Math.max(1, Math.min(newQty, updated[index].estoque));
        updated[index].quantidade = qty;
        updated[index].subtotal = qty * updated[index].preco_unitario;
        setCart(updated);
    };

    const updatePrice = (index, newPrice) => {
        const updated = [...cart];
        const price = Math.max(0, parseFloat(newPrice) || 0);
        updated[index].preco_unitario = price;
        updated[index].subtotal = updated[index].quantidade * price;
        setCart(updated);
    };

    const removeFromCart = (index) => {
        setCart(cart.filter((_, i) => i !== index));
    };

    const cartTotal = useMemo(() => {
        return cart.reduce((sum, item) => sum + item.subtotal, 0);
    }, [cart]);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };

    const submitSale = (e) => {
        e.preventDefault();
        
        if (cart.length === 0) {
            alert('Adicione pelo menos um item ao carrinho.');
            return;
        }

        const saleData = {
            cliente_id: data.cliente_id || null,
            observacoes: data.observacoes,
            items: cart.map(c => ({
                item_id: c.item_id,
                quantidade: c.quantidade,
                preco_unitario: c.preco_unitario,
            })),
        };

        router.post(route('vendas.store'), saleData, {
            onSuccess: () => {
                setCart([]);
                reset();
            },
        });
    };

    const submitNewCliente = (e) => {
        e.preventDefault();
        
        clienteForm.post(route('vendas.cliente.store'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowClienteModal(false);
                clienteForm.reset();
                // The redirect will reload page with updated clientes list
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Nova Venda
                </h2>
            }
        >
            <Head title="Nova Venda" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Left Column - Item Selection */}
                        <div className="bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg p-6">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                                Selecionar Itens
                            </h3>
                            
                            <div className="mb-4">
                                <TextInput
                                    type="text"
                                    placeholder="Buscar item..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full"
                                />
                            </div>

                            <div className="max-h-96 overflow-y-auto space-y-2">
                                {filteredItems.length === 0 ? (
                                    <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                                        Nenhum item disponível.
                                    </p>
                                ) : (
                                    filteredItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer"
                                            onClick={() => addToCart(item)}
                                        >
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-gray-100">
                                                    {item.nome}
                                                </p>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {formatCurrency(item.valor)} • Estoque: {item.estoque}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300"
                                            >
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                                </svg>
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Right Column - Cart and Checkout */}
                        <div className="bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg p-6">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                                Carrinho
                            </h3>

                            {cart.length === 0 ? (
                                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                                    Carrinho vazio. Clique em um item para adicionar.
                                </p>
                            ) : (
                                <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
                                    {cart.map((item, index) => (
                                        <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                                                    {item.nome}
                                                </p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        max={item.estoque}
                                                        value={item.quantidade}
                                                        onChange={(e) => updateQuantity(index, parseInt(e.target.value))}
                                                        className="w-16 text-sm rounded border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                                                    />
                                                    <span className="text-gray-500 dark:text-gray-400 text-sm">×</span>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        value={item.preco_unitario}
                                                        onChange={(e) => updatePrice(index, e.target.value)}
                                                        className="w-24 text-sm rounded border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                                                    />
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-medium text-gray-900 dark:text-gray-100">
                                                    {formatCurrency(item.subtotal)}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFromCart(index)}
                                                    className="text-red-600 dark:text-red-400 text-sm hover:text-red-900 dark:hover:text-red-300"
                                                >
                                                    Remover
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mb-6">
                                <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-gray-100">
                                    <span>Total:</span>
                                    <span>{formatCurrency(cartTotal)}</span>
                                </div>
                            </div>

                            <form onSubmit={submitSale} className="space-y-4">
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <InputLabel htmlFor="cliente_id" value="Cliente (opcional)" />
                                        <button
                                            type="button"
                                            onClick={() => setShowClienteModal(true)}
                                            className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                                        >
                                            + Novo Cliente
                                        </button>
                                    </div>
                                    <select
                                        id="cliente_id"
                                        value={data.cliente_id}
                                        onChange={(e) => setData('cliente_id', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                        <option value="">Selecione um cliente...</option>
                                        {clientes.map((cliente) => (
                                            <option key={cliente.id} value={cliente.id}>
                                                {cliente.nome} {cliente.telefone ? `(${cliente.telefone})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <InputLabel htmlFor="observacoes" value="Observações (opcional)" />
                                    <textarea
                                        id="observacoes"
                                        value={data.observacoes}
                                        onChange={(e) => setData('observacoes', e.target.value)}
                                        rows={2}
                                        className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </div>

                                <InputError message={errors.items} className="mt-2" />

                                <PrimaryButton
                                    type="submit"
                                    disabled={processing || cart.length === 0}
                                    className="w-full justify-center"
                                >
                                    Finalizar Venda
                                </PrimaryButton>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {/* New Cliente Modal */}
            <Modal show={showClienteModal} onClose={() => setShowClienteModal(false)}>
                <form onSubmit={submitNewCliente} className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                        Novo Cliente
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <InputLabel htmlFor="cliente_nome" value="Nome *" />
                            <TextInput
                                id="cliente_nome"
                                type="text"
                                value={clienteForm.data.nome}
                                onChange={(e) => clienteForm.setData('nome', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={clienteForm.errors.nome} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="cliente_telefone" value="Telefone" />
                            <TextInput
                                id="cliente_telefone"
                                type="text"
                                value={clienteForm.data.telefone}
                                onChange={(e) => clienteForm.setData('telefone', e.target.value)}
                                className="mt-1 block w-full"
                                placeholder="(00) 00000-0000"
                            />
                            <InputError message={clienteForm.errors.telefone} className="mt-2" />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={() => setShowClienteModal(false)}>
                            Cancelar
                        </SecondaryButton>
                        <PrimaryButton type="submit" disabled={clienteForm.processing}>
                            Criar Cliente
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
