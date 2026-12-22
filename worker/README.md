# Записки на стекле и число людей внутри

Пока этот сервер не запущен, сайт не показывает ни записок, ни людей.

- Дверь проверяется на сервере по прогнозу MET Norway: сухо в городе, значит 403
- Записка живёт 30 минут, до 80 знаков, без ссылок, контактов и мата
- Лимиты на адрес: 2 записки в минуту, 12 в час, 40 в сутки
- Три жалобы с разных адресов скрывают записку. Автор стирает свою своим ключом, владелец любую ключом `ADMIN`
- IP не хранится, только хэш с солью дня для лимитов и счёта людей

## Проверить у себя

```powershell
npx wrangler d1 execute tolko-v-dozhd --local --file schema.sql
```

```powershell
npx wrangler dev --var SOL:proba --var "SAJTY:http://localhost:8807"
```

## Выложить

`wrangler d1 create tolko-v-dozhd`, вписать `database_id`, применить `schema.sql` с `--remote`, задать секреты `SOL` и `ADMIN`, `wrangler deploy`. Потом в репозитории добавить переменную `API` с адресом Worker и пересобрать сайт.

Удалить чужую записку: `curl -X DELETE -H "Authorization: Bearer $ADMIN" https://…workers.dev/zapiski/123`
