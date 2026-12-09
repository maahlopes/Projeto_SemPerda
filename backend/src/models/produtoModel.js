const { con } = require("../config/database");

// Lista todos os produtos.
const listarProdutos = async () => {
    const [produtos] = await con.query(
        "SELECT * FROM produto ORDER BY id_produto DESC"
    );

    return produtos;
};

// Busca um produto pelo ID.
const buscarProdutoPorId = async (id) => {
    const [produtos] = await con.query(
        `SELECT
            id_produto,
            id_estabelecimento,
            id_fornecedor,
            id_categoria,
            codigo_barras,
            nome,
            quantidade,
            marca,
            preco_original,
            preco_venda,
            unidade,
            DATE_FORMAT(data_validade, '%Y-%m-%d') AS data_validade
        FROM produto
        WHERE id_produto = ?
        LIMIT 1`,
        [id]
    );

    return produtos[0] || null;
};

// Cadastra um novo produto.
const cadastrarProduto = async (produto) => {
    const {
        id_estabelecimento,
        id_fornecedor,
        id_categoria,
        codigo_barras,
        nome,
        quantidade,
        marca,
        preco_original,
        preco_venda,
        unidade,
        data_validade
    } = produto;

    const [resultado] = await con.query(
        `INSERT INTO produto (
            id_estabelecimento,
            id_fornecedor,
            id_categoria,
            codigo_barras,
            nome,
            quantidade,
            marca,
            preco_original,
            preco_venda,
            unidade,
            data_validade
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            id_estabelecimento,
            id_fornecedor ?? null,
            id_categoria,
            codigo_barras ?? null,
            nome,
            quantidade ?? 0,
            marca ?? null,
            preco_original,
            preco_venda ?? null,
            unidade || "UN",
            data_validade
        ]
    );

    return resultado;
};

// Atualiza os dados completos de um produto.
const atualizarProduto = async (id, produto) => {
    const {
        id_estabelecimento,
        id_fornecedor,
        id_categoria,
        codigo_barras,
        nome,
        quantidade,
        marca,
        preco_original,
        preco_venda,
        unidade,
        data_validade
    } = produto;

    const [resultado] = await con.query(
        `UPDATE produto SET
            id_estabelecimento = ?,
            id_fornecedor = ?,
            id_categoria = ?,
            codigo_barras = ?,
            nome = ?,
            quantidade = ?,
            marca = ?,
            preco_original = ?,
            preco_venda = ?,
            unidade = ?,
            data_validade = ?
        WHERE id_produto = ?`,
        [
            id_estabelecimento,
            id_fornecedor ?? null,
            id_categoria,
            codigo_barras ?? null,
            nome,
            quantidade ?? 0,
            marca ?? null,
            preco_original,
            preco_venda ?? null,
            unidade || "UN",
            data_validade,
            id
        ]
    );

    if (resultado.affectedRows === 0) {
        const [produtos] = await con.query(
            "SELECT id_produto FROM produto WHERE id_produto = ?",
            [id]
        );

        return {
            resultado,
            existe: produtos.length > 0
        };
    }

    return {
        resultado,
        existe: true
    };
};

// Atualiza parcialmente um produto.
const atualizarParcialmenteProduto = async (id, produto) => {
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

    const campos = [];
    const valores = [];

    for (const campo of camposPermitidos) {
        if (Object.prototype.hasOwnProperty.call(produto, campo)) {
            campos.push(`${campo} = ?`);
            valores.push(produto[campo]);
        }
    }

    if (campos.length === 0) {
        return { affectedRows: 0 };
    }

    valores.push(id);

    const [resultado] = await con.query(
        `UPDATE produto SET ${campos.join(", ")}
        WHERE id_produto = ?`,
        valores
    );

    return resultado;
};

// Exclui um produto.
const excluirProduto = async (id) => {
    const [resultado] = await con.query(
        "DELETE FROM produto WHERE id_produto = ?",
        [id]
    );

    return resultado;
};

// Exporta as funções para o Controller utilizar.
module.exports = {
    listarProdutos,
    buscarProdutoPorId,
    cadastrarProduto,
    atualizarProduto,
    atualizarParcialmenteProduto,
    excluirProduto
};