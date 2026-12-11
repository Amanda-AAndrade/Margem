# Segurança e privacidade

## Regra para este repositório

Este repositório contém o código público do Margem. Não adicione textos pessoais, bibliotecas de usuário, arquivos de backup, senhas, tokens, certificados ou chaves privadas. O arquivo .gitignore cobre nomes comuns de backups e credenciais, mas não consegue reconhecer todo conteúdo privado. Revise cada alteração antes de enviá-la ao GitHub.

Nunca use um texto real de usuário em exemplos, capturas de tela, testes ou dados de demonstração. Use somente conteúdo fictício.

## Estado atual dos dados

- O Margem não tem backend, conta ou sincronização. Documentos e pastas ficam no armazenamento local do navegador.
- A exportação JSON existente está em texto simples, sem criptografia. Trate o arquivo como conteúdo privado e não o coloque no repositório.
- A criptografia local da biblioteca e de backups está planejada, mas ainda não foi implementada.
- A proteção do editor sanitiza HTML carregado, digitado ou colado, preservando elementos de formatação permitidos, famílias tipográficas e tamanhos em faixas limitadas, além de imagens incorporadas em formatos raster aceitos.
- A aparência usa fontes do sistema. O app não solicita fontes a serviços de terceiros.

## Relato de vulnerabilidades

Não publique textos privados, credenciais ou detalhes de exploração com dados reais em issues públicas. Para relatar um problema, use um canal privado disponibilizado pela proprietária do projeto. Não abra uma issue pública com detalhes de exploração; descreva o comportamento com um exemplo fictício e sem dados pessoais. Remova qualquer segredo publicado e substitua ou revogue a credencial afetada; apagar o arquivo em um commit posterior não remove o segredo do histórico Git.
