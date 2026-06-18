# Sistema Web Restaurante

Sistema em HTML, CSS, JavaScript, PHP e SQLite para operacao administrativa e atendimento do restaurante.

## Banco de dados

O backend usa um unico banco oficial: `restaurante.sqlite`.

Esse banco contem a estrutura completa do restaurante, com as tabelas `cliente`, `prato`, `mesa`, `pedido`, `item_pedido`, `funcionario` e `despesa`.

## Como executar

Instale o PHP com suporte a PDO SQLite e rode:

```bash
php -S localhost:8000 -t public
```

Acesse:

- Administrador: `http://localhost:8000/admin.php`
- Funcionario: `http://localhost:8000/funcionario.php`

## Estrutura

- `backend/config.php`: configuracao do app e caminho do banco SQLite oficial.
- `backend/db.php`: conexao PDO SQLite e helpers de consulta.
- `backend/api.php`: rotas JSON, CRUDs, relatorios e regras de negocio.
- `database/README.md`: documentacao do banco SQLite usado pelo projeto.
- `public/admin.php`: area do administrador.
- `public/funcionario.php`: area do funcionario.
- `public/assets/css/styles.css`: interface responsiva.
- `public/assets/js/app.js`: utilitarios de API, mensagens e navegacao.
- `public/assets/js/admin.js`: recursos administrativos.
- `public/assets/js/funcionario.js`: pedidos, mesas, estoque e clientes.

## Regras implementadas

- Operacoes reais no SQLite via PHP/PDO.
- Criacao de pedidos em transacao.
- Bloqueio de item com estoque insuficiente.
- Baixa automatica de estoque ao vender.
- Restauracao de estoque ao remover item ou excluir pedido.
- Total de pedido e relatorios calculados por consultas SQL.
- Mensagens de sucesso e erro na interface.
