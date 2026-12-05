const API_URL = "http://localhost:3000/produtos";

// Elementos da listagem.
const listaProdutos = document.getElementById("listaProdutos");
const pesquisaProduto = document.getElementById("pesquisaProduto");
const totalProdutos = document.getElementById("totalProdutos");

// Elementos da edição.
const formularioEdicao = document.getElementById("formularioEdicao");
const formEditarProduto = document.getElementById("formEditarProduto");
const botaoCancelar = document.getElementById("botaoCancelar");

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
        listaProdutos.textContent = "Não foi possível carregar os produtos.";
    }
}

// Exibe os produtos na tabela.
function exibirProdutos(lista) {
    listaProdutos.innerHTML = "";

    totalProdutos.textContent = lista.length;

    if (lista.length === 0) {
        listaProdutos.textContent = "Nenhum produto encontrado.";
        return;
    }

    lista.forEach(produto => {
        const linha = document.createElement("tr");

        const campos = [
            produto.id_produto,
            produto.nome,
            produto.quantidade,
            produto.marca || "Não informada",
            `R$ ${Number(produto.preco_original).toFixed(2)}`,
            produto.data_validade
        ];

        campos.forEach(valor => {
            const coluna = document.createElement("td");
            coluna.textContent = valor;
            linha.appendChild(coluna);
        });

        const colunaAcoes = document.createElement("td");

        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.addEventListener("click", () => abrirEdicao(produto.id_produto));

        const botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.addEventListener("click", () => excluirProduto(produto.id_produto));

        colunaAcoes.appendChild(botaoEditar);
        colunaAcoes.appendChild(botaoExcluir);

        linha.appendChild(colunaAcoes);
        listaProdutos.appendChild(linha);
    });
}

// Pesquisa produtos pelo nome ou marca.
pesquisaProduto.addEventListener("input", function () {
    const pesquisa = pesquisaProduto.value.trim().toLowerCase();

    const resultado = produtos.filter(produto =>
        produto.nome.toLowerCase().includes(pesquisa) ||
        (produto.marca || "").toLowerCase().includes(pesquisa)
    );

    exibirProdutos(resultado);
});

// Abre o formulário de edição.
function abrirEdicao(id) {
    const produto = produtos.find(item => item.id_produto === id);

    if (!produto) return;

    document.getElementById("editarCodigo").value = produto.id_produto;
    document.getElementById("editarDescricao").value = produto.nome;
    document.getElementById("editarCusto").value = produto.preco_original;
    document.getElementById("editarVenda").value = produto.quantidade;
    document.getElementById("editarUnidade").value = produto.marca || "";

    formularioEdicao.style.display = "block";
}

// Envia as alterações para o backend.
formEditarProduto.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const id = Number(document.getElementById("editarCodigo").value);

    const produtoOriginal = produtos.find(item => item.id_produto === id);

    if (!produtoOriginal) return;

    const produtoAtualizado = {
        id_estabelecimento: produtoOriginal.id_estabelecimento,
        id_fornecedor: produtoOriginal.id_fornecedor,
        id_categoria: produtoOriginal.id_categoria,
        nome: document.getElementById("editarDescricao").value.trim(),
        quantidade: Number(document.getElementById("editarVenda").value),
        marca: document.getElementById("editarUnidade").value.trim(),
        preco_original: document.getElementById("editarCusto").value,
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

        formularioEdicao.style.display = "none";
        await carregarProdutos();

    } catch (erro) {
        console.error("Erro ao atualizar produto:", erro);
        alert("Não foi possível conectar ao servidor.");
    }
});

// Cancela a edição.
botaoCancelar.addEventListener("click", function () {
    formularioEdicao.style.display = "none";
    formEditarProduto.reset();
});

// Exclui um produto no backend.
async function excluirProduto(id) {
    const confirmar = confirm("Deseja realmente excluir este produto?");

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