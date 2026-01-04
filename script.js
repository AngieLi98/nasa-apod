const apiKey = "iUnmyJG6q8UgpBceHLPmjYwKba0kkRseEC0brPJM";

const mockAPOD = {
    title: "Error con el Servidor de la Nasa",
    url: "https://apod.nasa.gov/apod/image/2301/NGC1365_Hubble_1080.jpg",
    date: "2024-01-01",
    explanation: "En este momento no es posible conectarse con los servidores de la NASA desde tu red. La aplicación funciona correctamente y mostrará imágenes reales cuando la conexión esté disponible."
};


const today = new Date().toISOString().split("T")[0];
document.getElementById("fecha_evento").max = today;

let NasaApod = null;


function cargarAPOD(fecha) {

    const imageUrl = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}&date=${fecha}`;

    
    document.getElementById("titulo-dia").textContent = "Cargando imagen del espacio...";
    document.getElementById("fecha-dia").textContent = "";
    document.getElementById("explicacion-dia").textContent =
        "Intentando conectar con los servidores de la NASA 🚀";

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    fetch(imageUrl, { signal: controller.signal })
        .then(res => {
            clearTimeout(timeoutId);
            if (!res.ok) throw new Error("NASA API no disponible");
            return res.json();
        })
        .then(data => {

            if (data.media_type !== "image") {
                throw new Error("APOD no es una imagen");
            }

            NasaApod = {
                titulo: data.title,
                img: data.url,
                date: data.date,
                descripcion: data.explanation
            };

            mostrarAPOD(NasaApod);
        })
        .catch(() => {
            console.warn("Usando APOD simulado (Mock)");

            NasaApod = {
                titulo: mockAPOD.title,
                img: mockAPOD.url,
                date: mockAPOD.date,
                descripcion: mockAPOD.explanation
            };

            mostrarAPOD(NasaApod);
        });
}


function mostrarAPOD(data) {
    document.getElementById("imagen-dia").src = data.img;
    document.getElementById("titulo-dia").textContent = data.titulo;
    document.getElementById("fecha-dia").textContent = data.date;
    document.getElementById("explicacion-dia").textContent = data.descripcion;
}

function saveFavorite() {
    if (!NasaApod) {
        alert("Este APOD no puede guardarse.");
        return;
    }

    let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];
    const existe = favoritos.some(p => p.date === NasaApod.date);

    if (!existe) favoritos.push(NasaApod);

    localStorage.setItem("favoritos", JSON.stringify(favoritos));
    updateFavoritesList();
}

function updateFavoritesList() {
    const favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];
    const contenedor = document.getElementById("favoritos");

    contenedor.innerHTML = "";

    favoritos.forEach(item => {
        const div = document.createElement("div");
        div.innerHTML = `
            <h3>${item.titulo}</h3>
            <img src="${item.img}" width="200">
            <p>${item.date}</p>
            <button class="btnEliminar" onclick="deleteFavorite('${item.date}')">
                Eliminar
            </button>
        `;

        div.addEventListener("click", () => {
            cargarAPOD(item.date);
        });

        contenedor.appendChild(div);
    });
}

function deleteFavorite(date) {
    let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];
    favoritos = favoritos.filter(item => item.date !== date);
    localStorage.setItem("favoritos", JSON.stringify(favoritos));
    updateFavoritesList();
}

function clearAllFavorites() {
    localStorage.removeItem("favoritos");
    updateFavoritesList();
}


document.getElementById("fecha_evento").addEventListener("change", function () {
    if (this.value > today) {
        alert("No puedes elegir fechas futuras.");
        this.value = today;
        return;
    }
    cargarAPOD(this.value);
});


cargarAPOD(today);
updateFavoritesList();
