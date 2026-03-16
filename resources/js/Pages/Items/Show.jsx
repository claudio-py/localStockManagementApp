import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Show({ item }) {
    const formatCurrency = (value) => {
        if (!value) return '-';
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                        Detalhes do Item
                    </h2>
                    <Link
                        href={route('items.edit', item.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
                    >
                        Editar
                    </Link>
                </div>
            }
        >
            <Head title={item.nome} />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    {item.imagem ? (
                                        <img
                                            src={`/storage/${item.imagem}`}
                                            alt={item.nome}
                                            className="w-full max-w-md h-64 object-cover rounded-lg"
                                        />
                                    ) : (
                                        <div className="w-full max-w-md h-64 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                                            <span className="text-gray-500 dark:text-gray-400">Sem imagem</span>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{item.nome}</h3>
                                    </div>

                                    <div>
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Descrição</span>
                                        <p className="text-gray-900 dark:text-gray-100">{item.descricao || '-'}</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Valor</span>
                                            <p className="text-gray-900 dark:text-gray-100 text-lg font-semibold">{formatCurrency(item.valor)}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Estoque</span>
                                            <p className="text-gray-900 dark:text-gray-100 text-lg font-semibold">{item.estoque}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Marca</span>
                                        <p className="text-gray-900 dark:text-gray-100">{item.marca?.nome || '-'}</p>
                                    </div>

                                    <div>
                                        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Categorias</span>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {item.categorias?.length > 0 ? (
                                                item.categorias.map((categoria) => (
                                                    <span
                                                        key={categoria.id}
                                                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200"
                                                    >
                                                        {categoria.nome}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-gray-500 dark:text-gray-400">-</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium text-gray-500 dark:text-gray-400">Criado por</span>
                                        <p className="text-gray-900 dark:text-gray-100">{item.created_by?.nome || '-'}</p>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-500 dark:text-gray-400">Criado em</span>
                                        <p className="text-gray-900 dark:text-gray-100">{formatDate(item.created_at)}</p>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-500 dark:text-gray-400">Atualizado por</span>
                                        <p className="text-gray-900 dark:text-gray-100">{item.updated_by?.nome || '-'}</p>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-500 dark:text-gray-400">Atualizado em</span>
                                        <p className="text-gray-900 dark:text-gray-100">{formatDate(item.updated_at)}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6">
                                <Link
                                    href={route('items.index')}
                                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300"
                                >
                                    ← Voltar para lista
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
