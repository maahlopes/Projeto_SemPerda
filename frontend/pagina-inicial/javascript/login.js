const API_URL = "http://localhost:3000/usuarios/login";

// Elementos do formulário.
const formulario = document.getElementById("formLogin");
const mensagemErro = document.getElementById("mensagemErro");

// Realiza o login.
formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    // Captura os dados informados.
    const email = document.getElementById("email").value.trim().toLowerCase();
    const senha = document.getElementById("senha").value;

    // Verifica se os campos foram preenchidos.
    if (!email || !senha) {
        mensagemErro.textContent = "Informe o e-mail e a senha.";
        return;
    }

    try {
        // Envia os dados para o backend.
        const resposta = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                senha
            })
        });

        const dados = await resposta.json();

        // Verifica se o login foi realizado.
        if (!resposta.ok) {
            mensagemErro.textContent =
                dados.mensagem || "E-mail ou senha incorretos.";

            return;
        }

        // Verifica se o backend retornou os dados do usuário.
        if (!dados.usuario || !dados.usuario.id_usuario) {
            mensagemErro.textContent =
                "Não foi possível obter os dados do usuário.";

            return;
        }

        // Guarda os dados básicos do usuário na sessão.
        sessionStorage.setItem(
            "usuarioSemPerda",
            JSON.stringify(dados.usuario)
        );

        // Redireciona para a página de produtos.
        window.location.href = "./produtos.html";

    } catch (erro) {
        mensagemErro.textContent =
            "Não foi possível conectar ao servidor.";

        console.error("Erro ao realizar login:", erro);
    }
});