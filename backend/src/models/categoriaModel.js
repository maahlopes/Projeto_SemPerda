const { con } = require("../config/database");

// Lista todas as categorias.
const listarCategorias = async () => {
    const [categorias] = await con.query(
        "SELECT * FROM categoria ORDER BY id_categoria DESC"
    );

    return categorias;
};

// Busca uma categoria pelo ID.
const buscarCategoriaPorId = async (id) => {
    const [categorias] = await con.query(
        "SELECT * FROM categoria WHERE id_categoria = ?",
        [id]
    );

    return categorias[0] || null;
};

// Cadastra uma nova categoria.
const cadastrarCategoria = async (nome, descricao) => {
    const [resultado] = await con.query(
        `INSERT INTO categoria (nome, descricao)
         VALUES (?, ?)`,
        [nome, descricao]
    );

    return {
        id_categoria: resultado.insertId,
        nome,
        descricao
    };
};

// Atualiza uma categoria completamente.
const atualizarCategoria = async (id, nome, descricao) => {
    const [resultado] = await con.query(
        `UPDATE categoria
         SET nome = ?, descricao = ?
         WHERE id_categoria = ?`,
        [nome, descricao, id]
    );

    if (resultado.affectedRows === 0) {
        const categoria = await buscarCategoriaPorId(id);

        return {
            resultado,
            existe: !!categoria
        };
    }

    return {
        resultado,
        existe: true
    };
};

// Atualiza parcialmente uma categoria.
const atualizarParcialmenteCategoria = async (id, categoria) => {
    const camposPermitidos = [
        "nome",
        "descricao"
    ];

    const campos = [];
    const valores = [];

    for (const campo of camposPermitidos) {
        if (Object.prototype.hasOwnProperty.call(categoria, campo)) {
            campos.push(`${campo} = ?`);
            valores.push(categoria[campo]);
        }
    }

    valores.push(id);

    const [resultado] = await con.query(
        `UPDATE categoria
         SET ${campos.join(", ")}
         WHERE id_categoria = ?`,
        valores
    );

    return resultado;
};

// Exclui uma categoria.
const excluirCategoria = async (id) => {
    const [resultado] = await con.query(
        "DELETE FROM categoria WHERE id_categoria = ?",
        [id]
    );

    return resultado;
};

// Exporta as funções do Model.
module.exports = {
    listarCategorias,
    buscarCategoriaPorId,
    cadastrarCategoria,
    atualizarCategoria,
    atualizarParcialmenteCategoria,
    excluirCategoria
};