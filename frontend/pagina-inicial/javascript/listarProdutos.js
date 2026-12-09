// Endereço da API.
const API_URL = "http://localhost:3000/produtos";

// Elementos da listagem.
const listaProdutos = document.getElementById("listaProdutos");
const pesquisaProduto = document.getElementById("pesquisaProduto");
const totalProdutos = document.getElementById("totalProdutos");

// Elementos do formulário de edição.
const formularioEdicao = document.getElementById("formularioEdicao");
const formEditarProduto = document.getElementById("formEditarProduto");
const botaoCancelar = document.getElementById("botaoCancelar");

// Campos do formulário.
const editarCodigo = document.getElementById("editarCodigo");
const editarDescricao = document.getElementById("editarDescricao");
const editarCusto = document.getElementById("editarCusto");
const editarVenda = document.getElementById("editarVenda");
const editarUnidade = document.getElementById("editarUnidade");

// Armazena os produtos carregados.
let produtos = [];

// Guarda o produto que está sendo editado.
let produtoEmEdicao = null;

// Busca os produtos no banco de dados.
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
    if (valor === null || valor === undefined || valor === "") {
        return "Não informado";
    }

    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Calcula a margem de lucro.
function calcularMargem(custo, venda) {
    if (
        custo === null ||
        custo === undefined ||
        venda === null ||
        venda === undefined ||
        custo === "" ||
        venda === "" ||
        Number(custo) <= 0
    ) {
        return "Não informada";
    }

    const margem =
        ((Number(venda) - Number(custo)) / Number(custo)) * 100;

    return margem.toFixed(2).replace(".", ",") + "%";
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

        // Informações do produto.
        const campos = [
            produto.codigo_barras || "Não informado",
            produto.nome || "Não informado",
            formatarPreco(produto.preco_original),
            formatarPreco(produto.preco_venda),
            calcularMargem(
                produto.preco_original,
                produto.preco_venda
            ),
            produto.unidade || "Não informada"
        ];

        campos.forEach(valor => {
            const coluna = document.createElement("td");
            coluna.textContent = valor;
            linha.appendChild(coluna);
        });

        // Coluna de ações.
        const colunaAcoes = document.createElement("td");
        const acoes = document.createElement("div");

        acoes.className = "acoes";

        // Botão editar.
        const botaoEditar = document.createElement("button");

        botaoEditar.type = "button";
        botaoEditar.textContent = "Editar";
        botaoEditar.className = "botao-editar";

        botaoEditar.addEventListener("click", () => {
            abrirEdicao(produto.id_produto);
        });

        // Botão excluir.
        const botaoExcluir = document.createElement("button");

        botaoExcluir.type = "button";
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.className = "botao-excluir";

        botaoExcluir.addEventListener("click", () => {
            excluirProduto(produto.id_produto);
        });

        acoes.appendChild(botaoEditar);
        acoes.appendChild(botaoExcluir);

        colunaAcoes.appendChild(acoes);
        linha.appendChild(colunaAcoes);

        listaProdutos.appendChild(linha);
    });
}

// Pesquisa pelo código de barras ou descrição.
pesquisaProduto.addEventListener("input", () => {
    const pesquisa = pesquisaProduto.value.trim().toLowerCase();

    const resultado = produtos.filter(produto =>
        String(produto.codigo_barras || "")
            .toLowerCase()
            .includes(pesquisa) ||

        String(produto.nome || "")
            .toLowerCase()
            .includes(pesquisa)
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

    // Guarda o produto pelo ID interno.
    produtoEmEdicao = produto;

    // Preenche os campos.
    editarCodigo.value = produto.codigo_barras || "";
    editarDescricao.value = produto.nome || "";
    editarCusto.value = produto.preco_original ?? "";
    editarVenda.value = produto.preco_venda ?? "";
    editarUnidade.value = produto.unidade || "UN";

    // Mostra o formulário.
    formularioEdicao.hidden = false;

    formularioEdicao.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// Atualiza os dados do produto.
formEditarProduto.addEventListener("submit", async event => {
    event.preventDefault();

    if (!produtoEmEdicao) {
        alert("Produto não encontrado.");
        return;
    }

    // Utiliza o ID interno, não o código de barras.
    const id = produtoEmEdicao.id_produto;

    // Mantém os dados que não são editados nesta tela.
    const produtoAtualizado = {
        id_estabelecimento: produtoEmEdicao.id_estabelecimento,

        id_fornecedor: produtoEmEdicao.id_fornecedor ?? null,

        id_categoria: produtoEmEdicao.id_categoria,

        codigo_barras: editarCodigo.value.trim() || null,

        nome: editarDescricao.value.trim(),

        quantidade: produtoEmEdicao.quantidade,

        marca: produtoEmEdicao.marca ?? null,

        preco_original: Number(editarCusto.value),

        preco_venda: editarVenda.value === ""
            ? null
            : Number(editarVenda.value),

        unidade: editarUnidade.value || "UN",

        data_validade: String(produtoEmEdicao.data_validade).slice(0, 10)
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
        produtoEmEdicao = null;

        await carregarProdutos();

    } catch (erro) {
        console.error("Erro ao atualizar produto:", erro);

        alert("Não foi possível conectar ao servidor.");
    }
});

// Cancela a edição.
botaoCancelar.addEventListener("click", () => {
    formularioEdicao.hidden = true;

    formEditarProduto.reset();

    produtoEmEdicao = null;
});

// Exclui um produto.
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