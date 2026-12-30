# Estratégia de Backup Externo Criptografado (Custo Zero)

## 1. Arquitetura em produção (ativa e validada)
- **Status atual:** ativo na VPS HostGator via cron diário (`03:15`) com remote `gdrive-protagoniza:backups-protagoniza` (credencial OAuth própria, escopo restrito `drive.file`). O ciclo completo de upload, download, verificação de integridade/autenticidade (`SHA-256` + `HMAC-SHA256`), descriptografia e restauração em PostgreSQL 17 isolado foi validado em produção (`2026-12-28`).
- **Armazenamento externo:** pasta dedicada em **Google Drive** da conta oficial do projeto (`protagoniza.carreiras@gmail.com`), sem custos adicionais (15 GB gratuitos).
- **Transferência:** `rclone` (CLI open-source, sem custo, instalado na VPS Ubuntu 22.04).
- **Criptografia autenticada antes de sair da VPS (Encrypt-then-MAC):** `openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt` combinada com tag de autenticidade **HMAC-SHA256** (`openssl dgst -sha256 -mac HMAC`) gerada sobre o arquivo cifrado `.enc` (além de `.sha256` do cifrado e `.plain.sha256` do original). Qualquer adulteração de 1 byte no arquivo cifrado invalida o `.hmac` e interrompe a restauração antes da descriptografia.
- **Avaliação de alternativa (`rclone crypt`):** o backend `rclone crypt` (também sem custo) aplica criptografia autenticada AEAD (NaCl SecretBox: XSalsa20 + Poly1305) em streaming, dispensando arquivos temporários locais; porém acopla a descriptografia ao `rclone.conf` e exige guardar duas senhas (`password` + `password2`). A opção adotada (**OpenSSL Encrypt-then-MAC + `rclone` no Google Drive**) permite descriptografar o backup com apenas `openssl` padrão + `backup.key` em qualquer máquina Linux/Windows mesmo sem `rclone`, mantendo integridade e autenticidade verificáveis. Como camada adicional opcional, o remote do Google Drive também pode ser envolvido por `rclone crypt`.
- **Prevenção de execução simultânea:** `flock -n` em `/tmp/protagoniza-backup.lock`.
- **Retenção:** **30 dias** tanto localmente em `/var/backups/protagoniza` quanto no Google Drive (`rclone delete --min-age 30d`), limitada exclusivamente aos arquivos automáticos (`protagoniza_auto_*` e `exclusoes_auto_*`), preservando backups manuais pré-deploy.
- **Privacidade:** logs registram apenas timestamp UTC, nome do arquivo e status (`OK`/`ERROR`/`SKIP`), sem dados pessoais, credenciais ou conteúdo do banco.

---

## 2. Configuração inicial na VPS (requer autorização manual da conta Google)

1. **Instalar `rclone` na VPS:**
```bash
sudo apt-get update && sudo apt-get install -y rclone
```

2. **Gerar chave de criptografia dedicada fora do repositório Git:**
```bash
mkdir -p /home/deploy/.config/protagoniza
chmod 700 /home/deploy/.config/protagoniza
openssl rand -base64 48 > /home/deploy/.config/protagoniza/backup.key
chmod 600 /home/deploy/.config/protagoniza/backup.key
```

3. **Guardar cópia de recuperação da chave fora da VPS (OBRIGATÓRIO):**
   - Copie o conteúdo de `/home/deploy/.config/protagoniza/backup.key` para um cofre de senhas pessoal (ex.: Bitwarden / KeePassXC / cofre físico offline).
   - **Nunca** salve `backup.key` no GitHub, nem na mesma pasta do Google Drive onde ficam os arquivos `.enc`.
   - Sem essa chave, os backups externos `.enc` são tecnicamente irrecuperáveis em caso de perda total da VPS.

4. **Autorizar a conta Google no `rclone` (OAuth manual pela participante):**
```bash
rclone config
# Criar remote do tipo "drive" chamado: gdrive-protagoniza
# Escopo recomendado: drive.file (acesso restrito apenas aos arquivos criados pelo rclone)
```

5. **Ativar na rotina diária (`crontab -e` do usuário `deploy`):**
```cron
15 3 * * * PROTAGONIZA_RCLONE_REMOTE=gdrive-protagoniza:backups-protagoniza /home/deploy/protagoniza/scripts/operacao/backup_externo_criptografado.sh >> /var/backups/protagoniza/backup.log 2>&1
```

---

## 3. Procedimento de recuperação, verificação HMAC, descriptografia e restauração (independente da VPS)

> **Regra de segurança obrigatória (Encrypt-then-MAC):** **sempre** verifique o arquivo `.hmac` antes de executar `openssl enc -d`. Se o HMAC divergir, interrompa imediatamente o procedimento e trate o arquivo como adulterado ou corrompido.

```bash
# 1. Baixar o backup cifrado, o HMAC e os checksums do Google Drive
rclone copy gdrive-protagoniza:backups-protagoniza ./recuperacao --include "*<TIMESTAMP>*"

# 2. Validar integridade (SHA-256) e autenticidade (HMAC-SHA256) do arquivo cifrado ANTES de descriptografar
KEY=/caminho/seguro/backup.key
ENC=./recuperacao/protagoniza_auto_<TIMESTAMP>.dump.enc

(cd ./recuperacao && sha256sum -c protagoniza_auto_<TIMESTAMP>.dump.enc.sha256)
HMAC_ESPERADO="$(cat "${ENC}.hmac")"
HMAC_CALCULADO="$(openssl dgst -sha256 -mac HMAC -macopt "key:$(cat "${KEY}")" -r "${ENC}" | awk '{print $1}')"
test "${HMAC_ESPERADO}" = "${HMAC_CALCULADO}" || { echo "ERRO: HMAC invalido — abortando descriptografia"; exit 1; }

# 3. Somente apos confirmar SHA-256 e HMAC, descriptografar com a chave recuperada do cofre pessoal
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 \
  -in "${ENC}" \
  -out ./recuperacao/protagoniza_auto_<TIMESTAMP>.dump \
  -pass "file:${KEY}"

# 4. Validar integridade do .dump descriptografado (comparando com .plain.sha256)
PLAIN_ESPERADO="$(awk '{print $1}' ./recuperacao/protagoniza_auto_<TIMESTAMP>.dump.plain.sha256)"
PLAIN_CALCULADO="$(sha256sum ./recuperacao/protagoniza_auto_<TIMESTAMP>.dump | awk '{print $1}')"
test "${PLAIN_ESPERADO}" = "${PLAIN_CALCULADO}" || { echo "ERRO: SHA-256 do dump divergente"; exit 1; }

# 5. Repetir passos 2–4 para exclusoes_auto_<TIMESTAMP>.jsonl.enc (quando presente)

# 6. Restaurar em PostgreSQL 17 isolado e reaplicar exclusoes antes de liberar o ambiente
pg_restore -U postgres -d protagoniza_restore --no-owner --no-acl --exit-on-error ./recuperacao/protagoniza_auto_<TIMESTAMP>.dump
```
