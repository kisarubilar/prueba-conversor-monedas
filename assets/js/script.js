const apiURL = "https://mindicador.cl/api";
const inputMonto = document.getElementById("monto");
const selectMoneda = document.getElementById("moneda");
const btnBuscar = document.getElementById("btn-buscar");
const divResultado = document.getElementById("resultado");

let miGrafico = null; // Variable global para guardar la instancia del gráfico

// Requerimiento 1, 2 y 4: Convertir moneda consumiendo la API
btnBuscar.addEventListener("click", async () => {
  const montoCLP = Number(inputMonto.value);
  const tipoMoneda = selectMoneda.value;

  // Validaciones del formulario
  if (!montoCLP || montoCLP <= 0) {
    divResultado.innerHTML = `<span class="error">Por favor, ingresa un monto válido.</span>`;
    return;
  }

  if (!tipoMoneda) {
    divResultado.innerHTML = `<span class="error">Por favor, selecciona una moneda.</span>`;
    return;
  }

  try {
    // 1. Petición a la API usando fetch
    const res = await fetch(`${apiURL}/${tipoMoneda}`);
    
    if (!res.ok) {
      throw new Error("No se pudo obtener la información de la API.");
    }

    const data = await res.json();
    
    // Obtenemos el valor actual (el primer elemento de la serie es el más reciente)
    const valorActual = data.serie[0].valor;
    const resultadoConversion = (montoCLP / valorActual).toFixed(2);

    // Renderizamos el resultado en el DOM
    divResultado.textContent = `Resultado: $${resultadoConversion}`;

    // 2. Requerimiento 5: Renderizar el gráfico con los últimos 10 días
    renderizarGrafico(data.serie);

  } catch (error) {
    // Captura de errores en el DOM
    divResultado.innerHTML = `<span class="error">Error: ${error.message}</span>`;
  }
});

// Función para preparar los datos e invocar Chart.js
function renderizarGrafico(serie) {
  // Extraemos únicamente los últimos 10 días
  const ultimos10Dias = serie.slice(0, 10).reverse();

  // Mapeamos las fechas (formateadas YYYY-MM-DD) y los valores
  const labels = ultimos10Dias.map((item) => item.fecha.split("T")[0]);
  const valores = ultimos10Dias.map((item) => item.valor);

  const ctx = document.getElementById("grafico-historial").getContext("2d");

  // Destruir el gráfico anterior si ya existía uno para evitar solapamientos
  if (miGrafico) {
    miGrafico.destroy();
  }

  // Crear nuevo gráfico usando Chart.js
  miGrafico = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Historial últimos 10 días",
          data: valores,
          borderColor: "#ff6384",
          backgroundColor: "rgba(255, 99, 132, 0.2)",
          borderWidth: 2,
          pointRadius: 3,
          tension: 0.1
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: "top"
        }
      },
      scales: {
        y: {
          beginAtZero: false
        }
      }
    }
  });
}