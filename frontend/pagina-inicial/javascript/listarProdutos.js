// Endereço da API de produtos.
const API_URL = "http://localhost:3000/produtos";

// Elementos da listagem.
const listaProdutos = document.getElementById("listaProdutos");
const pesquisaProduto = document.getElementById("pesquisaProduto");
const totalProdutos = document.getElementById("totalProdutos");

// Elementos do formulário de edição.
const formularioEdicao = document.getElementById("formularioEdicao");
const formEditarProduto = document.getElementById("formEditarProduto");
const botaoCancelar = document.getElementById("botaoCancelar");

// Campos existentes no HTML.
const editarCodigo = document.getElementById("editarCodigo");
const editarDescricao = document.getElementById("editarDescricao");
const editarCusto = document.getElementById("editarCusto");
const editarVenda = document.getElementById("editarVenda");
const editarUnidade = document.getElementById("editarUnidade");

// Armazena os produtos carregados.
let produtos = [];

// Busca os produtos no backend.
async function carregarProdutos() {
    try {
        const resposta = await fetch(API_URL);

        if (!resposta.ok) {
            throw new Error("Erro ao carregar produtos.");
        }

        produtos = await resposta.json();

        exibirProdutos(produtos);

    } catch (erro) {
        console.error("Erro ao buscar produtos:", erro);

        listaProdutos.innerHTML = "";
        listaProdutos.textContent =
            "Não foi possível carregar os produtos.";

        totalProdutos.textContent = "Total de produtos: 0";
    }
}

// Formata valores monetários.
function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Exibe os produtos na tabela.
function exibirProdutos(lista) {
    listaProdutos.innerHTML = "";

    totalProdutos.textContent =
        `Total de produtos: ${lista.length}`;

    if (lista.length === 0) {
        listaProdutos.textContent = "Nenhum produto encontrado.";
        return;
    }

    lista.forEach(produto => {
        const linha = document.createElement("tr");

        // Dados disponíveis na tabela produto do MySQL.
        const campos = [
            produto.id_produto,
            produto.nome,
            formatarPreco(produto.preco_original),
            "Não informado",
            "Não informada",
            "Não informada"
        ];

        campos.forEach(valor => {
            const coluna = document.createElement("td");
            coluna.textContent = valor;
            linha.appendChild(coluna);
        });

        // Coluna de ações.
        const colunaAcoes = document.createElement("td");

        const botaoEditar = document.createElement("button");
        botaoEditar.type = "button";
        botaoEditar.textContent = "Editar";

        botaoEditar.addEventListener("click", () => {
            abrirEdicao(produto.id_produto);
        });

        const botaoExcluir = document.createElement("button");
        botaoExcluir.type = "button";
        botaoExcluir.textContent = "Excluir";

        botaoExcluir.addEventListener("click", () => {
            excluirProduto(produto.id_produto);
        });

        colunaAcoes.appendChild(botaoEditar);
        colunaAcoes.appendChild(botaoExcluir);

        linha.appendChild(colunaAcoes);
        listaProdutos.appendChild(linha);
    });
}

// Pesquisa produtos pelo código ou descrição.
pesquisaProduto.addEventListener("input", function () {
    const pesquisa = pesquisaProduto.value.trim().toLowerCase();

    const resultado = produtos.filter(produto =>
        String(produto.id_produto).includes(pesquisa) ||
        String(produto.nome).toLowerCase().includes(pesquisa)
    );

    exibirProdutos(resultado);
});

// Abre o formulário de edição.
function abrirEdicao(id) {
    const produto = produtos.find(item =>
        Number(item.id_produto) === Number(id)
    );

    if (!produto) {
        alert("Produto não encontrado.");
        return;
    }

    editarCodigo.value = produto.id_produto;
    editarDescricao.value = produto.nome;
    editarCusto.value = produto.preco_original;

    // Estes campos não existem na tabela produto do banco.
    editarVenda.value = "";
    editarUnidade.value = "UN";

    formularioEdicao.hidden = false;
}

// Envia as alterações para o backend.
formEditarProduto.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const id = Number(editarCodigo.value);

    const produtoOriginal = produtos.find(item =>
        Number(item.id_produto) === id
    );

    if (!produtoOriginal) {
        alert("Produto não encontrado.");
        return;
    }

    // Mantém os dados que não são editados neste formulário.
    const produtoAtualizado = {
        id_estabelecimento: produtoOriginal.id_estabelecimento,
        id_fornecedor: produtoOriginal.id_fornecedor ?? null,
        id_categoria: produtoOriginal.id_categoria,
        nome: editarDescricao.value.trim(),
        quantidade: produtoOriginal.quantidade,
        marca: produtoOriginal.marca ?? null,
        preco_original: editarCusto.value,
        data_validade: String(produtoOriginal.data_validade).slice(0, 10)
    };

    try {
        const resposta = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(produtoAtualizado)
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.mensagem || "Erro ao atualizar produto.");
            return;
        }

        alert("Produto atualizado com sucesso!");

        formularioEdicao.hidden = true;
        formEditarProduto.reset();

        await carregarProdutos();

    } catch (erro) {
        console.error("Erro ao atualizar produto:", erro);
        alert("Não foi possível conectar ao servidor.");
    }
});

// Cancela a edição.
botaoCancelar.addEventListener("click", function () {
    formularioEdicao.hidden = true;
    formEditarProduto.reset();
});

// Exclui um produto do banco de dados.
async function excluirProduto(id) {
    const confirmar = confirm(
        "Deseja realmente excluir este produto?"
    );

    if (!confirmar) return;

    try {
        const resposta = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            alert(dados.mensagem || "Erro ao excluir produto.");
            return;
        }

        alert("Produto excluído com sucesso!");

        await carregarProdutos();

    } catch (erro) {
        console.error("Erro ao excluir produto:", erro);
        alert("Não foi possível conectar ao servidor.");
    }
}

// Carrega os produtos ao abrir a página.
carregarProdutos();