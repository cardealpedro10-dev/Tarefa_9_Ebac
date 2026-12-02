const API_URL = "https://6b102361c997849d0c517224.mockapi.io/cliente";

// Seletores do DOM (ajuste os IDs caso o seu index.html use nomes diferentes)
const formCliente = document.getElementById("form-cliente");
const inputNome = document.getElementById("nome");
const inputEmail = document.getElementById("email");
const listaClientes = document.getElementById("lista-clientes");
const statusMensagem = document.getElementById("status-mensagem");

function setStatus(mensagem, tipo = "info") {
  if (!statusMensagem) return;
  statusMensagem.textContent = mensagem;
  statusMensagem.dataset.tipo = tipo;
}

function escaparHtml(texto) {
  const div = document.createElement("div");
  div.textContent = texto ?? "";
  return div.innerHTML;
}

// 1. READ (GET) - Busca e renderiza os clientes cadastrados
async function carregarClientes() {
  if (!listaClientes) return;

  setStatus("Carregando clientes...", "loading");
  listaClientes.innerHTML = "";

  try {
    const resposta = await fetch(API_URL, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ao buscar clientes: ${resposta.status}`);
    }

    const clientes = await resposta.json();
    renderizarClientes(clientes);
    setStatus(`Total de clientes: ${clientes.length}`, "sucesso");
  } catch (erro) {
    console.error("Falha no GET:", erro);
    setStatus("Não foi possível carregar os clientes. Verifique a conexão ou a URL da API.", "erro");
    listaClientes.innerHTML = `<li>Erro ao carregar dados.</li>`;
  }
}

// Renderiza cada item da lista na tela com botão de excluir
function renderizarClientes(clientes) {
  listaClientes.innerHTML = "";

  if (!Array.isArray(clientes) || clientes.length === 0) {
    listaClientes.innerHTML = `<li>Nenhum cliente cadastrado ainda.</li>`;
    return;
  }

  clientes.forEach((cliente) => {
    const item = document.createElement("li");
    item.dataset.id = cliente.id;

    const nomeSeguro = escaparHtml(cliente.name || cliente.nome || "Sem nome");
    const emailSeguro = escaparHtml(cliente.email || "");

    item.innerHTML = `
      <div>
        <strong>${nomeSeguro}</strong>
        ${emailSeguro ? `<span>(${emailSeguro})</span>` : ""}
        <small>ID: ${escaparHtml(cliente.id)}</small>
      </div>
      <button type="button" class="btn-excluir" data-id="${escaparHtml(cliente.id)}">
        Excluir
      </button>
    `;

    const botaoExcluir = item.querySelector(".btn-excluir");
    botaoExcluir.addEventListener("click", () => {
      excluirCliente(cliente.id, nomeSeguro);
    });

    listaClientes.appendChild(item);
  });
}

// 2. CREATE (POST) - Envia um novo cliente para o MockAPI
async function criarCliente(event) {
  event.preventDefault();

  const nomeDigitado = inputNome ? inputNome.value.trim() : "";
  const emailDigitado = inputEmail ? inputEmail.value.trim() : "";

  if (!nomeDigitado) {
    setStatus("Informe o nome do cliente antes de salvar.", "erro");
    if (inputNome) inputNome.focus();
    return;
  }

  // Envia 'name' (compatível com o schema padrão do MockAPI) e 'email' se preenchido
  const payload = {
    name: nomeDigitado,
  };

  if (emailDigitado) {
    payload.email = emailDigitado;
  }

  setStatus("Salvando cliente...", "loading");

  try {
    const resposta = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ao criar cliente: ${resposta.status}`);
    }

    const clienteCriado = await resposta.json();
    console.log("Cliente criado com sucesso:", clienteCriado);

    if (formCliente) {
      formCliente.reset();
    }

    setStatus(`Cliente "${nomeDigitado}" cadastrado com sucesso!`, "sucesso");
    await carregarClientes();
  } catch (erro) {
    console.error("Falha no POST:", erro);
    setStatus("Erro ao cadastrar cliente.", "erro");
  }
}

// 3. DELETE (DELETE) - Remove um cliente específico pelo ID
async function excluirCliente(id, nomeCliente = "") {
  if (!id) return;

  setStatus(`Excluindo cliente ${nomeCliente || `#${id}`}...`, "loading");

  try {
    const resposta = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    if (!resposta.ok) {
      throw new Error(`Erro HTTP ao excluir cliente: ${resposta.status}`);
    }

    console.log(`Cliente ID ${id} excluído.`);
    setStatus(`Cliente removido com sucesso.`, "sucesso");
    await carregarClientes();
  } catch (erro) {
    console.error("Falha no DELETE:", erro);
    setStatus("Erro ao excluir cliente.", "erro");
  }
}

// Inicialização quando o DOM estiver pronto
document.addEventListener("DOMContentLoaded", () => {
  if (formCliente) {
    formCliente.addEventListener("submit", criarCliente);
  }
  carregarClientes();
});

 
