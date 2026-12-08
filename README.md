# Margem — espaço de escrita

<p align="center">
  <strong>Um lugar calmo para as palavras.</strong><br>
  Seus textos ficam com você.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-em%20evolu%C3%A7%C3%A3o-58765e" alt="Status: em evolução">
  <img src="https://img.shields.io/badge/HTML5-CSS3%20%7C%20JavaScript-6b8b70" alt="HTML, CSS e JavaScript">
  <img src="https://img.shields.io/badge/PWA-Manifest%20%2B%20Service%20Worker-465b4b" alt="Recursos PWA">
</p>

---

## Sobre o projeto

**Margem** é um espaço digital de escrita individual para criar, editar e organizar textos sem conta ou serviço de nuvem. A interface se adapta a telas menores e a aplicação pode ser reaberta offline depois de um primeiro carregamento com internet.

Esta versão é um aplicativo estático. Não há backend, banco de dados remoto nem sincronização entre dispositivos.

## O que você pode fazer

### Escrever e formatar

- Criar uma página em branco, começar um diário com a data atual ou capturar uma ideia.
- Aplicar negrito, itálico, sublinhado, título, parágrafos e listas numeradas ou com marcadores pela barra do editor.
- Ativar ou desativar os atalhos de teclado nas opções do editor. Com eles ativos, use **Ctrl/⌘ + B** para negrito, **Ctrl/⌘ + I** para itálico e **Ctrl/⌘ + U** para sublinhado; há também combinações para título e listas.
- Copiar um texto inteiro ou trecho selecionado. Em aplicativos compatíveis com texto formatado, a cópia preserva estilos, parágrafos, listas, acentos e pontuação; também é fornecida uma versão em texto simples.
- Inserir uma imagem escolhendo um arquivo ou colando uma imagem copiada. Selecione a imagem no editor para ajustar sua largura a 25%, 50%, 75% ou 100% da página.
- Acompanhar a contagem de palavras e o estado de salvamento no dispositivo.

### Organizar a biblioteca

- Navegar por todos os textos, recentes, favoritos e pastas.
- Criar pastas para livros ou projetos. Cada documento dentro da pasta pode ser uma página ou capítulo.
- Mover um documento para uma pasta ou devolvê-lo à biblioteca pelo editor, cartão ou lista de capítulos.
- Reordenar capítulos e renomear pastas. Excluir uma pasta devolve seus documentos à biblioteca; os textos não são apagados junto com ela.
- Clicar na marca **Margem** no cabeçalho para voltar à tela inicial. Alterações pendentes são salvas antes da navegação.

### Preferências e arquivos

- Alternar entre a aparência clara e **Papel sépia**, em tons creme e marrom.
- Marcar textos como favoritos e excluir documentos com confirmação.
- Baixar um documento individual em **TXT** ou exportar um backup da biblioteca em **JSON**.

## Salvamento, armazenamento e privacidade

Os documentos e as pastas ficam no armazenamento local do navegador (localStorage), neste dispositivo. As preferências de aparência e atalhos também são guardadas localmente. As imagens são reduzidas, convertidas para WebP quando o navegador oferece suporte e incorporadas ao documento.

Isso significa que:

- os textos não são enviados a um servidor nem aparecem automaticamente em outro dispositivo ou navegador;
- limpar os dados do site ou do navegador pode apagar os textos locais;
- imagens ocupam espaço no armazenamento do navegador; se o limite for atingido, exporte um backup e remova arquivos grandes;
- o arquivo TXT contém texto, enquanto imagens e formatação não são preservadas nesse formato;
- o backup JSON é a opção para guardar uma cópia da biblioteca.

Guarde o backup em outro local seguro. A exportação não substitui uma cópia externa.

## Uso offline

O Service Worker guarda em cache a estrutura principal do Margem e as respostas GET da mesma origem. A primeira visita precisa carregar o aplicativo com internet; depois disso, o navegador pode abrir a versão armazenada quando estiver offline. As imagens já inseridas ficam dentro dos documentos locais.

A conexão offline não significa sincronização. As fontes tipográficas são carregadas do Google Fonts e podem não estar disponíveis sem internet; nesse caso, o navegador usa fontes alternativas.

## Tecnologias

| Tecnologia | Utilização |
|---|---|
| HTML5 | Estrutura da aplicação e navegação |
| CSS3 | Apresentação, editor e adaptação para telas menores |
| JavaScript | Edição, organização, cópia, preferências e exportação |
| localStorage | Salvamento local de documentos, pastas e preferências |
| Web App Manifest | Metadados e abertura da aplicação |
| Service Worker | Cache da estrutura e de requisições GET da mesma origem |
| Google Fonts | Tipografia DM Sans, DM Serif Display e Source Serif 4, com alternativas locais |

Não é necessário framework, etapa de compilação ou instalação de pacotes nesta versão.

## Executar localmente

Clone o repositório:

~~~bash
git clone https://github.com/Amanda-AAndrade/Margem.git
cd Margem
~~~

Inicie um servidor local com Python 3:

**Windows**
~~~powershell
py -m http.server 5500
~~~

**Linux ou macOS**
~~~bash
python3 -m http.server 5500
~~~

Abra [http://localhost:5500](http://localhost:5500). O Service Worker funciona em HTTPS ou em localhost; abrir o arquivo HTML diretamente não oferece todos os recursos offline.

Também é possível abrir a pasta no Visual Studio Code e usar a extensão Live Server.

## Estrutura do repositório

~~~text
Margem/
├── index.html       # Interface, estilos e lógica principal
├── manifest.json    # Metadados da aplicação web
├── sw.js            # Cache e suporte de carregamento offline
├── LICENSE          # Licença do projeto
└── README.md        # Documentação
~~~

## Contribuir

1. Crie uma branch a partir de main.
2. Faça as alterações e confira o resultado localmente.
3. Envie a branch para o GitHub e abra um pull request para main.

A branch principal pode exigir pull request e verificações de proteção; por isso, evite enviar commits diretamente para main.

## Publicação

O projeto está disponível pelo GitHub Pages:

**[Abrir o Margem](https://amanda-aandrade.github.io/Margem/)**

Para configurar a publicação, abra **Settings → Pages** no repositório e escolha a branch main e a pasta raiz.

## Ideias para evoluções

- [ ] Adicionar ícones próprios ao manifesto e aprimorar a instalação como aplicativo.
- [ ] Criar uma opção para importar e restaurar o backup JSON.
- [ ] Oferecer exportação em formatos que preservem formatação e imagens.
- [ ] Continuar aprimorando acessibilidade e uso em celular e tablet.
- [ ] Avaliar sincronização entre dispositivos junto com uma futura camada de backend.

## Desenvolvimento

Projeto desenvolvido por **Amanda Andrade**, com foco em escrita, organização de textos e armazenamento local.

---

<p align="center"><strong>Margem — seus textos, no seu ritmo.</strong></p>
