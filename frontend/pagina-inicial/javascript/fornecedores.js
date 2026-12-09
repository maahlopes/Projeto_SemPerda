// Endereços da API.
const API_FORNECEDORES = "http://localhost:3000/fornecedores";
const API_CATEGORIAS = "http://localhost:3000/categorias";
const API_ESTABELECIMENTOS = "http://localhost:3000/estabelecimentos";

// Elementos dos formulários.
const formFornecedor = document.getElementById("formFornecedor");
const formCategoria = document.getElementById("formCategoria");
const formEstabelecimento = document.getElementById("formEstabelecimento");

// Campos dos fornecedores.
const campoNome = document.getElementById("nome");
const campoTelefone = document.getElementById("telefone");
const campoEndereco = document.getElementById("endereco_local");

// Campos das categorias.
const campoNomeCategoria = document.getElementById("nomeCategoria");
const campoDescricaoCategoria = document.getElementById("descricaoCategoria");

// Campos dos estabelecimentos.
const campoNomeEstabelecimento = document.getElementById("nomeEstabelecimento");
const campoEnderecoEstabelecimento = document.getElementById("enderecoEstabelecimento");
const campoTelefoneEstabelecimento = document.getElementById("telefoneEstabelecimento");

// Mensagens.
const mensagemFornecedor = document.getElementById("mensagemFornecedor");
const mensagemCategoria = document.getElementById("mensagemCategoria");
const mensagemEstabelecimento = document.getElementById("mensagemEstabelecimento");

// Listas.
const listaFornecedores = document.getElementById("listaFornecedores");
const listaCategorias = document.getElementById("listaCategorias");
const listaEstabelecimentos = document.getElementById("listaEstabelecimentos");

// Botões de atualização.
const botaoAtualizar = document.getElementById("botaoAtualizar");
const botaoAtualizarCategorias = document.getElementById("botaoAtualizarCategorias");
const botaoAtualizarEstabelecimentos = document.getElementById("botaoAtualizarEstabelecimentos");

// Botões de envio dos formulários.
const botaoSalvarFornecedor = formFornecedor.querySelector('button[type="submit"]');
const botaoSalvarCategoria = formCategoria.querySelector('button[type="submit"]');
const botaoSalvarEstabelecimento = formEstabelecimento.querySelector('button[type="submit"]');

// IDs utilizados durante a edição.
let fornecedorEmEdicao = null;
let categoriaEmEdicao = null;
let estabelecimentoEmEdicao = null;


// TROCA ENTRE AS ABAS.

const abas = document.querySelectorAll(".aba");
const conteudosAbas = document.querySelectorAll(".conteudo-aba");

abas.forEach((aba) => {
    aba.addEventListener("click", () => {

        abas.forEach((item) => {
            item.classList.remove("ativa");
        });

        conteudosAbas.forEach((conteudo) => {
            conteudo.classList.remove("ativa");
        });

        aba.classList.add("ativa");

        const nomeAba = aba.dataset.aba;
        const conteudoSelecionado = document.getElementById(nomeAba);

        if (conteudoSelecionado) {
            conteudoSelecionado.classList.add("ativa");
        }
    });
});


// FUNÇÕES AUXILIARES.

async function obterResposta(resposta) {
    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        throw new Error(
            dados.mensagem || "Não foi possível realizar a operação."
        );
    }

    return dados;
}

function obterLista(dados, chave) {
    if (Array.isArray(dados)) {
        return dados;
    }

    return dados[chave] || dados.dados || [];
}

function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);

    if (classe) {
        elemento.className = classe;
    }

    if (texto !== undefined) {
        elemento.textContent = texto;
    }

    return elemento;
}

function criarBotoesAcoes(item, editar, excluir) {
    const acoes = criarElemento("div", "acoes-item");

    const botaoEditar = criarElemento(
        "button",
        "botao-editar",
        "Editar"
    );

    botaoEditar.type = "button";
    botaoEditar.addEventListener("click", editar);

    const botaoExcluir = criarElemento(
        "button",
        "botao-excluir",
        "Excluir"
    );

    botaoExcluir.type = "button";
    botaoExcluir.addEventListener("click", excluir);

    acoes.appendChild(botaoEditar);
    acoes.appendChild(botaoExcluir);

    item.appendChild(acoes);
}

function mostrarMensagem(elemento, mensagem, sucesso = true) {
    elemento.textContent = mensagem;

    elemento.style.color = sucesso
        ? "#216346"
        : "#c0392b";
}


// FORNECEDORES.

// Carrega os fornecedores.
async function carregarFornecedores() {

    listaFornecedores.innerHTML =
        '<p class="carregando">Carregando fornecedores...</p>';

    try {
        const resposta = await fetch(API_FORNECEDORES);
        const dados = await obterResposta(resposta);

        const fornecedores = obterLista(dados, "fornecedores");

        listaFornecedores.innerHTML = "";

        if (fornecedores.length === 0) {
            listaFornecedores.innerHTML =
                '<p class="lista-vazia">Nenhum fornecedor cadastrado.</p>';

            return;
        }

        fornecedores.forEach((fornecedor) => {

            const item = criarElemento("div", "item-fornecedor");

            const nome = criarElemento("h3", "", fornecedor.nome);

            const telefone = criarElemento(
                "p",
                "",
                "Telefone: " + (fornecedor.telefone || "Não informado")
            );

            const endereco = criarElemento(
                "p",
                "",
                "Endereço: " + (fornecedor.endereco_local || "Não informado")
            );

            item.appendChild(nome);
            item.appendChild(telefone);
            item.appendChild(endereco);

            criarBotoesAcoes(
                item,
                () => editarFornecedor(fornecedor),
                () => excluirFornecedor(fornecedor)
            );

            listaFornecedores.appendChild(item);
        });

    } catch (erro) {
        console.error("Erro ao carregar fornecedores:", erro);

        listaFornecedores.innerHTML =
            '<p class="erro-lista">Erro ao carregar fornecedores. Verifique se o servidor está ligado.</p>';
    }
}


// Cadastra ou atualiza um fornecedor.
formFornecedor.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    const fornecedor = {
        nome: campoNome.value.trim(),
        telefone: campoTelefone.value.trim() || null,
        endereco_local: campoEndereco.value.trim() || null
    };

    if (!fornecedor.nome) {
        mostrarMensagem(
            mensagemFornecedor,
            "Preencha o nome do fornecedor.",
            false
        );

        return;
    }

    try {
        const editando = fornecedorEmEdicao !== null;

        const resposta = await fetch(
            editando
                ? `${API_FORNECEDORES}/${fornecedorEmEdicao}`
                : API_FORNECEDORES,
            {
                method: editando ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(fornecedor)
            }
        );

        const resultado = await obterResposta(resposta);

        mostrarMensagem(
            mensagemFornecedor,
            resultado.mensagem ||
                (editando
                    ? "Fornecedor atualizado com sucesso!"
                    : "Fornecedor cadastrado com sucesso!")
        );

        formFornecedor.reset();
        fornecedorEmEdicao = null;

        botaoSalvarFornecedor.textContent = "Cadastrar fornecedor";

        await carregarFornecedores();

    } catch (erro) {
        console.error("Erro ao salvar fornecedor:", erro);

        mostrarMensagem(mensagemFornecedor, erro.message, false);
    }
});


// Preenche o formulário para editar fornecedor.
function editarFornecedor(fornecedor) {

    fornecedorEmEdicao = fornecedor.id_fornecedor;

    campoNome.value = fornecedor.nome || "";
    campoTelefone.value = fornecedor.telefone || "";
    campoEndereco.value = fornecedor.endereco_local || "";

    botaoSalvarFornecedor.textContent = "Salvar alterações";

    mostrarMensagem(
        mensagemFornecedor,
        "Editando fornecedor. Altere os dados e clique em salvar."
    );

    formFornecedor.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// Exclui fornecedor.
async function excluirFornecedor(fornecedor) {

    const confirmar = confirm(
        `Deseja realmente excluir o fornecedor "${fornecedor.nome}"?`
    );

    if (!confirmar) return;

    try {
        const resposta = await fetch(
            `${API_FORNECEDORES}/${fornecedor.id_fornecedor}`,
            {
                method: "DELETE"
            }
        );

        const resultado = await obterResposta(resposta);

        mostrarMensagem(
            mensagemFornecedor,
            resultado.mensagem || "Fornecedor excluído com sucesso!"
        );

        await carregarFornecedores();

    } catch (erro) {
        console.error("Erro ao excluir fornecedor:", erro);

        mostrarMensagem(mensagemFornecedor, erro.message, false);
    }
}


// CATEGORIAS.

// Carrega as categorias.
async function carregarCategorias() {

    listaCategorias.innerHTML =
        '<p class="carregando">Carregando categorias...</p>';

    try {
        const resposta = await fetch(API_CATEGORIAS);
        const dados = await obterResposta(resposta);

        const categorias = obterLista(dados, "categorias");

        listaCategorias.innerHTML = "";

        if (categorias.length === 0) {
            listaCategorias.innerHTML =
                '<p class="lista-vazia">Nenhuma categoria cadastrada.</p>';

            return;
        }

        categorias.forEach((categoria) => {

            const item = criarElemento("div", "item-categoria");

            const nome = criarElemento("h3", "", categoria.nome);

            const descricao = criarElemento(
                "p",
                "",
                "Descrição: " + (categoria.descricao || "Não informada")
            );

            item.appendChild(nome);
            item.appendChild(descricao);

            criarBotoesAcoes(
                item,
                () => editarCategoria(categoria),
                () => excluirCategoria(categoria)
            );

            listaCategorias.appendChild(item);
        });

    } catch (erro) {
        console.error("Erro ao carregar categorias:", erro);

        listaCategorias.innerHTML =
            '<p class="erro-lista">Erro ao carregar categorias. Verifique se o servidor está ligado.</p>';
    }
}


// Cadastra ou atualiza categoria.
formCategoria.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    const categoria = {
        nome: campoNomeCategoria.value.trim(),
        descricao: campoDescricaoCategoria.value.trim() || null
    };

    if (!categoria.nome) {
        mostrarMensagem(
            mensagemCategoria,
            "Preencha o nome da categoria.",
            false
        );

        return;
    }

    try {
        const editando = categoriaEmEdicao !== null;

        const resposta = await fetch(
            editando
                ? `${API_CATEGORIAS}/${categoriaEmEdicao}`
                : API_CATEGORIAS,
            {
                method: editando ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(categoria)
            }
        );

        const resultado = await obterResposta(resposta);

        mostrarMensagem(
            mensagemCategoria,
            resultado.mensagem ||
                (editando
                    ? "Categoria atualizada com sucesso!"
                    : "Categoria cadastrada com sucesso!")
        );

        formCategoria.reset();
        categoriaEmEdicao = null;

        botaoSalvarCategoria.textContent = "Cadastrar categoria";

        await carregarCategorias();

    } catch (erro) {
        console.error("Erro ao salvar categoria:", erro);

        mostrarMensagem(mensagemCategoria, erro.message, false);
    }
});


// Preenche o formulário para editar categoria.
function editarCategoria(categoria) {

    categoriaEmEdicao = categoria.id_categoria;

    campoNomeCategoria.value = categoria.nome || "";
    campoDescricaoCategoria.value = categoria.descricao || "";

    botaoSalvarCategoria.textContent = "Salvar alterações";

    mostrarMensagem(
        mensagemCategoria,
        "Editando categoria. Altere os dados e clique em salvar."
    );

    formCategoria.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// Exclui categoria.
async function excluirCategoria(categoria) {

    const confirmar = confirm(
        `Deseja realmente excluir a categoria "${categoria.nome}"?`
    );

    if (!confirmar) return;

    try {
        const resposta = await fetch(
            `${API_CATEGORIAS}/${categoria.id_categoria}`,
            {
                method: "DELETE"
            }
        );

        const resultado = await obterResposta(resposta);

        mostrarMensagem(
            mensagemCategoria,
            resultado.mensagem || "Categoria excluída com sucesso!"
        );

        await carregarCategorias();

    } catch (erro) {
        console.error("Erro ao excluir categoria:", erro);

        mostrarMensagem(mensagemCategoria, erro.message, false);
    }
}


// ESTABELECIMENTOS.

// Carrega os estabelecimentos.
async function carregarEstabelecimentos() {

    listaEstabelecimentos.innerHTML =
        '<p class="carregando">Carregando estabelecimentos...</p>';

    try {
        const resposta = await fetch(API_ESTABELECIMENTOS);
        const dados = await obterResposta(resposta);

        const estabelecimentos = obterLista(dados, "estabelecimentos");

        listaEstabelecimentos.innerHTML = "";

        if (estabelecimentos.length === 0) {
            listaEstabelecimentos.innerHTML =
                '<p class="lista-vazia">Nenhum estabelecimento cadastrado.</p>';

            return;
        }

        estabelecimentos.forEach((estabelecimento) => {

            const item = criarElemento("div", "item-estabelecimento");

            const nome = criarElemento("h3", "", estabelecimento.nome);

            const endereco = criarElemento(
                "p",
                "",
                "Endereço: " + (estabelecimento.endereco || "Não informado")
            );

            const telefone = criarElemento(
                "p",
                "",
                "Telefone: " + (estabelecimento.telefone || "Não informado")
            );

            item.appendChild(nome);
            item.appendChild(endereco);
            item.appendChild(telefone);

            criarBotoesAcoes(
                item,
                () => editarEstabelecimento(estabelecimento),
                () => excluirEstabelecimento(estabelecimento)
            );

            listaEstabelecimentos.appendChild(item);
        });

    } catch (erro) {
        console.error("Erro ao carregar estabelecimentos:", erro);

        listaEstabelecimentos.innerHTML =
            '<p class="erro-lista">Erro ao carregar estabelecimentos. Verifique se o servidor está ligado.</p>';
    }
}


// Cadastra ou atualiza estabelecimento.
formEstabelecimento.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    const estabelecimento = {
        nome: campoNomeEstabelecimento.value.trim(),
        endereco: campoEnderecoEstabelecimento.value.trim() || null,
        telefone: campoTelefoneEstabelecimento.value.trim() || null
    };

    if (!estabelecimento.nome) {
        mostrarMensagem(
            mensagemEstabelecimento,
            "Preencha o nome do estabelecimento.",
            false
        );

        return;
    }

    try {
        const editando = estabelecimentoEmEdicao !== null;

        const resposta = await fetch(
            editando
                ? `${API_ESTABELECIMENTOS}/${estabelecimentoEmEdicao}`
                : API_ESTABELECIMENTOS,
            {
                method: editando ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(estabelecimento)
            }
        );

        const resultado = await obterResposta(resposta);

        mostrarMensagem(
            mensagemEstabelecimento,
            resultado.mensagem ||
                (editando
                    ? "Estabelecimento atualizado com sucesso!"
                    : "Estabelecimento cadastrado com sucesso!")
        );

        formEstabelecimento.reset();
        estabelecimentoEmEdicao = null;

        botaoSalvarEstabelecimento.textContent =
            "Cadastrar estabelecimento";

        await carregarEstabelecimentos();

    } catch (erro) {
        console.error("Erro ao salvar estabelecimento:", erro);

        mostrarMensagem(mensagemEstabelecimento, erro.message, false);
    }
});


// Preenche o formulário para editar estabelecimento.
function editarEstabelecimento(estabelecimento) {

    estabelecimentoEmEdicao = estabelecimento.id_estabelecimento;

    campoNomeEstabelecimento.value = estabelecimento.nome || "";
    campoEnderecoEstabelecimento.value = estabelecimento.endereco || "";
    campoTelefoneEstabelecimento.value = estabelecimento.telefone || "";

    botaoSalvarEstabelecimento.textContent = "Salvar alterações";

    mostrarMensagem(
        mensagemEstabelecimento,
        "Editando estabelecimento. Altere os dados e clique em salvar."
    );

    formEstabelecimento.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// Exclui estabelecimento.
async function excluirEstabelecimento(estabelecimento) {

    const confirmar = confirm(
        `Deseja realmente excluir o estabelecimento "${estabelecimento.nome}"?`
    );

    if (!confirmar) return;

    try {
        const resposta = await fetch(
            `${API_ESTABELECIMENTOS}/${estabelecimento.id_estabelecimento}`,
            {
                method: "DELETE"
            }
        );

        const resultado = await obterResposta(resposta);

        mostrarMensagem(
            mensagemEstabelecimento,
            resultado.mensagem || "Estabelecimento excluído com sucesso!"
        );

        await carregarEstabelecimentos();

    } catch (erro) {
        console.error("Erro ao excluir estabelecimento:", erro);

        mostrarMensagem(mensagemEstabelecimento, erro.message, false);
    }
}


// BOTÕES DE ATUALIZAÇÃO.

botaoAtualizar.addEventListener("click", carregarFornecedores);

botaoAtualizarCategorias.addEventListener("click", carregarCategorias);

botaoAtualizarEstabelecimentos.addEventListener(
    "click",
    carregarEstabelecimentos
);


// LIMPA AS MENSAGENS E CANCELA EDIÇÕES AO RESETAR.

formFornecedor.addEventListener("reset", () => {
    fornecedorEmEdicao = null;
    botaoSalvarFornecedor.textContent = "Cadastrar fornecedor";
    mensagemFornecedor.textContent = "";
});

formCategoria.addEventListener("reset", () => {
    categoriaEmEdicao = null;
    botaoSalvarCategoria.textContent = "Cadastrar categoria";
    mensagemCategoria.textContent = "";
});

formEstabelecimento.addEventListener("reset", () => {
    estabelecimentoEmEdicao = null;
    botaoSalvarEstabelecimento.textContent = "Cadastrar estabelecimento";
    mensagemEstabelecimento.textContent = "";
});


// CARREGA OS DADOS QUANDO A PÁGINA ABRE.

carregarFornecedores();
carregarCategorias();
carregarEstabelecimentos();