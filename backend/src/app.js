// Importa o Express da biblioteca do Node.js (da node_modules).
const express = require("express");

// Importa a biblioteca CORS.
const cors = require("cors");

// Cria a aplicação que será utilizada para configurar e controlar o backend.
const app = express();

// Permite a comunicação entre o frontend e o backend.
// Adiciona o middleware CORS para configurar o acesso de origens API.
app.use(cors());

// Adiciona um middleware para permitir receber dados no formato JSON.
app.use(express.json());


// IMPORTAÇÃO DAS ROTAS.

// Importa todas as rotas de produtos.
const produtoRota = require("./routes/produtoRota");

// Importa todas as rotas de ofertas.
const ofertaRota = require("./routes/ofertaRota");

// Importa todas as rotas de categorias.
const categoriaRota = require("./routes/categoriaRota");

// Importa todas as rotas de estabelecimentos.
const estabelecimentoRota = require("./routes/estabelecimentoRota");

// Importa todas as rotas de fornecedores.
const fornecedorRota = require("./routes/fornecedorRota");

// Importa todas as rotas de ONGs.
const ongRota = require("./routes/ongRota");

// Importa todas as rotas de usuários.
const usuarioRota = require("./routes/usuarioRota");

// Importa todas as rotas de doações.
const doacaoRota = require("./routes/doacaoRota");


// REGISTRO DAS ROTAS.

// Utiliza todas as rotas de produtos.
app.use("/produtos", produtoRota);

// Utiliza todas as rotas de ofertas.
app.use("/ofertas", ofertaRota);

// Utiliza todas as rotas de categorias.
app.use("/categorias", categoriaRota);

// Utiliza todas as rotas de estabelecimentos.
app.use("/estabelecimentos", estabelecimentoRota);

// Utiliza todas as rotas de fornecedores.
app.use("/fornecedores", fornecedorRota);

// Utiliza todas as rotas de ONGs.
app.use("/ongs", ongRota);

// Utiliza todas as rotas de usuários.
app.use("/usuarios", usuarioRota);

// Utiliza todas as rotas de doações.
app.use("/doacoes", doacaoRota);


// Por fim ele exporta a aplicação para o server.js.
module.exports = app;