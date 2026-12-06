const { con } = require("../config/database");

// Lista todas as ofertas.
const listarOfertas = async () => {
    const [ofertas] = await con.query(
        `SELECT o.*, p.nome AS produto
         FROM oferta o
         INNER JOIN produto p ON o.id_produto = p.id_produto
         ORDER BY o.id_oferta DESC`
    );

    return ofertas;
};

// Busca um produto pelo ID.
const buscarProdutoPorId = async (id) => {
    const [produtos] = await con.query(
        `SELECT id_produto, preco_original
         FROM produto
         WHERE id_produto = ?
         LIMIT 1`,
        [id]
    );

    return produtos[0] || null;
};

// Busca uma oferta pelo ID.
const buscarOfertaPorId = async (id) => {
    const [ofertas] = await con.query(
        `SELECT
            id_oferta,
            id_produto,
            percentual_desconto,
            preco_promocional,
            DATE_FORMAT(data_inicio, '%Y-%m-%d') AS data_inicio,
            DATE_FORMAT(data_fim, '%Y-%m-%d') AS data_fim,
            status
         FROM oferta
         WHERE id_oferta = ?
         LIMIT 1`,
        [id]
    );

    return ofertas[0] || null;
};

// Cadastra uma nova oferta.
const cadastrarOferta = async (oferta) => {
    const {
        id_produto,
        percentual_desconto,
        preco_promocional,
        data_inicio,
        data_fim,
        status
    } = oferta;

    const [resultado] = await con.query(
        `INSERT INTO oferta
        (id_produto, percentual_desconto, preco_promocional, data_inicio, data_fim, status)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            id_produto,
            percentual_desconto ?? null,
            preco_promocional,
            data_inicio,
            data_fim,
            status ?? "Ativa"
        ]
    );

    return resultado;
};

// Atualiza uma oferta completamente.
const atualizarOferta = async (id, oferta) => {
    const {
        id_produto,
        percentual_desconto,
        preco_promocional,
        data_inicio,
        data_fim,
        status
    } = oferta;

    const [resultado] = await con.query(
        `UPDATE oferta SET
            id_produto = ?,
            percentual_desconto = ?,
            preco_promocional = ?,
            data_inicio = ?,
            data_fim = ?,
            status = ?
         WHERE id_oferta = ?`,
        [
            id_produto,
            percentual_desconto ?? null,
            preco_promocional,
            data_inicio,
            data_fim,
            status,
            id
        ]
    );

    if (resultado.affectedRows === 0) {
        const ofertaAtual = await buscarOfertaPorId(id);

        return {
            resultado,
            existe: !!ofertaAtual
        };
    }

    return {
        resultado,
        existe: true
    };
};

// Atualiza parcialmente uma oferta.
const atualizarParcialmenteOferta = async (id, oferta) => {
    const camposPermitidos = [
        "id_produto",
        "percentual_desconto",
        "preco_promocional",
        "data_inicio",
        "data_fim",
        "status"
    ];

    const campos = [];
    const valores = [];

    for (const campo of camposPermitidos) {
        if (Object.prototype.hasOwnProperty.call(oferta, campo)) {
            campos.push(`${campo} = ?`);
            valores.push(oferta[campo]);
        }
    }

    valores.push(id);

    const [resultado] = await con.query(
        `UPDATE oferta
         SET ${campos.join(", ")}
         WHERE id_oferta = ?`,
        valores
    );

    return resultado;
};

// Exclui uma oferta.
const excluirOferta = async (id) => {
    const [resultado] = await con.query(
        "DELETE FROM oferta WHERE id_oferta = ?",
        [id]
    );

    return resultado;
};

// Exporta as funções para o Controller utilizar.
module.exports = {
    listarOfertas,
    buscarProdutoPorId,
    buscarOfertaPorId,
    cadastrarOferta,
    atualizarOferta,
    atualizarParcialmenteOferta,
    excluirOferta
};