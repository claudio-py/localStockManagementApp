import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Show({ log }) {
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    const getActionTypeColor = (type) => {
        const colors = {
            login: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
            logout: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
            create: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
            update: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
            delete: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200',
        };
        return colors[type] || 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Detalhes do Log
                </h2>
            }
        >
            <Head title="Detalhes do Log" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">ID</span>
                                    <p className="text-gray-900 dark:text-gray-100">{log.id}</p>
                                </div>
                                <div>
                                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Data/Hora</span>
                                    <p className="text-gray-900 dark:text-gray-100">{formatDate(log.action_timestamp)}</p>
                                </div>
                                <div>
                                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Usuário</span>
                                    <p className="text-gray-900 dark:text-gray-100">{log.user?.nome || '-'}</p>
                                </div>
                                <div>
                                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Tipo de Ação</span>
                                    <p>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getActionTypeColor(log.action_type)}`}>
                                            {log.action_type}
                                        </span>
                                    </p>
                                </div>
                                <div>
                                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Tabela Afetada</span>
                                    <p className="text-gray-900 dark:text-gray-100">{log.action_table || '-'}</p>
                                </div>
                            </div>

                            <div>
                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Dados da Ação</span>
                                <div className="mt-2 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg overflow-x-auto border dark:border-gray-700">
                                    <pre className="text-sm text-gray-800 dark:text-gray-200">
                                        {log.action_data 
                                            ? JSON.stringify(log.action_data, null, 2) 
                                            : 'Nenhum dado registrado'}
                                    </pre>
                                </div>
                            </div>

                            <div className="mt-6">
                                <Link
                                    href={route('admin.logs.index')}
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
