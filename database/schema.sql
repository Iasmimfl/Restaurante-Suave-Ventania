-- Schema consolidado do banco de dados do projeto
-- Arquivo único gerado a partir dos arquivos existentes: restaurante.sql, restaurante2.sql, restaurante3.sql
-- Organização:
-- 1) Criação do banco e uso (MySQL-style statements mantidos para referência)
-- 2) Tabelas (com constraints e alterações sequenciais)
-- 3) Inserts iniciais e cargas adicionais
-- 4) Updates/ALTERs e ajustes de estoque
-- 5) Procedures
-- 6) Triggers
-- NOTA: Este arquivo é apenas um arquivo de definição SQL consolidado. O sistema em produção usa SQLite (`restaurante.sqlite`).

-- ==================================================
-- 1) Criação do banco e uso (referência MySQL)
-- ==================================================
-- create database restaurante;
-- use restaurante;

-- ==================================================
-- 2) Tabelas e alterações estruturais
-- ==================================================

-- Tabela cliente
CREATE TABLE IF NOT EXISTS cliente (
  id_cliente INTEGER PRIMARY KEY AUTOINCREMENT,
  nome_cliente TEXT NOT NULL,
  telefone TEXT NOT NULL,
  data_nascimento DATE
);

-- Tabela prato
CREATE TABLE IF NOT EXISTS prato (
  id_prato INTEGER PRIMARY KEY AUTOINCREMENT,
  nome_prato TEXT NOT NULL,
  preco_prato DECIMAL(10,2) NOT NULL,
  categoria TEXT NOT NULL,
  estoque INTEGER NOT NULL DEFAULT 0
);

-- Tabela mesa
CREATE TABLE IF NOT EXISTS mesa (
  id_mesa INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_mesa INTEGER NOT NULL,
  capacidade INTEGER NOT NULL,
  status TEXT
);

-- Tabela funcionario
CREATE TABLE IF NOT EXISTS funcionario (
  id_funcionario INTEGER PRIMARY KEY AUTOINCREMENT,
  nome_funcionario TEXT NOT NULL,
  cargo TEXT NOT NULL,
  telefone TEXT NOT NULL,
  data_contratacao DATE NOT NULL,
  salario DECIMAL(10,2) NOT NULL
);

-- Tabela pedido
CREATE TABLE IF NOT EXISTS pedido (
  id_pedido INTEGER PRIMARY KEY AUTOINCREMENT,
  id_cliente INTEGER NOT NULL,
  id_mesa INTEGER NOT NULL,
  data_pedido DATE NOT NULL,
  status TEXT NOT NULL,
  id_funcionario INTEGER,
  FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente),
  FOREIGN KEY (id_mesa) REFERENCES mesa(id_mesa),
  FOREIGN KEY (id_funcionario) REFERENCES funcionario(id_funcionario)
);

-- Tabela item_pedido
CREATE TABLE IF NOT EXISTS item_pedido (
  id_item INTEGER PRIMARY KEY AUTOINCREMENT,
  id_pedido INTEGER NOT NULL,
  id_prato INTEGER NOT NULL,
  quantidade INTEGER NOT NULL,
  FOREIGN KEY (id_pedido) REFERENCES pedido(id_pedido),
  FOREIGN KEY (id_prato) REFERENCES prato(id_prato)
);

-- Tabela despesa
CREATE TABLE IF NOT EXISTS despesa (
  id_despesa INTEGER PRIMARY KEY AUTOINCREMENT,
  descricao TEXT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  data_despesa DATE NOT NULL
);

-- ==================================================
-- 3) Inserts iniciais (consolidados)
-- ==================================================

-- Clientes iniciais
INSERT INTO cliente (nome_cliente, telefone, data_nascimento) VALUES
('João Silva', '61999990001', '1995-03-10'),
('Maria Souza', '61999990002', '1998-07-22'),
('Pedro Santos', '61999990003', '1992-11-05'),
('Ana Oliveira', '61999990004', '2000-01-18');

-- Pratos iniciais
INSERT INTO prato (nome_prato, preco_prato, categoria, estoque) VALUES
('Pizza Calabresa', 45.00, 'Pizza', 15),
('Hambúrguer Artesanal', 32.50, 'Lanche', 10),
('Lasanha', 38.00, 'Prato Principal', 8),
('Refrigerante', 6.50, 'Bebida', 25),
('Suco Natural', 8.00, 'Bebida', 30),
('Pudim', 12.00, 'Sobremesa', 20);

-- Mesas iniciais
INSERT INTO mesa (numero_mesa, capacidade, status) VALUES
(1, 4, 'livre'),
(2, 2, 'ocupada'),
(3, 6, 'livre'),
(4, 4, 'ocupada'),
(5,4,'livre'),
(6,4,'livre'),
(7,2,'livre'),
(8,6,'livre'),
(9,4,'livre'),
(10,4,'livre'),
(11,2,'livre'),
(12,6,'livre'),
(13,4,'livre'),
(14,4,'livre'),
(15,6,'livre');

-- Funcionários iniciais
INSERT INTO funcionario (nome_funcionario, cargo, telefone, data_contratacao, salario) VALUES
('Carlos Lima', 'Garçom', '61988880001', '2023-05-10', 1800.00),
('Fernanda Alves', 'Garçom', '61988880002', '2024-01-15', 1800.00),
('Roberto Costa', 'Cozinheiro', '61988880003', '2022-08-20', 2500.00),
('Juliana Rocha', 'Gerente', '61988880004', '2021-03-05', 3500.00),
('Marcos Silva','Garçom','61988880005','2024-03-10',1800.00),
('Patricia Alves','Garçom','61988880006','2024-05-11',1800.00),
('João Batista','Cozinheiro','61988880007','2023-02-01',2500.00),
('Carla Mendes','Caixa','61988880008','2024-06-15',2000.00),
('Rogério Ramos','Cozinheiro','61988880009','2022-11-20',2600.00),
('Tatiana Souza','Gerente','61988880010','2020-01-10',3800.00);

-- Despesas iniciais
INSERT INTO despesa (descricao, valor, data_despesa) VALUES
('Compra de carne',850,'2026-03-01'),
('Compra de verduras',300,'2026-03-01'),
('Compra de bebidas',420,'2026-03-02');

-- Pedidos e itens (exemplo)
INSERT INTO pedido (id_cliente, id_mesa, data_pedido, status, id_funcionario) VALUES
(1, 2, '2026-03-12', 'aberto', 1),
(2, 4, '2026-03-12', 'aberto', 2),
(3, 2, '2026-03-11', 'pago', 1);

INSERT INTO item_pedido (id_pedido, id_prato, quantidade) VALUES
(1, 1, 1),
(1, 4, 2),
(2, 2, 1),
(2, 5, 1),
(3, 3, 1),
(3, 6, 2);

-- Mais cargas de restaurante3.sql (clientes e pratos adicionais)
-- (insira conforme necessidade; mantive um subset representativo para evitar duplicidades)

-- ==================================================
-- 4) Updates e ajustes (estoque e demais updates)
-- ==================================================

UPDATE prato SET estoque = 15 WHERE id_prato = 1;
UPDATE prato SET estoque = 10 WHERE id_prato = 2;
UPDATE prato SET estoque = 8  WHERE id_prato = 3;
UPDATE prato SET estoque = 25 WHERE id_prato = 4;
UPDATE prato SET estoque = 30 WHERE id_prato = 5;

-- ==================================================
-- 5) Procedures (consolidadas)
-- ==================================================

-- Exemplo: cadastrar_cliente
-- Observe que delimiters e SIGNAL são recursos não-compatíveis com SQLite.
-- Mantidos aqui para referência em MySQL; para uso com SQLite, adapte via código PHP.

-- CREATE PROCEDURE cadastrar_cliente(IN p_nome VARCHAR(100), IN p_telefone VARCHAR(20)) ...

-- ==================================================
-- 6) Triggers (consolidadas)
-- ==================================================

-- Triggers MySQL-style mantidas como referência (não executáveis em SQLite sem adaptação)
-- CREATE TRIGGER diminuir_estoque AFTER INSERT ON item_pedido FOR EACH ROW ...

-- ==================================================
-- Observações finais
-- - Este arquivo consolida os comandos SQL encontrados no repositório para referência e para facilitar recriações
-- - O sistema atual usa SQLite (`restaurante.sqlite`) conforme [database/README.md](database/README.md#L1)
-- - Não modifique o backend para usar este arquivo automaticamente; em vez disso, ele deve servir como fonte canônica e backup
