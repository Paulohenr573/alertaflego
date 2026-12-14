# TODO — Alerta de Fôlego

## Dashboard educativo e navegação
- [ ] Criar SPA responsiva em Vue 3 + Vite com Vuetify e Vue Router.
- [ ] Implementar menu funcional para Início, Eventos de Tragada e Consulta.
- [ ] Criar dashboard inspirado no protótipo com simulação de tragada, alerta visual em smartwatch, painel em smartphone, contador de tragadas, estimativa de tempo perdido e indicadores cumulativos para pulmões, coração, cérebro, sangue, DNA e olhos/pele.
- [ ] Garantir componentes reutilizáveis e interface em português brasileiro.

## CRUD de Eventos de Tragada
- [ ] Criar entidade com id e pelo menos seis campos além do id, incluindo texto, número, data, seleção e booleano.
- [ ] Implementar tabela de registros com ações de editar e excluir por linha.
- [ ] Implementar formulário de cadastro e edição com validações, mensagens em português e limites/formatos adequados.
- [ ] Exigir confirmação antes da exclusão.
- [ ] Exibir feedback visual após cadastrar, editar ou excluir.

## Consulta, filtros e agregação
- [ ] Criar rota própria de consulta somente leitura exibindo todos os registros e campos.
- [ ] Implementar busca textual geral em vários campos.
- [ ] Implementar pelo menos três filtros combináveis de tipos diferentes.
- [ ] Implementar botão Limpar filtros, contador de resultados e mensagem amigável para estado vazio.
- [ ] Criar painel agregado por bairro, cidade e estado mostrando somente quantidades de registros.
- [ ] Exibir aviso de privacidade: os números representam registros do sistema, não a concentração real de fumantes; nunca exibir endereços exatos ou dados identificáveis.

## Dados, persistência e API
- [ ] Centralizar leitura e gravação dos dados para CRUD, consulta e dashboard.
- [ ] Persistir registros no localStorage usando JSON.stringify ao salvar e JSON.parse ao carregar.
- [ ] Integrar Axios ao ViaCEP no formulário para preencher dados de localização a partir do CEP.
- [ ] Exibir carregamento durante a consulta e tratar CEP inválido ou falha de rede.

## Documentação e entrega
- [ ] Criar README com integrantes, tema, funcionalidades e instruções de instalação e execução.
- [ ] Criar manifest de rotas em public/manus-routes.json e mantê-lo sincronizado.
- [ ] Configurar diagnóstico da linguagem antes da primeira rodada de código.
- [ ] Validar build, rotas, persistência, filtros, integração ViaCEP e layout responsivo.
