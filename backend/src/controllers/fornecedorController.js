// Importa as funções do Model de fornecedores.
const fornecedorModel = require("../models/fornecedorModel");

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

// Valida os dados do fornecedor.
const validarDadosFornecedor = (dados) => {
    if (
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {
        return false;
    }

    const { nome, telefone, endereco_local } = dados;

    if (
        typeof nome !== "string" ||
        !nome.trim() ||
        nome.trim().length > 100
    ) {
        return false;
    }

    if (
        telefone !== undefined &&
        telefone !== null &&
        (
            typeof telefone !== "string" ||
            telefone.trim().length > 20
        )
    ) {
        return false;
    }

    if (
        endereco_local !== undefined &&
        endereco_local !== null &&
        (
            typeof endereco_local !== "string" ||
            endereco_local.trim().length > 200
        )
    ) {
        return false;
    }

    return true;
};

// Organiza os dados antes de enviar ao Model.
const normalizarDadosFornecedor = (dados) => ({
    nome: dados.nome.trim(),
    telefone: dados.telefone?.trim() || null,
    endereco_local: dados.endereco_local?.trim() || null
});

// Trata erros do banco de dados.
const tratarErro = (erro, res, operacao) => {
    console.error(`Erro ao ${operacao} fornecedor:`, erro.message);

    if (
        erro.code === "ER_ROW_IS_REFERENCED_2" ||
        erro.code === "ER_ROW_IS_REFERENCED"
    ) {
        return res.status(409).json({
            mensagem: "Não é possível excluir este fornecedor porque existem produtos vinculados a ele."
        });
    }

    return res.status(500).json({
        mensagem: `Erro interno ao ${operacao} fornecedor.`
    });
};

// Lista todos os fornecedores.
const listarFornecedores = async (req, res) => {
    try {
        const fornecedores = await fornecedorModel.listarFornecedores();

        return res.status(200).json(fornecedores);
    } catch (erro) {
        return tratarErro(erro, res, "listar");
    }
};

// Busca um fornecedor pelo ID.
const buscarFornecedorPorId = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID do fornecedor inválido."
            });
        }

        const fornecedor = await fornecedorModel.buscarFornecedorPorId(
            Number(id)
        );

        if (!fornecedor) {
            return res.status(404).json({
                mensagem: "Fornecedor não encontrado."
            });
        }

        return res.status(200).json(fornecedor);
    } catch (erro) {
        return tratarErro(erro, res, "buscar");
    }
};

// Cadastra um novo fornecedor.
const cadastrarFornecedor = async (req, res) => {
    try {
        if (!validarDadosFornecedor(req.body)) {
            return res.status(400).json({
                mensagem: "Informe um nome válido e confira os limites de caracteres do telefone e endereço."
            });
        }

        const dados = normalizarDadosFornecedor(req.body);

        const fornecedor = await fornecedorModel.cadastrarFornecedor(
            dados.nome,
            dados.telefone,
            dados.endereco_local
        );

        return res.status(201).json({
            mensagem: "Fornecedor cadastrado com sucesso!",
            fornecedor
        });
    } catch (erro) {
        return tratarErro(erro, res, "cadastrar");
    }
};

// Atualiza um fornecedor completamente.
const atualizarFornecedor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID do fornecedor inválido."
            });
        }

        if (!validarDadosFornecedor(req.body)) {
            return res.status(400).json({
                mensagem: "Informe um nome válido e confira os limites de caracteres do telefone e endereço."
            });
        }

        const dados = normalizarDadosFornecedor(req.body);

        const resultado = await fornecedorModel.atualizarFornecedor(
            Number(id),
            dados.nome,
            dados.telefone,
            dados.endereco_local
        );

        if (!resultado.existe) {
            return res.status(404).json({
                mensagem: "Fornecedor não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Fornecedor atualizado com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "atualizar");
    }
};

// Atualiza parcialmente um fornecedor.
const atualizarParcialmenteFornecedor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID do fornecedor inválido."
            });
        }

        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body)
        ) {
            return res.status(400).json({
                mensagem: "Envie os dados do fornecedor em um objeto válido."
            });
        }

        const camposPermitidos = [
            "nome",
            "telefone",
            "endereco_local"
        ];

        const camposEnviados = Object.keys(req.body);

        if (camposEnviados.length === 0) {
            return res.status(400).json({
                mensagem: "Informe pelo menos um campo para atualizar."
            });
        }

        const campoInvalido = camposEnviados.some(
            campo => !camposPermitidos.includes(campo)
        );

        if (campoInvalido) {
            return res.status(400).json({
                mensagem: "Um ou mais campos enviados não são permitidos."
            });
        }

        const fornecedorAtual = await fornecedorModel.buscarFornecedorPorId(
            Number(id)
        );

        if (!fornecedorAtual) {
            return res.status(404).json({
                mensagem: "Fornecedor não encontrado."
            });
        }

        const fornecedorAtualizado = {
            ...fornecedorAtual,
            ...req.body
        };

        if (!validarDadosFornecedor(fornecedorAtualizado)) {
            return res.status(400).json({
                mensagem: "Os dados do fornecedor são inválidos. Confira o nome, telefone e endereço."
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

        await fornecedorModel.atualizarParcialmenteFornecedor(
            Number(id),
            dados
        );

        return res.status(200).json({
            mensagem: "Fornecedor atualizado parcialmente com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "atualizar parcialmente");
    }
};

// Exclui um fornecedor.
const excluirFornecedor = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID do fornecedor inválido."
            });
        }

        const resultado = await fornecedorModel.excluirFornecedor(
            Number(id)
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Fornecedor não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Fornecedor excluído com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "excluir");
    }
};

// Exporta as funções do Controller.
module.exports = {
    listarFornecedores,
    buscarFornecedorPorId,
    cadastrarFornecedor,
    atualizarFornecedor,
    atualizarParcialmenteFornecedor,
    excluirFornecedor
};