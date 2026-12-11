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
- Escrever em páginas A4 numeradas automaticamente; cada página mostra seu número para facilitar a revisão.
- Aplicar negrito, itálico, sublinhado, cores no texto e marca-texto colorido, estilos Texto normal/Título/Subtítulo/Títulos 1–3, fontes locais e tamanhos de 8 a 72 pontos, além de listas numeradas ou com marcadores.
- Ativar ou desativar os atalhos de teclado nas opções do editor. Com eles ativos, use **Ctrl/⌘ + B** para negrito, **Ctrl/⌘ + I** para itálico e **Ctrl/⌘ + U** para sublinhado; há também combinações para título e listas.
- Copiar um texto inteiro ou trecho selecionado. Em aplicativos compatíveis com texto formatado, a cópia preserva estilos, parágrafos, listas, acentos e pontuação; também é fornecida uma versão em texto simples.
- Inserir uma imagem escolhendo um arquivo ou colando uma imagem copiada.
- Redimensionar imagens pelas alças e arrastá-las para qualquer ponto do texto ou de outra página usando mouse ou toque; alinhar a imagem à esquerda ou à direita para o texto fluir ao lado dela.
- Acompanhar em tempo real a contagem de palavras e caracteres, com e sem espaços, e o estado de salvamento no dispositivo.

### Organizar a biblioteca

- Navegar por todos os textos, recentes, favoritos e pastas.
- Criar pastas para livros ou projetos. Cada documento dentro da pasta pode ser uma página ou capítulo.
- Mover um documento para uma pasta ou devolvê-lo à biblioteca pelo editor, cartão ou lista de capítulos.
- Reordenar capítulos e renomear pastas. Excluir uma pasta devolve seus documentos à biblioteca; os textos não são apagados junto com ela.
- Clicar na marca **Margem** no cabeçalho para voltar à tela inicial. Alterações pendentes são salvas antes da navegação.

### Preferências e arquivos

- Alternar entre a aparência clara e **Papel sépia**, em tons creme e marrom.
- Marcar textos como favoritos e excluir documentos com confirmação.
- Baixar um documento individual formatado em **HTML** (com imagens e estilos preservados), exportar um backup da biblioteca em **JSON** ou restaurar um backup validado.

## Salvamento, armazenamento e privacidade

Os documentos e as pastas ficam no armazenamento local do navegador (IndexedDB), neste dispositivo. Na primeira abertura após esta atualização, o Margem migra os dados antigos, confirma a gravação e mantém as chaves antigas do localStorage como cópia de recuperação; elas não acompanham as edições feitas depois da migração. Preferências de aparência e atalhos continuam no armazenamento local do navegador. As imagens são reduzidas, convertidas para WebP quando o navegador oferece suporte e incorporadas ao documento. A exportação JSON não é criptografada; guarde o arquivo com cuidado e não o envie ao repositório.

Isso significa que:

- os textos não são enviados a um servidor nem aparecem automaticamente em outro dispositivo ou navegador;
- limpar os dados do site ou do navegador pode apagar os textos locais;
- imagens ocupam espaço no armazenamento do navegador; se o limite for atingido, o Margem informa que não conseguiu salvar. Exporte um backup e libere espaço antes de continuar;
- o documento HTML individual abre como um arquivo legível no navegador e preserva imagens e formatação; o backup JSON é um arquivo de dados para restauração, não um documento para leitura;
- o backup JSON inclui documentos e pastas. A restauração valida o arquivo antes de substituir a biblioteca, sanitiza HTML e pede confirmação;
- o backup JSON contém seus textos em formato legível e pode incluir imagens incorporadas. Quem tiver acesso ao arquivo poderá lê-los.

Guarde o backup em outro local seguro. A exportação não substitui uma cópia externa.

## Uso offline

O Service Worker guarda em cache a estrutura principal do Margem e as respostas GET da mesma origem. A primeira visita precisa carregar o aplicativo com internet; depois disso, o navegador pode abrir a versão armazenada quando estiver offline. As imagens já inseridas ficam dentro dos documentos locais.

A conexão offline não significa sincronização. A interface usa fontes disponíveis no próprio dispositivo e não solicita tipografia a provedores externos.

## Tecnologias

| Tecnologia | Utilização |
|---|---|
| HTML5 | Estrutura da aplicação e navegação |
| CSS3 | Apresentação, editor e adaptação para telas menores |
| JavaScript | Edição, organização, cópia, preferências e exportação em módulos locais |
| IndexedDB | Salvamento local de documentos e pastas, com gravação atômica |
| localStorage | Preferências e cópia legada preservada durante a migração |
| Web App Manifest | Metadados e abertura da aplicação |
| Service Worker | Cache da estrutura e de requisições GET da mesma origem |
| Fontes do sistema | Tipografia local, sem solicitação a provedores externos |

Não é necessário framework, etapa de compilação ou instalação de pacotes nesta versão.

## Verificações de segurança do editor

Com o servidor local iniciado conforme as instruções abaixo, abra `http://localhost:5500/tests/security.test.html` e `http://localhost:5500/tests/storage.test.html`. As páginas executam verificações de sanitização, backup, migração e salvamento e mostram o resultado de cada uma. Use uma origem/perfil de navegador separado para esses testes; o teste de armazenamento apaga o banco de dados `margem-library` dessa origem. Os casos usam somente textos fictícios.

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
├── index.html       # Estrutura da interface
├── styles.css       # Estilos e adaptação para telas menores
├── app.js           # Interface e fluxos do aplicativo
├── storage.js       # Migração e persistência local
├── backup.js        # Exportação e validação de backups JSON
├── document-export.js # Documento HTML legível com formatação e imagens
├── manifest.json    # Metadados da aplicação web
├── sw.js            # Cache e suporte de carregamento offline
├── security.js      # Sanitização do HTML do editor
├── formatting.js   # Marca-texto e formatação de seleção
├── pagination.js   # Paginação A4 e números de página
├── image-controls.js # Redimensionamento e reposicionamento de imagens
├── typography.js    # Estilos de parágrafo, fontes, tamanhos e contagem de caracteres
├── LICENSE          # Licença do projeto
├── SECURITY.md      # Práticas de segurança e privacidade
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
- [x] Criar uma opção para importar e restaurar o backup JSON.
- [ ] Oferecer exportação em formatos que preservem formatação e imagens.
- [ ] Continuar aprimorando acessibilidade e uso em celular e tablet.
- [ ] Avaliar sincronização entre dispositivos junto com uma futura camada de backend.

## Desenvolvimento

Projeto desenvolvido por **Amanda Andrade**, com foco em escrita, organização de textos e armazenamento local.

---

<p align="center"><strong>Margem — seus textos, no seu ritmo.</strong></p>
