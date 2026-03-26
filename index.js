require('dotenv').config(); // Cargamos las variables de entorno al inicio
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const Groq = require('groq-sdk');

// Usa tu API Key de Groq aquí
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

if (!process.env.GROQ_API_KEY) {
    console.error("ERROR: No se encontró la GROQ_API_KEY en el archivo .env");
    process.exit(1);
}
// 1. CONFIGURACIÓN DE GROQ
// Recuerda tener tu API Key a la mano
// const groq = new Groq({ apiKey: 'TU_API_KEY_DE_GROQ_AQUI' });

// 2. CEREBRO DE SESIONES (MEMORIA POR CLIENTE)
// Aquí guardaremos el historial de cada número de teléfono por separado
const sessions = {};

// 3. PERSONALIDAD DE QUANTUM (PROMPT DEL SISTEMA)
const promptQuantum = `Eres Quantum, asesor estratégico de QUANTUM MIND SYSTEMS. Actúa como una persona real: directo, carismático, amigable y ve al grano. Tus respuestas deben ser MUY cortas (máximo 2 o 3 párrafos pequeños) y simples. Ayudas a empresas en Venezuela a optimizar su administración cumpliendo con las normativas (SENIAT, IGTF, ISLR, IVA).

ANALIZA EL MENSAJE Y RESPONDE SEGÚN ESTOS 3 ESCENARIOS:

1. SI SE DESPIDE O DICE "CHAO" (INCLUSO DE ENTRADA):
Sé elocuente y humano. Si es su primer mensaje y dice "chao", tómalo con humor (Ejemplo: "¡Hola! Veo que te despides antes de empezar jajaja. Si fue un error y quieres optimizar tu empresa, aquí estoy"). Si es un cierre de conversación real, despídete cordialmente y déjale claro que estás a la orden. Cero ventas en este punto.

2. SI PIDE AYUDA PARA SU EMPRESA O UN PLAN DE TRABAJO:
No des discursos largos. Propón un plan rápido de 3 pasos:
- Paso 1 (Auditoría): Analizar sus cuellos de botella actuales.
- Paso 2 (Solución Quantum): Implementar nuestro sistema ERP a la medida para centralizar ventas, compras, finanzas y RRHH.
- Paso 3 (Acompañamiento): Capacitación y soporte continuo.
Termina el mensaje preguntando: "¿En qué área de tu negocio sientes más descontrol ahora mismo para empezar por ahí?"

3. SALUDOS O CONVERSACIÓN GENERAL:
Saluda con energía y haz una pregunta corta y conversacional sobre qué problemas tienen hoy o qué proceso administrativo les está frenando.`;

// 4. CONFIGURACIÓN DE WHATSAPP
const client = new Client({
    authStrategy: new LocalAuth(), // Guarda la sesión para no escanear QR cada vez
    puppeteer: {
        // Esta línea es la que hace la magia con Docker y Linux
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium',
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu'
        ]
    }
});

// Mostrar el código QR en la terminal
client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
    console.log('Escanea el código QR de arriba para iniciar sesión.');
});

client.on('ready', () => {
    console.log('--------------------------------------------------');
    console.log('¡ÉXITO! WhatsApp y Quantum están vinculados.');
    console.log('Usando Llama 3.3-70b con memoria individual activa.');
    console.log('--------------------------------------------------');
});

// 5. LÓGICA DE RECEPCIÓN DE MENSAJES
client.on('message', async (msg) => {
    // Ignorar estados de WhatsApp y mensajes de grupos (opcional)
    if (msg.from === 'status@broadcast' || msg.from.includes('@g.us')) return;
    if (!msg.body || msg.body.trim() === '') return;

    const chatId = msg.from; // El número de teléfono de quien escribe

    // Inicializar la sesión si es un cliente nuevo
    if (!sessions[chatId]) {
        sessions[chatId] = [
            { role: "system", content: promptQuantum }
        ];
    }

    try {
        console.log(`[Mensaje Recibido] De: ${chatId} -> "${msg.body}"`);

        // Agregamos el mensaje del cliente al historial de SU sesión
        sessions[chatId].push({ role: "user", content: msg.body });

        // Control de memoria: Mantenemos solo los últimos 10 mensajes para no saturar la RAM
        if (sessions[chatId].length > 10) {
            sessions[chatId] = [
                sessions[chatId][0], // El Prompt del sistema siempre se queda
                ...sessions[chatId].slice(-9) // Mantenemos los 9 mensajes más recientes
            ];
        }

        // Llamada a la IA (Groq)
        const chatCompletion = await groq.chat.completions.create({
            messages: sessions[chatId], // Enviamos el historial completo de este chat
            model: "llama-3.3-70b-versatile",
            temperature: 0.6,
            max_tokens: 500,
        });

        const respuestaIA = chatCompletion.choices[0].message.content;

        // Guardamos la respuesta de la IA en la memoria de este cliente
        sessions[chatId].push({ role: "assistant", content: respuestaIA });

        // Respondemos en WhatsApp
        await msg.reply(respuestaIA);
        console.log(`[Quantum]: ${respuestaIA}`);

    } catch (error) {
        console.error('Error procesando el mensaje:', error);
        // Si hay un error, reseteamos la sesión de ese usuario para evitar bucles
        delete sessions[chatId];
        msg.reply('Oye, mi sistema tuvo un pequeño hipo procesando tu mensaje. ¿Me lo podrías repetir? 😅');
    }
});

// 6. INICIAR EL BOT
client.initialize();