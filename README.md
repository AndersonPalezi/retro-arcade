# Retro Arcade

Central de jogos clássicos instalável para **Windows** e **Android**, com
biblioteca por consoles, 4 minijogos originais e carregador de arquivo
próprio via EmulatorJS. **Não inclui ROMs nem BIOS comerciais** — cada
pessoa carrega os arquivos que já tem no próprio aparelho.

**Desenvolvido por A.P Studio Dev** · Versão 6.1 · 30/12/2026

## O que tem neste projeto

| Pasta/arquivo | O que é |
|---|---|
| `www/` | O sistema completo (HTML/CSS/JS) usado nos dois apps |
| `electron/` | App Windows (janela própria + tela de abertura) |
| `android/` | App Android (Capacitor) com ícone e splash personalizados |
| `build/icon.ico` | Ícone do Windows em vários tamanhos (16–256 px) |
| `resources/` | Ícones Android por densidade e imagens da tela de abertura |
| `.github/workflows/` | Compilação automática no GitHub (Windows + Android) |

## Jeito mais fácil: compilar no GitHub (sem instalar nada)

1. Crie um repositório no seu GitHub (pode ser privado) e envie esta pasta
   inteira para ele.
2. Abra a aba **Actions** do repositório. Os dois fluxos rodam sozinhos a
   cada envio para a branch `main` (ou clique em **Run workflow**):
   - **Compilar instalador Windows** → gera
     `Retro-Arcade-Instalador-Windows.exe`
   - **Compilar APK Android** → gera `Retro-Arcade.apk`
3. Quando terminar (ícone verde), abra a execução e baixe os arquivos na
   seção **Artifacts**, no fim da página.
4. Envie o `.exe` para quem usa Windows e o `.apk` para quem usa Android.

> Para o APK sair sempre com a mesma assinatura (e atualizar por cima sem
> desinstalar), crie uma chave sua e guarde nos *secrets* do repositório:
> `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
> `ANDROID_KEY_ALIAS` e `ANDROID_KEY_PASSWORD`. Sem esses secrets, o fluxo
> gera uma chave temporária a cada compilação — o APK instala normalmente,
> mas uma versão nova pode pedir para desinstalar a anterior.
> **Nunca publique sua chave (`.keystore`) num repositório público.**

## Avisos honestos de instalação

- **Windows:** como o instalador não tem certificado de assinatura pago, o
  Windows pode mostrar a tela azul do **SmartScreen** ("O Windows protegeu
  o computador"). Clique em **Mais informações → Executar assim mesmo**.
  Isso é esperado em programas independentes sem certificado.
- **Android:** ao abrir o `.apk`, o celular pode pedir permissão para
  **instalar apps de fontes desconhecidas** (do navegador ou do gerenciador
  de arquivos). Autorize só para concluir a instalação. O Play Protect pode
  mostrar um aviso parecido — toque em **Instalar mesmo assim**.
- Os dois apps precisam de **internet na primeira vez** em cada console,
  para baixar o núcleo do emulador da rede oficial do EmulatorJS. Os
  minijogos originais funcionam sem internet.

## Compilar no seu computador (opcional)

Pré-requisitos: Node.js 20+; para o Android, JDK 17 e Android SDK 34.

```bash
npm install

# Instalador Windows (.exe) — sai na pasta dist/
npm run dist:win

# APK Android — sai em android/app/build/outputs/apk/release/
npx cap sync android
cd android && ./gradlew assembleRelease
```

O APK de release precisa de uma chave de assinatura: crie o arquivo
`keystore.properties` na raiz (ele está no `.gitignore`, não vai para o
GitHub) com `storeFile`, `storePassword`, `keyAlias` e `keyPassword`.
Sem ele, o Gradle usa a chave de depuração, que também instala direto.

## Ícone e tela de abertura

O ícone roxo do console portátil é o mesmo no atalho, na barra de tarefas
do Windows e na tela inicial do Android (ícone adaptativo em todas as
densidades). Ao abrir, os dois apps mostram a tela de abertura roxa com o
nome **Retro Arcade** e o crédito **Desenvolvido por A.P Studio Dev**, no mesmo visual do sistema.

## Atualização automática (Versão 6.1)

Instalar é uma vez só. Daí em diante:

- **Windows:** ao abrir, o app consulta as **Releases** deste repositório
  (`electron-updater`), baixa a versão nova em segundo plano com barra de
  progresso e mostra o botão **“Reiniciar para atualizar”**. Biblioteca,
  favoritos e configurações ficam intactos — nunca precisa desinstalar.
  O instalador fecha o app se ele estiver aberto antes de sobrescrever.
- **Android:** ao abrir, o app consulta a mesma Release e, se houver
  versão nova, mostra o aviso com botão para baixar o APK e **instalar
  por cima** (mesma assinatura sempre). Atualização silenciosa no celular
  só existe pela Play Store.

### Para ligar de verdade (uma vez só, no GitHub)

1. Crie o repositório **público** `AndersonPalezi/retro-arcade`
   e envie esta pasta inteira para ele (branch `main`). Público é
   necessário para o app baixar a atualização sem login/senha.
2. Nos **Settings → Secrets and variables → Actions** do repositório,
   cadastre a chave de assinatura do Android — **a mesma que assinou o
   APK até a 6.1, para sempre** (se trocar a chave, o celular recusa
   instalar por cima e pede para desinstalar):
   `ANDROID_KEYSTORE_BASE64` (o arquivo `.keystore` em base64),
   `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`,
   `ANDROID_KEY_PASSWORD`. Nunca suba o `.keystore` no repositório.
3. Publique a primeira versão: crie a tag **`v6.1.0`** e envie
   (`git tag v6.1.0 && git push origin v6.1.0`). O workflow
   **“Publicar versão (atualização automática)”** compila e cria a
   Release com o instalador `.exe`, o `latest.yml`, o `.blockmap` e o
   `.apk` — são esses arquivos que o app usa para se atualizar.
4. Para cada versão nova: suba o número em `package.json` (`version`),
   em `android/app/build.gradle` (`versionCode` +1 e `versionName`) e na
   página (`APP_VERSION` no `www/index.html`), crie a tag nova
   (ex.: `v6.2.0`) e envie. Quem já tem o app recebe sozinho.

> Enquanto o repositório/Release não existir, o app tenta verificar, não
> encontra a fonte e segue funcionando normalmente. Nada trava e nada é
> apagado — só a atualização automática fica esperando esse passo.

### Correção do instalador (erro da 5.2)

O erro “ao abrir o arquivo para gravação” em
`resources\app.asar.unpacked\node_modules\@capacitor\splash-screen\android\build\intermediates\...`
acontecia porque o Capacitor (ferramenta do Android) estava como
dependência de execução e o lixo de build dele ia dentro do app Windows,
com caminho longo demais. Na 6.0 o Capacitor virou `devDependency`, o
pacote Windows só carrega `electron-updater`, e o instalador
(electron-builder/NSIS) fecha o app em execução antes de sobrescrever.
