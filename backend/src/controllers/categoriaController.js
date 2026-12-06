
const categoriaModel = require("../models/categoriaModel");

// Campos permitidos.
const camposPermitidos = [
    "nome",
    "descricao"
];

// Valida o ID.
const validarId = (id) => {
    if (
        id === null ||
        id === undefined ||
        String(id).trim() === ""
    ) {
        return false;
    }

    const numero = Number(id);

    return Number.isSafeInteger(numero) && numero > 0;
};

// Verifica se os dados recebidos são um objeto válido.
const validarObjeto = (dados) => {
    return (
        dados &&
        typeof dados === "object" &&
        !Array.isArray(dados)
    );
};

// Verifica se existem campos não permitidos.
const possuiCampoNaoPermitido = (dados) => {
    return Object.keys(dados).some(
        campo => !camposPermitidos.includes(campo)
    );
};

// Valida os dados da categoria.
const validarDadosCategoria = (dados) => {
    if (!validarObjeto(dados)) {
        return false;
    }

    const { nome, descricao } = dados;

    if (
        typeof nome !== "string" ||
        !nome.trim() ||
        nome.trim().length > 100
    ) {
        return false;
    }

    if (
        descricao !== undefined &&
        descricao !== null &&
        typeof descricao !== "string"
    ) {
        return false;
    }

    return true;
};

// Organiza os dados antes de enviar ao Model.
const normalizarDadosCategoria = (dados) => ({
    nome: dados.nome.trim(),
    descricao: dados.descricao?.trim() || null
});

// Trata erros do banco de dados.
const tratarErro = (erro, res, operacao) => {
    console.error(`Erro ao ${operacao} categoria:`, erro.message);

    if (
        erro.code === "ER_ROW_IS_REFERENCED_2" ||
        erro.code === "ER_ROW_IS_REFERENCED"
    ) {
        return res.status(409).json({
            mensagem: "Não é possível excluir esta categoria porque existem produtos vinculados a ela."
        });
    }

    return res.status(500).json({
        mensagem: `Erro interno ao ${operacao} categoria.`
    });
};

// Lista todas as categorias.
const listarCategorias = async (req, res) => {
    try {
        const categorias = await categoriaModel.listarCategorias();

        return res.status(200).json(categorias);
    } catch (erro) {
        return tratarErro(erro, res, "listar");
    }
};

// Busca uma categoria pelo ID.
const buscarCategoriaPorId = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "O ID da categoria é inválido."
            });
        }

        const categoria = await categoriaModel.buscarCategoriaPorId(
            Number(id)
        );

        if (!categoria) {
            return res.status(404).json({
                mensagem: "Categoria não encontrada."
            });
        }

        return res.status(200).json(categoria);
    } catch (erro) {
        return tratarErro(erro, res, "buscar");
    }
};

// Cadastra uma nova categoria.
const cadastrarCategoria = async (req, res) => {
    try {
        if (
            !validarDadosCategoria(req.body) ||
            possuiCampoNaoPermitido(req.body)
        ) {
            return res.status(400).json({
                mensagem: "Informe um nome válido e confira os dados enviados."
            });
        }

        const dados = normalizarDadosCategoria(req.body);

        const categoria = await categoriaModel.cadastrarCategoria(
            dados.nome,
            dados.descricao
        );

        return res.status(201).json({
            mensagem: "Categoria cadastrada com sucesso!",
            categoria
        });
    } catch (erro) {
        return tratarErro(erro, res, "cadastrar");
    }
};

// Atualiza uma categoria completamente.
const atualizarCategoria = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "O ID da categoria é inválido."
            });
        }

        if (
            !validarDadosCategoria(req.body) ||
            possuiCampoNaoPermitido(req.body)
        ) {
            return res.status(400).json({
                mensagem: "Informe um nome válido e confira os dados enviados."
            });
        }

        const dados = normalizarDadosCategoria(req.body);

        const resultado = await categoriaModel.atualizarCategoria(
            Number(id),
            dados.nome,
            dados.descricao
        );

        if (!resultado.existe) {
            return res.status(404).json({
                mensagem: "Categoria não encontrada."
            });
        }

        return res.status(200).json({
            mensagem: "Categoria atualizada com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "atualizar");
    }
};

// Atualiza parcialmente uma categoria.
const atualizarParcialmenteCategoria = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "O ID da categoria é inválido."
            });
        }

        if (!validarObjeto(req.body)) {
            return res.status(400).json({
                mensagem: "Envie os dados da categoria em um objeto válido."
            });
        }

        const camposEnviados = Object.keys(req.body);

        if (camposEnviados.length === 0) {
            return res.status(400).json({
                mensagem: "Informe pelo menos um campo para atualizar."
            });
        }

        if (possuiCampoNaoPermitido(req.body)) {
            return res.status(400).json({
                mensagem: "Um ou mais campos enviados não são permitidos."
            });
        }

        const categoriaAtual = await categoriaModel.buscarCategoriaPorId(
            Number(id)
        );

        if (!categoriaAtual) {
            return res.status(404).json({
                mensagem: "Categoria não encontrada."
            });
        }

        // Combina os dados atuais com os novos dados recebidos.
        const categoriaAtualizada = {
            ...categoriaAtual,
            ...req.body
        };

        if (!validarDadosCategoria(categoriaAtualizada)) {
            return res.status(400).json({
                mensagem: "Os dados da categoria são inválidos."
            });
        }

        const dados = {};

        for (const campo of camposEnviados) {
            if (campo === "nome") {
                dados[campo] = req.body[campo].trim();
            } else {
                dados[campo] = req.body[campo]?.trim() || null;
            }
        }

        await categoriaModel.atualizarParcialmenteCategoria(
            Number(id),
            dados
        );

        return res.status(200).json({
            mensagem: "Categoria atualizada parcialmente com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "atualizar parcialmente");
    }
};

// Exclui uma categoria.
const excluirCategoria = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "O ID da categoria é inválido."
            });
        }

        const resultado = await categoriaModel.excluirCategoria(
            Number(id)
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Categoria não encontrada."
            });
        }

        return res.status(200).json({
            mensagem: "Categoria excluída com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "excluir");
    }
};

// Exporta as funções do Controller.
module.exports = {
    listarCategorias,
    buscarCategoriaPorId,
    cadastrarCategoria,
    atualizarCategoria,
    atualizarParcialmenteCategoria,
    excluirCategoria
};