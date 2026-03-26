🤖 Quantum Bot - Asesor Inteligente para WhatsApp
Quantum Bot es un asistente virtual automatizado para WhatsApp, diseñado para Quantum Mind Systems. Utiliza la potencia de Llama 3.3-70b (vía Groq) para ofrecer asesoría estratégica y administrativa a empresas en Venezuela, con un enfoque en normativas legales y optimización de procesos.

🚀 Características Principales
🧠 Memoria de Sesión: Mantiene el contexto individual para cada cliente (hasta 10 mensajes de historial).

⚡ Ultra Rápido: Potenciado por el motor de inferencia de Groq.

🛡️ Seguridad: Configuración mediante variables de entorno (.env) para proteger las API Keys.

🐳 Dockerizado: Listo para desplegar en cualquier servidor Linux con un solo comando.

⚖️ Enfoque Local: Configurado para responder dudas sobre SENIAT, IGTF, ISLR e IVA.

🛠️ Requisitos Previos
Antes de empezar, asegúrate de tener instalado:

Docker y Docker Compose.

Una API Key de Groq Cloud.

📦 Instalación y Configuración
Clona el repositorio:

Bash
git clone https://github.com/TU_USUARIO/mi-bot-whatsapp.git
cd mi-bot-whatsapp
Configura las variables de entorno:
Crea un archivo .env en la raíz del proyecto:

Bash
touch .env
Añade tu clave de Groq dentro del archivo:

Plaintext
GROQ_API_KEY=gsk_tu_clave_super_secreta_aqui
Despliega con Docker:

Bash
docker-compose up -d --build
Vincula tu WhatsApp:
Revisa los logs para escanear el código QR:

Bash
docker-compose logs -f
📂 Estructura del Proyecto
index.js: Lógica principal del bot y conexión con la IA.

Dockerfile: Configuración de la imagen de Linux y dependencias de Chromium.

docker-compose.yml: Gestión del contenedor y volúmenes de sesión.

.env: (No incluido en el repo) Almacena credenciales sensibles.

.wwebjs_auth/: Carpeta generada automáticamente para mantener la sesión activa.

🛡️ Seguridad y Buenas Prácticas
Este proyecto utiliza un archivo .gitignore para evitar subir información sensible. Nunca subas tu archivo .env o la carpeta .wwebjs_auth a repositorios públicos.

📝 Notas de Despliegue en Servidores (VPS)
Si despliegas en un servidor Linux, asegúrate de otorgar permisos a la carpeta de autenticación:

Bash
chmod -R 777 .wwebjs_auth