# turist-app

Platforma koja povezuje turiste sa lokalnim turističkim vodičima i domaćinima u Srbiji. Timski projekat, komunikacija na srpskom (latinica).

## Struktura

- `backend/`: Spring Boot (Java, Maven), MySQL, port 8080. Paket `com.pasijans.turist`.
- `frontend/`: React 19 + Vite, port 5173. Detalji u `frontend/CLAUDE.md`.
- `docs/API.md`: **ugovor između frontenda i backenda**: endpointi, parametri i tačan oblik JSON odgovora.

## Pravilo za API

`docs/API.md` je jedini dogovor o tome šta backend vraća, a frontend čita.

- Backend endpointi koje frontend koristi prave se po tom dokumentu (putanje, nazivi polja, tipovi).
- Frontend već radi sa demo podacima istog oblika (`frontend/src/data/`), pa je tamo primer svakog polja.
- Ako je potreban drugačiji oblik, izmeni `docs/API.md` u istom pull requestu i to napiši u opisu PR-a.

## Rad sa gitom

`main` je zajednička grana. Svaka izmena ide na svoju granu i spaja se preko pull requesta na GitHub-u.
