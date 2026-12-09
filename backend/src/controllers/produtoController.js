const produtoModel = require("../models/produtoModel");

// Valida se um ID é um número inteiro positivo.
const validarId = (id) => {
    return (
        id !== null &&
        id !== undefined &&
        String(id).trim() !== "" &&
        Number.isSafeInteger(Number(id)) &&
        Number(id) > 0
    );
};

// Normaliza os novos campos.
const normalizarProduto = (produto) => {
    const normalizado = { ...produto };

    if (Object.prototype.hasOwnProperty.call(produto, "codigo_barras")) {
        normalizado.codigo_barras =
            String(produto.codigo_barras ?? "").trim() || null;
    }

    if (Object.prototype.hasOwnProperty.call(produto, "preco_venda")) {
        normalizado.preco_venda =
            produto.preco_venda === "" || produto.preco_venda == null
                ? null
                : produto.preco_venda;
    }

    if (Object.prototype.hasOwnProperty.call(produto, "unidade")) {
        normalizado.unidade =
            String(produto.unidade ?? "").trim() || "UN";
    }

    return normalizado;
};

// Valida os dados do produto.
const validarProduto = (produto) => {
    if (!produto || typeof produto !== "object" || Array.isArray(produto)) {
        return "Envie os dados do produto em um formato válido.";
    }

    if (
        produto.id_estabelecimento == null ||
        produto.id_categoria == null ||
        typeof produto.nome !== "string" ||
        !produto.nome.trim() ||
        produto.preco_original == null ||
        !produto.data_validade
    ) {
        return "Preencha todos os campos obrigatórios.";
    }

    if (
        !validarId(produto.id_estabelecimento) ||
        !validarId(produto.id_categoria)
    ) {
        return "Os IDs de estabelecimento e categoria devem ser números inteiros positivos.";
    }

    if (
        produto.id_fornecedor != null &&
        !validarId(produto.id_fornecedor)
    ) {
        return "O ID do fornecedor deve ser um número inteiro positivo.";
    }

    if (
        !/^\d+(\.\d{1,2})?$/.test(String(produto.preco_original)) ||
        !Number.isFinite(Number(produto.preco_original)) ||
        Number(produto.preco_original) <= 0 ||
        Number(produto.preco_original) > 99999999.99
    ) {
        return "O preço de custo deve ser positivo, ter até duas casas decimais e não ultrapassar 99999999.99.";
    }

    if (
        !/^\d+$/.test(String(produto.quantidade)) ||
        !Number.isSafeInteger(Number(produto.quantidade)) ||
        Number(produto.quantidade) < 0
    ) {
        return "A quantidade deve ser um número inteiro igual ou maior que zero.";
    }

    if (
        typeof produto.data_validade !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(produto.data_validade)
    ) {
        return "Informe uma data de validade válida no formato AAAA-MM-DD.";
    }

    const dataValidade = new Date(`${produto.data_validade}T00:00:00Z`);

    if (
        Number.isNaN(dataValidade.getTime()) ||
        dataValidade.toISOString().slice(0, 10) !== produto.data_validade
    ) {
        return "Informe uma data de validade válida no formato AAAA-MM-DD.";
    }

    if (produto.nome.trim().length > 100) {
        return "O nome do produto deve ter até 100 caracteres.";
    }

    if (
        produto.marca != null &&
        (
            typeof produto.marca !== "string" ||
            produto.marca.length > 100
        )
    ) {
        return "A marca deve ser um texto com até 100 caracteres.";
    }

    if (
        produto.codigo_barras != null &&
        (
            typeof produto.codigo_barras !== "string" ||
            produto.codigo_barras.length > 50
        )
    ) {
        return "O código de barras deve ter até 50 caracteres.";
    }

    if (
        produto.preco_venda != null &&
        (
            !/^\d+(\.\d{1,2})?$/.test(String(produto.preco_venda)) ||
            !Number.isFinite(Number(produto.preco_venda)) ||
            Number(produto.preco_venda) < 0 ||
            Number(produto.preco_venda) > 99999999.99
        )
    ) {
        return "O preço de venda deve ser igual ou maior que zero e ter até duas casas decimais.";
    }

    if (
        produto.unidade != null &&
        (
            typeof produto.unidade !== "string" ||
            produto.unidade.length > 20
        )
    ) {
        return "A unidade deve ter até 20 caracteres.";
    }

    return null;
};

// Lista todos os produtos.
const listarProdutos = async (req, res) => {
    try {
        const produtos = await produtoModel.listarProdutos();

        return res.status(200).json(produtos);
    } catch (erro) {
        console.error("Erro ao listar produtos:", erro);

        return res.status(500).json({
            mensagem: "Erro ao buscar produtos."
        });
    }
};

// Cadastra um novo produto.
const cadastrarProduto = async (req, res) => {
    try {
        const produto = normalizarProduto(req.body || {});

        const erroValidacao = validarProduto({
            ...produto,
            quantidade: produto.quantidade ?? 0
        });

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const resultado = await produtoModel.cadastrarProduto(produto);

        return res.status(201).json({
            mensagem: "Produto cadastrado com sucesso!",
            id_produto: resultado.insertId
        });
    } catch (erro) {
        console.error("Erro ao cadastrar produto:", erro);

        if (
            erro.code === "ER_NO_REFERENCED_ROW_2" ||
            erro.code === "ER_NO_REFERENCED_ROW"
        ) {
            return res.status(400).json({
                mensagem: "O estabelecimento, fornecedor ou categoria informado não existe."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao cadastrar produto."
        });
    }
};

// Atualiza um produto completamente.
const atualizarProduto = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensagem: "Informe um ID de produto válido."
            });
        }

        const produto = normalizarProduto(req.body || {});
        const erroValidacao = validarProduto(produto);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        const resultado = await produtoModel.atualizarProduto(
            Number(req.params.id),
            produto
        );

        if (!resultado.existe) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Produto atualizado com sucesso!"
        });
    } catch (erro) {
        console.error("Erro ao atualizar produto:", erro);

        if (
            erro.code === "ER_NO_REFERENCED_ROW_2" ||
            erro.code === "ER_NO_REFERENCED_ROW"
        ) {
            return res.status(400).json({
                mensagem: "O estabelecimento, fornecedor ou categoria informado não existe."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao atualizar produto."
        });
    }
};

// Atualiza parcialmente um produto.
const atualizarParcialmenteProduto = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensagem: "Informe um ID de produto válido."
            });
        }

        const camposPermitidos = [
            "id_estabelecimento",
            "id_fornecedor",
            "id_categoria",
            "codigo_barras",
            "nome",
            "quantidade",
            "marca",
            "preco_original",
            "preco_venda",
            "unidade",
            "data_validade"
        ];

        const camposEnviados = Object.keys(req.body || {});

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

        const produtoAtual = await produtoModel.buscarProdutoPorId(
            Number(req.params.id)
        );

        if (!produtoAtual) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        const dadosNormalizados = normalizarProduto(req.body || {});

        const produtoAtualizado = {
            ...produtoAtual,
            ...dadosNormalizados
        };

        const erroValidacao = validarProduto(produtoAtualizado);

        if (erroValidacao) {
            return res.status(400).json({
                mensagem: erroValidacao
            });
        }

        await produtoModel.atualizarParcialmenteProduto(
            Number(req.params.id),
            dadosNormalizados
        );

        return res.status(200).json({
            mensagem: "Produto atualizado parcialmente com sucesso!"
        });
    } catch (erro) {
        console.error("Erro ao atualizar produto parcialmente:", erro);

        if (
            erro.code === "ER_NO_REFERENCED_ROW_2" ||
            erro.code === "ER_NO_REFERENCED_ROW"
        ) {
            return res.status(400).json({
                mensagem: "O estabelecimento, fornecedor ou categoria informado não existe."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao atualizar produto parcialmente."
        });
    }
};

// Exclui um produto.
const excluirProduto = async (req, res) => {
    try {
        if (!validarId(req.params.id)) {
            return res.status(400).json({
                mensagem: "Informe um ID de produto válido."
            });
        }

        const resultado = await produtoModel.excluirProduto(
            Number(req.params.id)
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Produto excluído com sucesso!"
        });
    } catch (erro) {
        console.error("Erro ao excluir produto:", erro);

        if (
            erro.code === "ER_ROW_IS_REFERENCED_2" ||
            erro.code === "ER_ROW_IS_REFERENCED"
        ) {
            return res.status(409).json({
                mensagem: "Não é possível excluir este produto porque existem registros relacionados a ele."
            });
        }

        return res.status(500).json({
            mensagem: "Erro ao excluir produto."
        });
    }
};

module.exports = {
    listarProdutos,
    cadastrarProduto,
    atualizarProduto,
    atualizarParcialmenteProduto,
    excluirProduto
};