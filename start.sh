#!/bin/bash

echo "🔍 Verificando entorno..."

# Verifica Node y npm
if ! command -v node &> /dev/null || ! command -v npm &> /dev/null
then
    echo "❌ Node.js o npm no están instalados. Aborta."
    exit 1
fi

echo "🧩 Node version: $(node -v)"
echo "📦 npm version: $(npm -v)"

# Instala dependencias si no existen
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
else
    echo "✅ Dependencias ya instaladas"
fi

# Ejecuta servidor de desarrollo
echo "🚀 Iniciando Vite..."
npm run dev
