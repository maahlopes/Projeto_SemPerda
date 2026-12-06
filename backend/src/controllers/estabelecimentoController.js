const estabelecimentoModel = require("../models/estabelecimentoModel");

// Campos permitidos.
const camposPermitidos = [
    "nome",
    "endereco",
    "telefone"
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

// Valida os dados do estabelecimento.
const validarDadosEstabelecimento = (dados) => {
    if (!validarObjeto(dados)) {
        return false;
    }

    const { nome, endereco, telefone } = dados;

    if (
        typeof nome !== "string" ||
        !nome.trim() ||
        nome.trim().length > 100
    ) {
        return false;
    }

    if (
        endereco !== undefined &&
        endereco !== null &&
        (
            typeof endereco !== "string" ||
            endereco.length > 200
        )
    ) {
        return false;
    }

    if (
        telefone !== undefined &&
        telefone !== null &&
        (
            typeof telefone !== "string" ||
            telefone.length > 20
        )
    ) {
        return false;
    }

    return true;
};

// Organiza os dados antes de enviar ao Model.
const normalizarDadosEstabelecimento = (dados) => ({
    nome: dados.nome.trim(),
    endereco: dados.endereco?.trim() || null,
    telefone: dados.telefone?.trim() || null
});

// Trata erros do banco de dados.
const tratarErro = (erro, res, operacao) => {
    console.error(
        `Erro ao ${operacao} estabelecimento:`,
        erro.message
    );

    if (
        erro.code === "ER_ROW_IS_REFERENCED_2" ||
        erro.code === "ER_ROW_IS_REFERENCED"
    ) {
        return res.status(409).json({
            mensagem: "Não é possível excluir este estabelecimento porque existem produtos vinculados a ele."
        });
    }

    return res.status(500).json({
        mensagem: `Erro interno ao ${operacao} estabelecimento.`
    });
};

// Lista todos os estabelecimentos.
const listarEstabelecimentos = async (req, res) => {
    try {
        const estabelecimentos =
            await estabelecimentoModel.listarEstabelecimentos();

        return res.status(200).json(estabelecimentos);
    } catch (erro) {
        return tratarErro(erro, res, "listar");
    }
};

// Busca um estabelecimento pelo ID.
const buscarEstabelecimentoPorId = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID do estabelecimento inválido."
            });
        }

        const estabelecimento =
            await estabelecimentoModel.buscarEstabelecimentoPorId(
                Number(id)
            );

        if (!estabelecimento) {
            return res.status(404).json({
                mensagem: "Estabelecimento não encontrado."
            });
        }

        return res.status(200).json(estabelecimento);
    } catch (erro) {
        return tratarErro(erro, res, "buscar");
    }
};

// Cadastra um estabelecimento.
const cadastrarEstabelecimento = async (req, res) => {
    try {
        if (
            !validarDadosEstabelecimento(req.body) ||
            possuiCampoNaoPermitido(req.body)
        ) {
            return res.status(400).json({
                mensagem: "Informe um nome válido e confira os dados enviados."
            });
        }

        const dados = normalizarDadosEstabelecimento(req.body);

        const estabelecimento =
            await estabelecimentoModel.cadastrarEstabelecimento(
                dados.nome,
                dados.endereco,
                dados.telefone
            );

        return res.status(201).json({
            mensagem: "Estabelecimento cadastrado com sucesso!",
            estabelecimento
        });
    } catch (erro) {
        return tratarErro(erro, res, "cadastrar");
    }
};

// Atualiza um estabelecimento completamente.
const atualizarEstabelecimento = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID do estabelecimento inválido."
            });
        }

        if (
            !validarDadosEstabelecimento(req.body) ||
            possuiCampoNaoPermitido(req.body)
        ) {
            return res.status(400).json({
                mensagem: "Informe um nome válido e confira os dados enviados."
            });
        }

        const dados = normalizarDadosEstabelecimento(req.body);

        const resultado =
            await estabelecimentoModel.atualizarEstabelecimento(
                Number(id),
                dados.nome,
                dados.endereco,
                dados.telefone
            );

        if (!resultado.existe) {
            return res.status(404).json({
                mensagem: "Estabelecimento não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Estabelecimento atualizado com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "atualizar");
    }
};

// Atualiza parcialmente um estabelecimento.
const atualizarParcialmenteEstabelecimento = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID do estabelecimento inválido."
            });
        }

        if (!validarObjeto(req.body)) {
            return res.status(400).json({
                mensagem: "Envie os dados em um objeto válido."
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

        const estabelecimentoAtual =
            await estabelecimentoModel.buscarEstabelecimentoPorId(
                Number(id)
            );

        if (!estabelecimentoAtual) {
            return res.status(404).json({
                mensagem: "Estabelecimento não encontrado."
            });
        }

        // Combina os dados atuais com os dados recebidos.
        const estabelecimentoAtualizado = {
            ...estabelecimentoAtual,
            ...req.body
        };

        if (!validarDadosEstabelecimento(estabelecimentoAtualizado)) {
            return res.status(400).json({
                mensagem: "Os dados do estabelecimento são inválidos."
            });
        }

        const dados = {};

        for (const campo of camposEnviados) {
            const valor = req.body[campo];

            dados[campo] =
                typeof valor === "string"
                    ? valor.trim() || null
                    : valor;
        }

        await estabelecimentoModel.atualizarParcialmenteEstabelecimento(
            Number(id),
            dados
        );

        return res.status(200).json({
            mensagem: "Estabelecimento atualizado parcialmente com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "atualizar parcialmente");
    }
};

// Exclui um estabelecimento.
const excluirEstabelecimento = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensagem: "ID do estabelecimento inválido."
            });
        }

        const resultado =
            await estabelecimentoModel.excluirEstabelecimento(
                Number(id)
            );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Estabelecimento não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Estabelecimento excluído com sucesso!"
        });
    } catch (erro) {
        return tratarErro(erro, res, "excluir");
    }
};

// Exporta as funções do Controller.
module.exports = {
    listarEstabelecimentos,
    buscarEstabelecimentoPorId,
    cadastrarEstabelecimento,
    atualizarEstabelecimento,
    atualizarParcialmenteEstabelecimento,
    excluirEstabelecimento
};