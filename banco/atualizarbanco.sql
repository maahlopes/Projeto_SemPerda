-- ATUALIZAÇÃO DO BANCO DE DADOS - SEMPERDAS

USE semperda;

-- Verifica a estrutura atual da tabela produto.
DESCRIBE produto;

-- Adiciona as colunas novas.
-- Execute este ALTER TABLE somente se as três colunas
-- ainda NÃO existirem na tabela produto.

ALTER TABLE produto
ADD COLUMN codigo_barras VARCHAR(50) NULL,
ADD COLUMN preco_venda DECIMAL(10,2) NULL,
ADD COLUMN unidade VARCHAR(20) NOT NULL DEFAULT 'UN';
