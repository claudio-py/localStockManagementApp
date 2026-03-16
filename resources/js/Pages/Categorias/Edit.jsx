import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ categoria }) {
    const { data, setData, patch, processing, errors } = useForm({
        nome: categoria.nome,
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route('categorias.update', categoria.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Editar Categoria
                </h2>
            }
        >
            <Head title="Editar Categoria" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            <form onSubmit={submit} className="max-w-xl">
                                <div>
                                    <InputLabel htmlFor="nome" value="Nome" />
                                    <TextInput
                                        id="nome"
                                        type="text"
                                        className="mt-1 block w-full"
                                        value={data.nome}
                                        onChange={(e) => setData('nome', e.target.value)}
                                        required
                                        autoFocus
                                    />
                                    <InputError message={errors.nome} className="mt-2" />
                                </div>

                                <div className="mt-6 flex items-center gap-4">
                                    <PrimaryButton disabled={processing}>
                                        Salvar
                                    </PrimaryButton>
                                    <Link
                                        href={route('categorias.index')}
                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                                    >
                                        Cancelar
                                    </Link>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
