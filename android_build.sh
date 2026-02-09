
#!/data/data/com.termux/files/usr/bin/bash

echo "🚀 FlowPad AI: Preparando ambiente para APK no Termux..."

# 1. Atualizar pacotes
pkg update && pkg upgrade -y

# 2. Instalar Node.js e Java (necessário para o Bubblewrap)
pkg install nodejs-lts openjdk-17 -y

# 3. Instalar o Bubblewrap CLI globalmente
npm install -g @bubblewrap/cli

echo "✅ Ambiente pronto!"
echo ""
echo "⚠️ PASSO OBRIGATÓRIO ANTES DE GERAR O APK:"
echo "--------------------------------------------------"
echo "1. Hospeda o teu código (Vercel, Netlify, ou GitHub Pages)."
echo "2. URL Exemplo: https://teu-flowpad.vercel.app"
echo ""
echo "📝 COMANDOS NO TERMUX:"
echo "1. bubblewrap init --manifest https://teu-flowpad.vercel.app/manifest.json"
echo "2. bubblewrap build"
echo ""
echo "🛡️ PARA O APK PARECER NATIVO (SEM BARRA DE ENDEREÇO):"
echo "Após o build, o Bubblewrap vai dar-te um código 'SHA-256 Fingerprint'."
echo "Cria um ficheiro em: teu-site.com/.well-known/assetlinks.json"
echo "Conteúdo base:"
echo '[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.teu.app",
    "sha256_cert_fingerprints": ["TEU_FINGERPRINT_AQUI"]
  }
}]'
echo "--------------------------------------------------"
