import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { Head, useForm, Link } from '@inertiajs/react';
import { useState, useRef } from 'react';

export default function Import({ preview = null, fileName = null }) {
    const fileInputRef = useRef(null);
    const [dragActive, setDragActive] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        file: null,
    });

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (isValidFile(file)) {
                setData('file', file);
            }
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setData('file', e.target.files[0]);
        }
    };

    const isValidFile = (file) => {
        const validTypes = [
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-excel',
        ];
        return validTypes.includes(file.type) || file.name.endsWith('.xlsx') || file.name.endsWith('.xls');
    };

    const submitPreview = (e) => {
        e.preventDefault();
        post(route('items.import.preview'));
    };

    const submitImport = (e) => {
        e.preventDefault();
        post(route('items.import.store'));
    };

    const formatCurrency = (value) => {
        if (value === null || value === undefined) return '-';
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-4">
                    <Link
                        href={route('items.index')}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                        Importar Itens
                    </h2>
                </div>
            }
        >
            <Head title="Importar Itens" />

            <div className="py-12">
                <div className="mx-auto max-w-4xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg dark:bg-gray-800">
                        <div className="p-6 text-gray-900 dark:text-gray-100">
                            
                            {/* Instructions */}
                            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                                    Instruções de Importação
                                </h3>
                                <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                                    <li>• Baixe o modelo de planilha clicando no botão abaixo</li>
                                    <li>• Preencha os dados dos itens seguindo o formato do modelo</li>
                                    <li>• Colunas obrigatórias: <strong>nome</strong> e <strong>estoque</strong></li>
                                    <li>• Marcas e categorias devem existir no sistema (serão ignoradas se não encontradas)</li>
                                    <li>• Múltiplas categorias devem ser separadas por vírgula</li>
                                    <li>• <strong>Itens existentes:</strong> se o nome já existir, o estoque será somado ao atual</li>
                                    <li>• Todos os textos serão convertidos para MAIÚSCULAS automaticamente</li>
                                </ul>
                                <div className="mt-3">
                                    <a
                                        href={route('items.import.template')}
                                        className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 focus:bg-blue-700 active:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition ease-in-out duration-150"
                                    >
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                        </svg>
                                        Baixar Modelo
                                    </a>
                                </div>
                            </div>

                            {/* File Upload Form */}
                            {!preview && (
                                <form onSubmit={submitPreview}>
                                    <div
                                        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                                            dragActive 
                                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
                                                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                                        }`}
                                        onDragEnter={handleDrag}
                                        onDragLeave={handleDrag}
                                        onDragOver={handleDrag}
                                        onDrop={handleDrop}
                                    >
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept=".xlsx,.xls"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                        
                                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>

                                        {data.file ? (
                                            <div className="mt-4">
                                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                    {data.file.name}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                    {(data.file.size / 1024).toFixed(2)} KB
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => setData('file', null)}
                                                    className="mt-2 text-sm text-red-600 hover:text-red-800 dark:text-red-400"
                                                >
                                                    Remover arquivo
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="mt-4">
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    Arraste e solte seu arquivo Excel aqui, ou
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                                                >
                                                    clique para selecionar
                                                </button>
                                                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                                                    Formatos aceitos: .xlsx, .xls (máx. 10MB)
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <InputError message={errors.file} className="mt-2" />

                                    <div className="mt-6 flex justify-end">
                                        <PrimaryButton disabled={!data.file || processing}>
                                            {processing ? 'Processando...' : 'Visualizar Dados'}
                                        </PrimaryButton>
                                    </div>
                                </form>
                            )}

                            {/* Preview Table */}
                            {preview && (
                                <div>
                                    <div className="mb-4 flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-medium">Pré-visualização: {fileName}</h3>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                                {preview.new_count > 0 && (
                                                    <span className="text-green-600 dark:text-green-400 font-medium">
                                                        {preview.new_count} novo(s)
                                                    </span>
                                                )}
                                                {preview.new_count > 0 && preview.update_count > 0 && ' • '}
                                                {preview.update_count > 0 && (
                                                    <span className="text-yellow-600 dark:text-yellow-400 font-medium">
                                                        {preview.update_count} atualização(ões) de estoque
                                                    </span>
                                                )}
                                                {preview.invalid_count > 0 && (
                                                    <>
                                                        {' • '}
                                                        <span className="text-red-600 dark:text-red-400 font-medium">
                                                            {preview.invalid_count} com erro(s)
                                                        </span>
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                        <Link
                                            href={route('items.import')}
                                            className="text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                                        >
                                            Selecionar outro arquivo
                                        </Link>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                            <thead className="bg-gray-50 dark:bg-gray-700">
                                                <tr>
                                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        #
                                                    </th>
                                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Ação
                                                    </th>
                                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Nome
                                                    </th>
                                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Valor
                                                    </th>
                                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Estoque
                                                    </th>
                                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Marca
                                                    </th>
                                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Categorias
                                                    </th>
                                                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Observações
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                                {preview.rows.map((row, index) => (
                                                    <tr key={index} className={!row.valid ? 'bg-red-50 dark:bg-red-900/10' : row.exists ? 'bg-yellow-50 dark:bg-yellow-900/10' : ''}>
                                                        <td className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                                                            {row.row}
                                                        </td>
                                                        <td className="px-3 py-2">
                                                            {!row.valid ? (
                                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100">
                                                                    Erro
                                                                </span>
                                                            ) : row.exists ? (
                                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100">
                                                                    + Estoque
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100">
                                                                    Novo
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-3 py-2 text-sm text-gray-900 dark:text-gray-100">
                                                            {row.data.nome || '-'}
                                                        </td>
                                                        <td className="px-3 py-2 text-sm text-gray-900 dark:text-gray-100">
                                                            {formatCurrency(row.data.valor)}
                                                        </td>
                                                        <td className="px-3 py-2 text-sm text-gray-900 dark:text-gray-100">
                                                            {row.exists ? (
                                                                <span title={`Estoque atual: ${row.current_stock}`}>
                                                                    {row.current_stock} + {row.data.estoque} = <strong>{row.current_stock + row.data.estoque}</strong>
                                                                </span>
                                                            ) : (
                                                                row.data.estoque ?? '-'
                                                            )}
                                                        </td>
                                                        <td className="px-3 py-2 text-sm text-gray-900 dark:text-gray-100">
                                                            {row.data.marca_id ? (
                                                                <span className="text-green-600 dark:text-green-400">
                                                                    {row.data.marca_nome}
                                                                </span>
                                                            ) : row.data.marca_nome ? (
                                                                <span className="text-yellow-600 dark:text-yellow-400" title="Marca não encontrada">
                                                                    {row.data.marca_nome} ⚠
                                                                </span>
                                                            ) : '-'}
                                                        </td>
                                                        <td className="px-3 py-2 text-sm text-gray-900 dark:text-gray-100">
                                                            {row.data.categorias_ids?.length > 0 ? (
                                                                <span className="text-green-600 dark:text-green-400">
                                                                    {row.data.categorias_ids.length} cat.
                                                                </span>
                                                            ) : row.data.categorias_nomes ? (
                                                                <span className="text-yellow-600 dark:text-yellow-400" title="Algumas categorias não encontradas">
                                                                    {row.data.categorias_nomes} ⚠
                                                                </span>
                                                            ) : '-'}
                                                        </td>
                                                        <td className="px-3 py-2 text-sm">
                                                            {row.errors.length > 0 && (
                                                                <ul className="text-red-600 dark:text-red-400 text-xs">
                                                                    {row.errors.map((err, i) => (
                                                                        <li key={i}>• {err}</li>
                                                                    ))}
                                                                </ul>
                                                            )}
                                                            {row.warnings.length > 0 && (
                                                                <ul className="text-yellow-600 dark:text-yellow-400 text-xs">
                                                                    {row.warnings.map((warn, i) => (
                                                                        <li key={i}>• {warn}</li>
                                                                    ))}
                                                                </ul>
                                                            )}
                                                            {row.exists && row.valid && (
                                                                <span className="text-yellow-600 dark:text-yellow-400 text-xs">
                                                                    • Item já existe, estoque será somado
                                                                </span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    <form onSubmit={submitImport} className="mt-6 flex justify-end gap-3">
                                        <Link href={route('items.import')}>
                                            <SecondaryButton type="button">
                                                Cancelar
                                            </SecondaryButton>
                                        </Link>
                                        <PrimaryButton disabled={preview.valid_count === 0 || processing}>
                                            {processing ? 'Importando...' : `Importar ${preview.valid_count} Item(ns)`}
                                        </PrimaryButton>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
