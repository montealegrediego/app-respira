const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = 5000;

app.use(express.json());
app.use(cors());

// Ruta para análisis general del conflicto
app.post('/analizar', async (req, res) => {
    const { version1, version2, nombre1, nombre2 } = req.body;
  
    if (!version1 || !version2 || !nombre1 || !nombre2) {
      return res.status(400).json({ error: 'Faltan datos en la solicitud.' });
    }
  
    let tipoDeConflicto = 'la comunicación';
    const textoCompleto = `${version1} ${version2}`.toLowerCase();
  
    if (/celos|desconfianza|infidelidad/.test(textoCompleto)) {
      tipoDeConflicto = 'los celos y la confianza';
    } else if (/límites|control|autonomía/.test(textoCompleto)) {
      tipoDeConflicto = 'los límites personales';
    } else if (/violencia|agresión|gritos|golpes/.test(textoCompleto)) {
      tipoDeConflicto = 'conflictos intensos o violencia en la relación';
    }
  
    const promptSistema = `
  Eres un psicólogo experto en relaciones de pareja. Tu tarea es analizar dos versiones de un conflicto con una mirada empática, clara y profesional. 
  Habla como un terapeuta experimentado: cercano, humano y que entiende el trasfondo emocional. Usa un lenguaje cálido, directo y sin tecnicismos innecesarios.
  
  Este conflicto parece estar relacionado con ${tipoDeConflicto}, pero también considera posibles causas y patrones subyacentes.
  
  Estructura tu respuesta con estos títulos (en mayúsculas y con dobles asteriscos):
  
  **ANÁLISIS GENERAL DEL CONFLICTO**  
  Haz un análisis profundo, no un resumen breve.  
  - Explica las causas emocionales y contextuales que podrían estar detrás.  
  - Menciona cómo cada persona interpretó la situación y qué necesidades no expresadas pueden estar implicadas.  
  - Añade herramientas de comunicación y resolución concretas adaptadas al caso (por ejemplo: técnicas de comunicación no violenta, ejercicios de escucha activa, acuerdos específicos).  
  - Las herramientas deben presentarse de forma práctica, como pasos o sugerencias claras para que ambos sepan cómo iniciar y sostener la conversación.
  
  **HERIDAS EMOCIONALES ACTIVADAS**  
  Indica las heridas emocionales que podrían haberse activado en cada persona.  
  No profundices aquí, solo nómbralas brevemente.
  
  ${nombre1}:  
  - Herida 1  
  - Herida 2  
  
  ${nombre2}:  
  - Herida 1  
  - Herida 2  
  
  **CONSEJOS PARA MEJORAR LA COMUNICACIÓN Y COMPRENSIÓN**  
  Sugiere acciones y actitudes para mejorar la conexión, basadas en el análisis anterior.
  
  **CIERRE INSPIRADOR**  
  Termina con un mensaje breve que deje sensación de esperanza y apertura.
  
  Escribe todo en español.
  `;
  
    try {
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'nousresearch/deephermes-3-llama-3-8b-preview:free',
          messages: [
            { role: 'system', content: promptSistema },
            { role: 'user', content: `Versión de ${nombre1}: ${version1}` },
            { role: 'user', content: `Versión de ${nombre2}: ${version2}` }
          ],
          max_tokens: 1500
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'http://localhost:5000',
            'X-Title': 'Resolución de Conflictos de Pareja'
          }
        }
      );
  
      const fullText = response.data.choices[0].message.content;
  
      const sintesisMatch = fullText.match(/\*\*ANÁLISIS GENERAL DEL CONFLICTO\*\*\s*([\s\S]*?)\*\*HERIDAS EMOCIONALES ACTIVADAS\*\*/i);
      const heridasMatch = fullText.match(/\*\*HERIDAS EMOCIONALES ACTIVADAS\*\*\s*([\s\S]*?)\*\*CONSEJOS PARA MEJORAR LA COMUNICACIÓN Y COMPRENSIÓN\*\*/i);
      const consejosMatch = fullText.match(/\*\*CONSEJOS PARA MEJORAR LA COMUNICACIÓN Y COMPRENSIÓN\*\*\s*([\s\S]*?)\*\*CIERRE INSPIRADOR\*\*/i);
      const cierreMatch = fullText.match(/\*\*CIERRE INSPIRADOR\*\*\s*([\s\S]*)/i);
  
      const sintesis = sintesisMatch?.[1]?.trim() || 'Análisis no disponible.';
      const heridas = heridasMatch?.[1]?.trim() || 'Heridas no disponibles.';
      const consejos = consejosMatch?.[1]?.trim() || 'Consejos no disponibles.';
      const cierre = cierreMatch?.[1]?.trim() || 'Cierre no disponible.';
  
      res.json({ sintesis, heridas, consejos, cierre });
  
    } catch (error) {
      console.error('Error:', error.response ? error.response.data : error.message);
      res.status(500).json({ error: 'Error al procesar la solicitud', details: error.message });
    }
  });

app.post('/heridas', async (req, res) => {
    const { persona, enfoque, nombre1, nombre2, version1, version2 } = req.body;
  
    if (!persona || !enfoque || !nombre1 || !nombre2 || !version1 || !version2) {
      return res.status(400).json({ error: 'Faltan datos' });
    }
  
    const nombre = persona === 'PersonaUno' ? nombre1 : nombre2;
    const version = persona === 'PersonaUno' ? version1 : version2;
  
    let prompt = '';
  
    if (enfoque === 'psicologico') {
      prompt = `Eres un psicólogo experto en relaciones de pareja. Tu tarea es explorar las heridas emocionales más relevantes que podrían estar activas en ${nombre}, a partir de su versión del conflicto.
  
  Habla en un tono profesional, cálido y respetuoso, como un terapeuta que acompaña sin juzgar. Usa un lenguaje claro, cercano y directo. No des diagnósticos, sino comprensiones.
  
  Versión de ${nombre}: ${version}
  
  Estructura tu análisis así:
  
  **Heridas principales:**  
  Enumera de 2 a 4 heridas que puedan estar activas. Por cada una, explica qué la activa, cómo puede haberse formado, y qué reacciones puede generar.
  
  **Reflexiones para sanar:**  
  Sugiere caminos de autorreflexión o actitudes que podrían ayudar a cuidar estas heridas y crecer dentro del vínculo.`;
    } else if (enfoque === 'espiritual') {
      prompt = `Eres un guía sabio en el camino emocional y espiritual. Tu tarea es ayudar a ${nombre} a explorar desde una mirada energética y emocional profunda las heridas que podrían estar activas en su interior, según lo vivido.
  
  Habla con sensibilidad, como alguien que acompaña procesos del alma con amor y respeto. Usa un lenguaje poético pero claro.
  
  Versión de ${nombre}: ${version}
  
  Estructura tu mensaje así:
  
  **Energías en movimiento:**  
  Describe las emociones y bloqueos que parecen estar activos. Menciona memorias o aprendizajes desde un nivel más profundo.
  
  **Invitación a sanar:**  
  Ofrece una reflexión simbólica o espiritual que ayude a mirar sus heridas con compasión. Puedes incluir visualizaciones o rituales sencillos.`;
    } else {
      return res.status(400).json({ error: 'Enfoque no válido' });
    }
  
    try {
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'nousresearch/deephermes-3-llama-3-8b-preview:free',
          messages: [{ role: 'system', content: prompt }],
          max_tokens: 1200,
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'http://localhost:5000',
            'X-Title': 'Exploración de Heridas'
          }
        }
      );
  
      const resultado = response.data.choices[0].message.content;
      res.json({ heridas: resultado });
  
    } catch (error) {
      console.error('Error generando heridas:', error.response?.data || error.message);
      res.status(500).json({ error: 'Error al generar heridas', details: error.message });
    }
  });

app.listen(port, '0.0.0.0', () => {
  console.log(`✅ Backend corriendo en http://localhost:${port}`);
});

