CREATE DATABASE IF NOT EXISTS alerta_flego CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE alerta_flego;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categorias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL UNIQUE,
  descricao VARCHAR(255) NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS eventos_tragada (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  categoria_id INT NOT NULL,
  data_evento DATE NOT NULL,
  quantidade INT NOT NULL,
  tipo_produto ENUM('Cigarro','Vape','Narguilé','Outro') NOT NULL,
  intensidade ENUM('Ocasional','Moderada','Alta') NOT NULL,
  gatilho VARCHAR(160) NOT NULL,
  cep VARCHAR(9) NULL,
  bairro VARCHAR(120) NULL,
  cidade VARCHAR(120) NULL,
  estado CHAR(2) NULL,
  alerta_ativo BOOLEAN NOT NULL DEFAULT TRUE,
  observacoes TEXT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_evento_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_evento_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  CONSTRAINT ck_quantidade CHECK (quantidade BETWEEN 1 AND 999)
);

INSERT IGNORE INTO categorias (id, nome, descricao) VALUES
(1, 'Rotina', 'Intervalos e hábitos do cotidiano'),
(2, 'Social', 'Situações com outras pessoas'),
(3, 'Emocional', 'Ansiedade, estresse ou emoções'),
(4, 'Outro', 'Contexto não classificado');
