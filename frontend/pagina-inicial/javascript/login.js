const API_URL = "http://localhost:3000/usuarios/login";

const formulario = document.getElementById("formLogin");
const mensagemErro = document.getElementById("mensagemErro");

formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const senha = document.getElementById("senha").value;

    if (!email || !senha) {
        mensagemErro.textContent = "Informe o e-mail e a senha.";
        return;
    }

    try {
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

        if (!resposta.ok) {
            mensagemErro.textContent = dados.mensagem || "E-mail ou senha incorretos.";
            return;
        }

        // Guarda o token para utilizar nas próximas requisições.
        sessionStorage.setItem("tokenSemPerda", dados.token);

        // Guarda os dados básicos do usuário.
        sessionStorage.setItem(
            "usuarioSemPerda",
            JSON.stringify(dados.usuario)
        );

        window.location.href = "./produtos.html";

    } catch (erro) {
        mensagemErro.textContent = "Não foi possível conectar ao servidor.";
        console.error("Erro no login:", erro);
    }
});