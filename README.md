# Retro Arcade

Central de jogos clássicos instalável para **Windows** e **Android**, com
biblioteca organizada por consoles, minijogos originais e carregador de
arquivo próprio. **Não inclui ROMs nem BIOS comerciais** — cada pessoa
carrega os arquivos que já tem no próprio aparelho, e eles ficam no
aparelho.

**Desenvolvido por A.P Studio Dev**

## Recursos

- Biblioteca dinâmica separada por console, em lista ou carrossel
- Busca, favoritos e recentes
- Save state com foto da tela e "continuar de onde parei"
- Tela cheia automática ao abrir um jogo
- Configurações de sistema, vídeo, controles e biblioteca
- Responsivo para celular, computador e Smart TV
- Atualização automática pelas Releases deste repositório

## Instalação

Baixe a versão mais recente na aba **Releases**:

- **Windows:** instalador `.exe`
- **Android:** arquivo `.apk`

Como é um programa independente, o Windows e o Android podem mostrar um
aviso de segurança na primeira instalação. Isso é esperado em programas
sem certificado de assinatura pago.

## Privacidade

O Retro Arcade não pede cadastro nem login. Seus jogos, saves,
favoritos e configurações ficam salvos somente no seu aparelho.

## Estrutura do projeto

| Pasta/arquivo | O que é |
|---|---|
| `www/` | O sistema completo (HTML/CSS/JS) usado nos dois apps |
| `electron/` | App Windows |
| `android/` | App Android (Capacitor) |
| `resources/` | Ícones e imagens da tela de abertura |
