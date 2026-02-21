const chave = "f6727af02aea4e55b8e173521262102";

const loader = document.getElementById("loader");
const input = document.querySelector(".input-cidade");
const sugestoesLista = document.querySelector(".sugestoes");
const botaoBusca = document.querySelector(".botao-busca");
const botaoGPS = document.querySelector(".botao-gps");
const resultadoDiv = document.querySelector(".resultado");
const imagemClimaDiv = document.querySelector(".imagem-clima");

// Buscar clima
async function buscarCidade(query) {
    loader.style.display = "block";
    try {
        const url = isNaN(query) ?
            `https://api.weatherapi.com/v1/current.json?key=${chave}&q=${encodeURIComponent(query)}&lang=pt`
            : `https://api.weatherapi.com/v1/current.json?key=${chave}&q=${query}&lang=pt`;

        const res = await fetch(url);
        const dados = await res.json();
        loader.style.display = "none";

        if (dados.error) { alert("Cidade não encontrada!"); return; }

        mostrarDados(dados);

    } catch (erro) {
        loader.style.display = "none";
        alert("Erro ao buscar dados");
        console.error(erro);
    }
}

// Mostrar dados
function mostrarDados(dados) {
    resultadoDiv.style.display = "block";

    document.querySelector(".cidade-tempo").innerText =
        `${dados.location.name} - ${dados.location.region}, ${dados.location.country}`;
    document.querySelector(".temp").innerText =
        Math.round(dados.current.temp_c) + "°C";
    document.querySelector(".texto-previsao").innerText =
        dados.current.condition.text;
    document.querySelector(".icone-previsao").src =
        "https:" + dados.current.condition.icon;
    document.querySelector(".umidade").innerText = dados.current.humidity + "%";
    document.querySelector(".sensacao").innerText = Math.round(dados.current.feelslike_c) + "°C";
    document.querySelector(".vento").innerText = dados.current.wind_kph + " km/h " + dados.current.wind_dir;
    document.querySelector(".visibilidade").innerText = dados.current.vis_km + " km";
    document.querySelector(".chuva").innerText = dados.current.precip_mm + " mm";

    atualizarClimaVisual(dados.current.condition.text);
}

// Fundo dinâmico
// 🎨 Fundo dinâmico + imagem de clima
function atualizarClimaVisual(condicao) {
    const corpo = document.body;
    const imagemDiv = document.querySelector(".imagem-clima");
    const cond = condicao.toLowerCase();

    // Fundo da página
    if (cond.includes("chuva") || cond.includes("aguaceiros") || cond.includes("tormenta")) {
        corpo.style.background = "linear-gradient(to right, #373B44, #4286f4)";
    } else if (cond.includes("nublado") || cond.includes("neblina") || cond.includes("encoberto")) {
        corpo.style.background = "linear-gradient(to right, #757f9a, #d7dde8)";
    } else if (cond.includes("sol") || cond.includes("limpo") || cond.includes("claro")) {
        corpo.style.background = "linear-gradient(to right, #f7971e, #ffd200)";
    } else if (cond.includes("neve")) {
        corpo.style.background = "linear-gradient(to right, #e6e9f0, #eef1f5)";
    } else {
        corpo.style.background = "linear-gradient(to right, #4facfe, #00f2fe)";
    }

    // Imagem de clima
    let url = "https://images.unsplash.com/photo-1499346030926-9a72daac6c63"; // padrão
    if (cond.includes("chuva") || cond.includes("aguaceiros") || cond.includes("tormenta")) {
        url = "https://images.unsplash.com/photo-1501594907352-04cda38ebc29";
    } else if (cond.includes("nublado") || cond.includes("neblina") || cond.includes("encoberto")) {
        url = "https://images.unsplash.com/photo-1501630834273-4b5604d2ee31";
    } else if (cond.includes("sol") || cond.includes("limpo") || cond.includes("claro")) {
        url = "https://images.unsplash.com/photo-1501973801540-537f08ccae7b";
    } else if (cond.includes("neve")) {
        url = "https://images.unsplash.com/photo-1608889175123-8ee362201f39";
    }

    imagemDiv.style.transition = "background-image 0.8s ease-in-out";
    imagemDiv.style.backgroundImage = `url('${url}')`;
    imagemDiv.style.backgroundSize = "cover";
    imagemDiv.style.backgroundPosition = "center";
    imagemDiv.style.borderRadius = "15px";
}
// Autocomplete
input.addEventListener("input", async () => {
    const texto = input.value.trim();
    if (texto.length < 2) { sugestoesLista.innerHTML = ""; return; }

    try {
        const res = await fetch(`https://api.weatherapi.com/v1/search.json?key=${chave}&q=${encodeURIComponent(texto)}`);
        const dados = await res.json();
        sugestoesLista.innerHTML = "";

        dados.slice(0, 6).forEach(cidade => {
            const li = document.createElement("li");
            li.textContent = `${cidade.name}, ${cidade.region} (${cidade.country})`;
            li.addEventListener("click", () => {
                input.value = `${cidade.name}, ${cidade.region}`;
                sugestoesLista.innerHTML = "";
                buscarCidade(`${cidade.name},${cidade.region}`);
            });
            sugestoesLista.appendChild(li);
        });
    } catch (erro) { console.error("Erro autocomplete:", erro); }
});

// Enter e botão
input.addEventListener("keypress", e => { if (e.key === "Enter") { buscarCidade(input.value); sugestoesLista.innerHTML = ""; } });
botaoBusca.addEventListener("click", () => { if (input.value) { buscarCidade(input.value); sugestoesLista.innerHTML = ""; } else alert("Digite uma cidade!"); });

// GPS
botaoGPS.addEventListener("click", () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(pos => {
            buscarCidade(`${pos.coords.latitude},${pos.coords.longitude}`);
        });
    } else alert("Geolocalização não suportada.");
});

// Fechar sugestões clicando fora
document.addEventListener("click", e => { if (!e.target.closest(".busca")) sugestoesLista.innerHTML = ""; });