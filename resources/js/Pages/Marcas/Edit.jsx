import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ marca, categorias }) {
    const { data, setData, patch, processing, errors } = useForm({
        nome: marca.nome,
        categorias: marca.categorias?.map(c => c.id) || [],
    });

    const handleCategoriaChange = (id) => {
        const newCategorias = data.categorias.includes(id)
            ? data.categorias.filter(c => c !== id)
            : [...data.categorias, id];
        setData('categorias', newCategorias);
    };

    const submit = (e) => {
        e.preventDefault();
        patch(route('marcas.update', marca.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Editar Marca
                </h2>
            }
        >
            <Head title="Editar Marca" />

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

                                <div className="mt-4">
                                    <InputLabel value="Categorias" />
                                    <div className="mt-2 space-y-2 max-h-48 overflow-y-auto border dark:border-gray-600 rounded p-3 bg-gray-50 dark:bg-gray-700">
                                        {categorias.length === 0 ? (
                                            <p className="text-gray-500 dark:text-gray-400 text-sm">Nenhuma categoria disponível.</p>
                                        ) : (
                                            categorias.map((categoria) => (
                                                <label key={categoria.id} className="flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={data.categorias.includes(categoria.id)}
                                                        onChange={() => handleCategoriaChange(categoria.id)}
                                                        className="rounded border-gray-300 dark:border-gray-600 text-indigo-600 shadow-sm focus:ring-indigo-500 dark:bg-gray-600"
                                                    />
                                                    <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">{categoria.nome}</span>
                                                </label>
                                            ))
                                        )}
                                    </div>
                                    <InputError message={errors.categorias} className="mt-2" />
                                </div>

                                <div className="mt-6 flex items-center gap-4">
                                    <PrimaryButton disabled={processing}>
                                        Salvar
                                    </PrimaryButton>
                                    <Link
                                        href={route('marcas.index')}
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
