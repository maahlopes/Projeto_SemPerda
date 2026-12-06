// Importa a conexão com o MySQL.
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
    `UPDATE oferta SET ${campos.join(", ")}
    WHERE id_oferta = ?`,
    valores
  );

  return resultado;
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

// Atualiza uma oferta.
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
      status ?? "Ativa",
      id
    ]
  );

  // Se nenhuma linha foi alterada, verifica se a oferta existe.
  if (resultado.affectedRows === 0) {
    const [ofertas] = await con.query(
      `SELECT id_oferta
      FROM oferta
      WHERE id_oferta = ?
      LIMIT 1`,
      [id]
    );

    return {
      resultado,
      existe: ofertas.length > 0
    };
  }

  // Se houve alteração, a oferta certamente existe.
  return {
    resultado,
    existe: true
  };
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
  cadastrarOferta,
  atualizarOferta,
  atualizarParcialmenteOferta,
  excluirOferta
};