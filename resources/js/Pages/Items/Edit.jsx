import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ item, marcas, categorias }) {
    const { data, setData, post, processing, errors } = useForm({
        nome: item.nome,
        descricao: item.descricao || '',
        imagem: null,
        valor: item.valor || '',
        estoque: item.estoque,
        marca_id: item.marca_id || '',
        categorias: item.categorias?.map(c => c.id) || [],
        _method: 'PATCH',
    });

    const handleCategoriaChange = (id) => {
        const newCategorias = data.categorias.includes(id)
            ? data.categorias.filter(c => c !== id)
            : [...data.categorias, id];
        setData('categorias', newCategorias);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('items.update', item.id), {
            forceFormData: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Editar Item
                </h2>
            }
        >
            <Head title="Editar Item" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            <form onSubmit={submit} className="max-w-xl">
                                <div>
                                    <InputLabel htmlFor="nome" value="Nome *" />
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
                                    <InputLabel htmlFor="descricao" value="Descrição" />
                                    <textarea
                                        id="descricao"
                                        className="mt-1 block w-full border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        rows="3"
                                        value={data.descricao}
                                        onChange={(e) => setData('descricao', e.target.value)}
                                    />
                                    <InputError message={errors.descricao} className="mt-2" />
                                </div>

                                <div className="mt-4">
                                    <InputLabel htmlFor="imagem" value="Imagem" />
                                    {item.imagem && (
                                        <div className="mt-2 mb-2">
                                            <img
                                                src={`/storage/${item.imagem}`}
                                                alt={item.nome}
                                                className="h-24 w-24 object-cover rounded"
                                            />
                                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Imagem atual</p>
                                        </div>
                                    )}
                                    <input
                                        id="imagem"
                                        type="file"
                                        accept="image/*"
                                        className="mt-1 block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-900 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-800"
                                        onChange={(e) => setData('imagem', e.target.files[0])}
                                    />
                                    <InputError message={errors.imagem} className="mt-2" />
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel htmlFor="valor" value="Valor (R$)" />
                                        <TextInput
                                            id="valor"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            className="mt-1 block w-full"
                                            value={data.valor}
                                            onChange={(e) => setData('valor', e.target.value)}
                                        />
                                        <InputError message={errors.valor} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="estoque" value="Estoque *" />
                                        <TextInput
                                            id="estoque"
                                            type="number"
                                            min="0"
                                            className="mt-1 block w-full"
                                            value={data.estoque}
                                            onChange={(e) => setData('estoque', parseInt(e.target.value) || 0)}
                                            required
                                        />
                                        <InputError message={errors.estoque} className="mt-2" />
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <InputLabel htmlFor="marca_id" value="Marca" />
                                    <select
                                        id="marca_id"
                                        className="mt-1 block w-full border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={data.marca_id}
                                        onChange={(e) => setData('marca_id', e.target.value)}
                                    >
                                        <option value="">Selecione uma marca</option>
                                        {marcas.map((marca) => (
                                            <option key={marca.id} value={marca.id}>
                                                {marca.nome}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.marca_id} className="mt-2" />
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
                                        href={route('items.index')}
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
