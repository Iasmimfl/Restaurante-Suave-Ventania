# Banco de Dados

O sistema usa um único banco SQLite oficial na raiz do projeto: `restaurante.sqlite`.

Esta pasta agora contém a seguinte estrutura para o banco de dados:

- `restaurante.sqlite` — banco SQLite utilizado em runtime (não movido).
- `schema.sql` — arquivo único consolidado contendo toda a estrutura SQL, procedures, triggers e exemplos (referência e repositório canonical).
- `backups/` — backups dos arquivos SQL originais (restaurante.sql, restaurante2.sql, restaurante3.sql). Eles foram mantidos somente para histórico e NÃO são utilizados pelo sistema.

Observações importantes:
- O backend PHP continua apontando para `restaurante.sqlite` via `backend/config.php` — nenhuma alteração no runtime foi necessária para manter o funcionamento do sistema.
- `schema.sql` contém instruções no estilo MySQL para facilitar migrações; procedimentos e triggers MySQL foram preservados como referência. Para executar procedures/triggers em SQLite, adapte o script ou mantenha a lógica no backend PHP.

Nenhuma regra de negócio foi alterada; esta reorganização é apenas estrutural e documental.
