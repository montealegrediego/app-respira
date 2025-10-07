// mediadorAgente.js

const axios = require('axios');

const analizarConflicto = async ({ version1, version2, nombre1, nombre2 }) => {
  const textoCompleto = `${version1} ${version2}`.toLowerCase();

  // 1. Detectar tipo de conflicto
  let tipoDeConflicto = 'la comunicación';
  if (/celos|desconfianza|infidelidad/.test(textoCompleto)) {
    tipoDeConflicto = 'los celos y la confianza';
  } else if (/límites|control|autonomía/.test(textoCompleto)) {
    tipoDeConflicto = 'los límites personales';
  } else if (/violencia|agresión|gritos|golpes/.test(textoCompleto)) {
    tipoDeConflicto = 'conflictos intensos o violencia en la relación';
  }

  // 2. Armar prompt dinámico
  const promptSistema = `
Eres un psicólogo experto en relaciones de pareja. Tu rol es el de mediador imparcial, cálido y humano.
Analiza este conflicto relacionado con ${tipoDeConflicto} y responde con los siguientes apartados:

---

**Síntesis del conflicto:**  
Resume lo vivido por ${nombre1} y ${nombre2} con neutralidad y empatía.

---

**Heridas emocionales activadas:**  
Identifica qué heridas parecen activas en cada uno, separadas por persona.

*${nombre1}:*  
- Herida 1  
- Herida 2

*${nombre2}:*  
- Herida 1  
- Herida 2

---

**Consejos prácticos para abordar el conflicto:**  
Incluye sugerencias de comunicación, empatía y límites.

---

**Cierre inspirador:**  
Cierra con una frase que transmita reconciliación y crecimiento mutuo.
Escribe en español.
`;

  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'nousresearch/deephermes-3-llama-3-8b-preview',
        messages: [
          { role: 'system', content: promptSistema },
          { role: 'user', content: `Versión de ${nombre1}: ${version1}` },
          { role: 'user', content: `Versión de ${nombre2}: ${version2}` }
        ],
        max_tokens: 1500,
        temperature: 0.9,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://montealegrediego.github.io', // ⚠️ cambia por tu URL o localhost si estás en local
          'X-Title': 'Agente Mediador Respira'
        }
      }
    );

    return response.data.choices[0].message.content;

  } catch (error) {
    console.error(
      'Error desde el agente:',
      error.response?.data || error.message
    );

    // Mostrar información más clara en consola para debug
    if (error.response?.status === 401) {
      console.error('⚠️  Error 401: revisa que el token OpenRouter sea válido y tenga permisos.');
    }

    throw new Error('Error al ejecutar el agente de mediación.');
  }
};

module.exports = { analizarConflicto };
