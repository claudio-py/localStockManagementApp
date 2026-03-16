import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';

export default function Index({ users }) {
    const { auth } = usePage().props;

    const getRoleName = (user) => {
        if (user.is_master_admin) return 'Admin Principal';
        const roles = {
            admin: 'Administrador',
            gestor_de_estoque: 'Gestor de Estoque',
        };
        return roles[user.role] || user.role;
    };

    const getRoleColor = (user) => {
        if (user.is_master_admin) return 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200';
        const colors = {
            admin: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
            gestor_de_estoque: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
        };
        return colors[user.role] || 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    };

    const canEditUser = (user) => {
        // Cannot edit yourself
        if (user.id === auth.user.id) return false;
        // Master admin can edit anyone
        if (auth.user.is_master_admin) return !user.is_master_admin;
        // Admin can only edit gestores
        if (auth.user.role === 'admin') {
            return user.role === 'gestor_de_estoque';
        }
        return false;
    };

    const canToggleStatus = (user) => {
        // Cannot toggle yourself or master admin
        if (user.id === auth.user.id || user.is_master_admin) return false;
        // Master admin can toggle anyone
        if (auth.user.is_master_admin) return true;
        // Admin can only toggle gestores
        return auth.user.role === 'admin' && user.role === 'gestor_de_estoque';
    };

    const canDeleteUser = (user) => {
        // Cannot delete yourself or master admin
        if (user.id === auth.user.id || user.is_master_admin) return false;
        // Only master admin can delete
        return auth.user.is_master_admin;
    };

    const handleToggleStatus = (user) => {
        if (confirm(`Deseja ${user.active ? 'desativar' : 'ativar'} o usuário ${user.nome}?`)) {
            router.post(route('users.toggle-status', user.id));
        }
    };

    const handleDeleteUser = (user) => {
        if (confirm(`Deseja excluir permanentemente o usuário ${user.nome}?`)) {
            router.delete(route('users.destroy', user.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                        Usuários do Sistema
                    </h2>
                    {auth.user.is_admin && (
                        <Link
                            href={route('users.create')}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
                        >
                            Novo Usuário
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Usuários" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                                Total: {users.length} usuários
                            </h3>
                            {users.length === 0 ? (
                                <p className="text-gray-500 dark:text-gray-400">Nenhum usuário cadastrado.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-gray-50 dark:bg-gray-700">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Nome
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Email
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Cargo
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                    Ações
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                            {users.map((user) => (
                                                <tr key={user.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                                                        {user.nome}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                        {user.email}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user)}`}>
                                                            {getRoleName(user)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                            user.active 
                                                                ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' 
                                                                : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                                                        }`}>
                                                            {user.active ? 'Ativo' : 'Inativo'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                        {canEditUser(user) && (
                                                            <Link
                                                                href={route('users.edit', user.id)}
                                                                className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300"
                                                            >
                                                                Editar
                                                            </Link>
                                                        )}
                                                        {canToggleStatus(user) && (
                                                            <button
                                                                onClick={() => handleToggleStatus(user)}
                                                                className={user.active 
                                                                    ? 'text-yellow-600 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300'
                                                                    : 'text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300'
                                                                }
                                                            >
                                                                {user.active ? 'Desativar' : 'Ativar'}
                                                            </button>
                                                        )}
                                                        {canDeleteUser(user) && (
                                                            <button
                                                                onClick={() => handleDeleteUser(user)}
                                                                className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                                                            >
                                                                Excluir
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
