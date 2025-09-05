
# Helpers de backup/restore usando variables del entorno
# Uso típico:
#   export PGHOST=localhost PGPORT=5432 PGUSER=postgres PGPASSWORD=postgres PGDATABASE=agenda_db
#   make db.backup
#   BACKUP_FILE=backups/agenda_db_20250101T000000Z.sql.gz make db.verify
#   BACKUP_FILE=backups/agenda_db_20250101T000000Z.sql.gz make db.restore

db.backup:
	bash ops/backup/backup.sh

db.restore:
	bash ops/backup/restore.sh

db.verify:
	bash ops/backup/verify_restore.sh
