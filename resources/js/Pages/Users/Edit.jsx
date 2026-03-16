import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

export default function Edit({ user, availableRoles }) {
    const { auth } = usePage().props;

    const { data, setData, put, processing, errors } = useForm({
        nome: user.nome,
        email: user.email,
        password: '',
        password_confirmation: '',
        role: user.role,
        active: user.active,
    });

    const getRoleName = (role) => {
        const roles = {
            admin: 'Administrador',
            gestor_de_estoque: 'Gestor de Estoque',
        };
        return roles[role] || role;
    };

    const submit = (e) => {
        e.preventDefault();
        put(route('users.update', user.id));
    };

    const isMasterAdmin = user.is_master_admin;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Editar Usuário: {user.nome}
                </h2>
            }
        >
            <Head title={`Editar Usuário: ${user.nome}`} />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            {isMasterAdmin && (
                                <div className="mb-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                                    <p className="text-purple-800 dark:text-purple-200 font-medium">
                                        Administrador Principal
                                    </p>
                                    <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">
                                        O cargo do administrador principal não pode ser alterado.
                                    </p>
                                </div>
                            )}

                            <form onSubmit={submit} className="space-y-6">
                                <div>
                                    <InputLabel htmlFor="nome" value="Nome" />
                                    <TextInput
                                        id="nome"
                                        name="nome"
                                        value={data.nome}
                                        className="mt-1 block w-full"
                                        autoComplete="name"
                                        onChange={(e) => setData('nome', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.nome} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="email" value="E-mail" />
                                    <TextInput
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={data.email}
                                        className="mt-1 block w-full"
                                        autoComplete="username"
                                        onChange={(e) => setData('email', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.email} className="mt-2" />
                                </div>

                                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                        Deixe em branco para manter a senha atual
                                    </p>
                                    
                                    <div className="space-y-4">
                                        <div>
                                            <InputLabel htmlFor="password" value="Nova Senha" />
                                            <TextInput
                                                id="password"
                                                type="password"
                                                name="password"
                                                value={data.password}
                                                className="mt-1 block w-full"
                                                autoComplete="new-password"
                                                onChange={(e) => setData('password', e.target.value)}
                                            />
                                            <InputError message={errors.password} className="mt-2" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="password_confirmation" value="Confirmar Nova Senha" />
                                            <TextInput
                                                id="password_confirmation"
                                                type="password"
                                                name="password_confirmation"
                                                value={data.password_confirmation}
                                                className="mt-1 block w-full"
                                                autoComplete="new-password"
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                            />
                                            <InputError message={errors.password_confirmation} className="mt-2" />
                                        </div>
                                    </div>
                                </div>

                                {!isMasterAdmin && (
                                    <>
                                        <div>
                                            <InputLabel htmlFor="role" value="Cargo" />
                                            <select
                                                id="role"
                                                className="mt-1 block w-full border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                value={data.role}
                                                onChange={(e) => setData('role', e.target.value)}
                                                required
                                            >
                                                {availableRoles.map((role) => (
                                                    <option key={role} value={role}>
                                                        {getRoleName(role)}
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError message={errors.role} className="mt-2" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="active" value="Status" />
                                            <select
                                                id="active"
                                                className="mt-1 block w-full border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                value={data.active ? '1' : '0'}
                                                onChange={(e) => setData('active', e.target.value === '1')}
                                                required
                                            >
                                                <option value="1">Ativo</option>
                                                <option value="0">Inativo</option>
                                            </select>
                                            <InputError message={errors.active} className="mt-2" />
                                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                                Usuários inativos não podem acessar o sistema.
                                            </p>
                                        </div>
                                    </>
                                )}

                                <div className="flex items-center justify-end gap-4">
                                    <Link
                                        href={route('users.index')}
                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                                    >
                                        Cancelar
                                    </Link>
                                    <PrimaryButton disabled={processing}>
                                        Salvar Alterações
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
