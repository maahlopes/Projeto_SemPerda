// Importa a conexão com o MySQL.
const { con } = require("../config/database");

// Lista todos os usuários, sem retornar as senhas.
const listarUsuarios = async () => {
    const [usuarios] = await con.query(
        `SELECT id_usuario, nome, email, telefone
         FROM usuario
         ORDER BY id_usuario DESC`
    );

    return usuarios;
};

// Busca um usuário pelo ID, sem retornar a senha.
const buscarUsuarioPorId = async (id) => {
    const [usuarios] = await con.query(
        `SELECT id_usuario, nome, email, telefone
         FROM usuario
         WHERE id_usuario = ?
         LIMIT 1`,
        [id]
    );

    return usuarios[0] || null;
};

// Busca um usuário pelo e-mail.
// Inclui a senha criptografada para a verificação do login.
const buscarUsuarioPorEmail = async (email) => {
    const [usuarios] = await con.query(
        `SELECT id_usuario, nome, email, senha, telefone
         FROM usuario
         WHERE email = ?
         LIMIT 1`,
        [email]
    );

    return usuarios[0] || null;
};

// Cadastra um novo usuário.
const cadastrarUsuario = async (
    nome,
    email,
    senha,
    telefone
) => {
    const [resultado] = await con.query(
        `INSERT INTO usuario
         (nome, email, senha, telefone)
         VALUES (?, ?, ?, ?)`,
        [nome, email, senha, telefone]
    );

    return resultado.insertId;
};

// Atualiza os dados de um usuário.
const atualizarUsuario = async (
    id,
    nome,
    email,
    telefone,
    senhaHash
) => {
    // Verifica se o usuário existe.
    const [usuarios] = await con.query(
        `SELECT id_usuario
         FROM usuario
         WHERE id_usuario = ?
         LIMIT 1`,
        [id]
    );

    if (usuarios.length === 0) {
        return { existe: false };
    }

    // Atualiza a senha somente se uma nova senha foi informada.
    if (senhaHash !== null && senhaHash !== undefined) {
        await con.query(
            `UPDATE usuario
             SET nome = ?, email = ?, telefone = ?, senha = ?
             WHERE id_usuario = ?`,
            [nome, email, telefone, senhaHash, id]
        );
    } else {
        await con.query(
            `UPDATE usuario
             SET nome = ?, email = ?, telefone = ?
             WHERE id_usuario = ?`,
            [nome, email, telefone, id]
        );
    }

    return { existe: true };
};

// Exclui um usuário pelo ID.
const excluirUsuario = async (id) => {
    const [resultado] = await con.query(
        `DELETE FROM usuario
         WHERE id_usuario = ?`,
        [id]
    );

    return resultado;
};

// Exporta as funções do Model.
module.exports = {
    listarUsuarios,
    buscarUsuarioPorId,
    buscarUsuarioPorEmail,
    cadastrarUsuario,
    atualizarUsuario,
    excluirUsuario
};