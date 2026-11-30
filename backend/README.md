# iClinic — API

API REST do iClinic em NestJS 11, Prisma 7 e PostgreSQL. Visão geral do projeto no [README principal](../README.md).

## Configuração

Crie `backend/.env`:

| Variável | Obrigatória | Descrição |
| -------- | ----------- | --------- |
| `DATABASE_URL` | Sim | Conexão com o PostgreSQL |
| `JWT_SECRET` | Sim | Segredo que assina os tokens (gere com `openssl rand -base64 32`) |
| `PORT` | Não | Porta da API (padrão `3000`) |
| `FRONTEND_ORIGIN` | Não | Origem liberada no CORS (padrão `http://localhost:8081`) |

```bash
npm install
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npm run start:dev
```

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/swagger` (definição JSON em `/swagger-json`)

O Prisma 7 usa configuração própria: passe sempre `--config prisma7.config.ts`. Ao alterar `prisma/schema.prisma`, crie a migration com `npx prisma migrate dev --config prisma7.config.ts` e rode o `generate` de novo. O client é gerado em `src/generated/prisma/` (não versionado e não editar à mão).

## Scripts

| Comando | O que faz |
| ------- | --------- |
| `npm run start:dev` | API com recarga automática |
| `npm run build` | Compila para `dist/` |
| `npm run lint` | ESLint com correção automática |
| `npm run format` | Prettier em `src/` e `test/` |
| `npm test` | Testes unitários (Jest) |
| `npm run test:e2e` | Testes e2e |

**Situação atual dos testes:** ainda não há testes unitários (`npm test` termina com "No tests found"), e o único teste e2e é o do template do Nest, que falha ao carregar o módulo da aplicação.

**Produção:** o script `start:prod` aponta para `dist/main`, mas o build gera `dist/src/main.js`.

## Organização

```text
backend/
├── prisma/          # schema, migrations, PrismaService e PrismaModule
├── src/
│   ├── agenda/      # horários, disponibilidade, agendamentos e consultas
│   ├── auth/        # login, JWT, guards e decorator de papéis
│   ├── clinica/     # cadastro, perfil, busca e geocodificação
│   ├── medico/      # médicos e especialidades
│   ├── paciente/    # cadastro e perfil
│   ├── app.module.ts
│   └── main.ts
└── test/            # testes e2e
```

- Em `app.module.ts`, `MedicoModule` e `AgendaModule` precisam vir antes de `ClinicaModule`; caso contrário `GET /clinica/:id` captura rotas como `/clinica/medicos`.
- Rotas protegidas declaram `@UseGuards(JwtAuthGuard, RolesGuard)` e `@Roles(...)` em cada handler. Sem os guards, a rota fica pública.
- O `ValidationPipe` global rejeita campos não declarados no DTO (`400`).

## Autenticação

`POST /login` recebe `{ "email", "password" }` e devolve `{ "token", "role" }`, com `role` igual a `PACIENTE` ou `CLINICA`. O JWT guarda o ID do usuário em `sub` e expira em uma hora. Envie-o nas rotas protegidas:

```http
Authorization: Bearer <token>
```

Credenciais erradas ou token inválido retornam `401`; papel sem permissão retorna `403`. Senhas são armazenadas como hash bcrypt e nunca aparecem nas respostas.

## Rotas

### Públicas

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| POST | `/login` | Autentica |
| POST | `/clinica` | Cadastra uma clínica e seu endereço |
| POST | `/paciente` | Cadastra um paciente |

### Paciente (JWT `PACIENTE`)

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| GET | `/paciente/me` | Perfil do paciente |
| PATCH | `/paciente/me` | Atualiza nome, e-mail e telefone |
| PUT | `/paciente/me/image` | Envia a foto de perfil |
| PUT | `/paciente/me/password` | Altera a senha |
| GET | `/clinica?search=` | Lista clínicas, filtrando por nome ou especialidade |
| GET | `/clinica/:id` | Detalhes da clínica, médicos ativos e coordenadas |
| GET | `/clinica/:clinicId/medicos/:doctorId/disponibilidade?month=` | Horários futuros do médico no mês (`YYYY-MM`) |
| GET | `/paciente/agendamentos` | Consultas do paciente |
| POST | `/paciente/agendamentos` | Reserva um horário |
| PATCH | `/paciente/agendamentos/:id/remarcar` | Troca o horário de uma consulta |

### Clínica (JWT `CLINICA`)

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| GET | `/clinica/me` | Perfil da clínica |
| PATCH | `/clinica/me` | Atualiza dados e endereço (CNPJ não muda) |
| PUT | `/clinica/me/image` | Envia a foto da clínica |
| PUT | `/clinica/me/password` | Altera a senha |
| GET | `/clinica/medicos` | Lista os médicos |
| GET | `/clinica/medicos/:id` | Retorna um médico |
| POST | `/clinica/medicos` | Cadastra um médico |
| PATCH | `/clinica/medicos/:id` | Atualiza, desativa ou reativa um médico |
| PUT | `/clinica/medicos/:id/image` | Envia a foto do médico |
| GET | `/clinica/especialidades` | Especialidades com contagem de médicos |
| POST | `/clinica/especialidades` | Cadastra uma especialidade |
| DELETE | `/clinica/especialidades/:id` | Remove uma especialidade sem uso |
| GET | `/clinica/agenda?doctorId=&month=` | Agenda do médico no mês |
| POST | `/clinica/agenda/horarios` | Cadastra horários em uma data |
| DELETE | `/clinica/agenda/horarios/:id` | Remove um horário livre |
| DELETE | `/clinica/agenda/turno?doctorId=&date=&shift=` | Remove os horários livres de um turno |
| GET | `/clinica/consultas?date=` | Consultas do dia (`YYYY-MM-DD`) |
| GET | `/clinica/consultas/:id` | Detalhes de uma consulta |
| PATCH | `/clinica/consultas/:id/confirmar` | Confirma uma consulta |
| DELETE | `/clinica/consultas/:id` | Cancela uma consulta pendente |

A clínica só enxerga os próprios dados: médicos, horários e consultas de outra clínica retornam `404`.

## Cadastros

### Clínica — `POST /clinica`

CNPJ (14 dígitos), telefone (11) e CEP (8) vão apenas com números. `complement` é opcional.

```json
{
  "name": "Clínica São Lucas",
  "cnpj": "12345678000195",
  "email": "contato@clinica.com.br",
  "phone": "11987654321",
  "street": "Rua das Flores",
  "number": "123",
  "complement": "Sala 4",
  "neighborhood": "Centro",
  "city": "São Paulo",
  "state": "SP",
  "postalCode": "01001000",
  "password": "SenhaSegura123",
  "confirmPassword": "SenhaSegura123"
}
```

Responde `201` sem corpo, `400` para dados inválidos e `409` se o e-mail ou o CNPJ já existirem.

### Paciente — `POST /paciente`

Telefone com 11 dígitos e senha de 8 a 72 caracteres.

```json
{
  "name": "João da Silva",
  "email": "joao@example.com",
  "phone": "11987654321",
  "password": "SenhaSegura123",
  "confirmPassword": "SenhaSegura123"
}
```

Responde `201` sem corpo, `400` para dados inválidos ou senhas divergentes e `409` para e-mail já cadastrado.

### Troca de senha

`PUT /paciente/me/password` e `PUT /clinica/me/password` recebem `currentPassword`, `newPassword` (8 a 72 caracteres) e `confirmPassword`. Senha atual incorreta retorna `401`.

### Especialidades e médicos

Cadastre primeiro as especialidades (`{ "name": "Dermatologia" }`) e depois o médico:

```json
{
  "name": "Dra. Camila Ferreira",
  "crm": "123456SP",
  "phone": "11987654321",
  "specialtyIds": [1, 2]
}
```

- `phone` é opcional; `specialtyIds` exige ao menos uma especialidade da própria clínica.
- A resposta traz `id`, `name`, `crm`, `phone`, `image` (data URI ou `null`), `active` e `specialties`.
- `PATCH /clinica/medicos/:id` aceita os mesmos campos, todos opcionais, mais `active`.
- CRM ou especialidade duplicados retornam `409`.
- Uma especialidade vinculada a médicos ou a consultas não pode ser removida (`409`).

### Fotos

As rotas de imagem usam `multipart/form-data` com o campo `image`: JPEG, PNG ou WebP, até 5 MB. Outro formato retorna `415`, e arquivo grande demais, `413`. As imagens ficam no próprio banco.

## Agenda e consultas

### Horários

Cada horário dura 30 minutos, começa em hora cheia ou meia hora e pertence a um turno:

| Turno | `period` / `shift` | Intervalo |
| ----- | ------------------ | --------- |
| Manhã | `morning` | 08:00–12:00 |
| Tarde | `afternoon` | 13:00–18:00 |
| Noite | `evening` | 18:00–21:00 |

`POST /clinica/agenda/horarios`:

```json
{ "doctorId": 1, "date": "2026-12-10", "startTimes": ["08:00", "08:30"] }
```

- Horários fora dos turnos ou no passado, e médico inativo, retornam `400`. "Agora" é calculado no fuso `America/Sao_Paulo`.
- Horários já cadastrados são ignorados.
- Horário reservado não pode ser removido (`409`); a remoção de um turno mantém os reservados.

A agenda e a disponibilidade devolvem `{ clinicId, doctorId, month, days: [{ date, status, slots: [{ id, startsAt, endsAt, period, status }] }] }`. O `status` é `available` (livre) ou `unavailable` (reservado); o dia é `available` se tiver ao menos um horário livre. A disponibilidade do paciente omite horários passados.

### Agendamento pelo paciente

```json
{ "slotId": 1, "specialtyId": 1 }
```

- `specialtyId` é opcional na reserva, mas precisa ser atendida pelo médico (`400`).
- Horário passado retorna `400`; horário já reservado, `409`.
- `GET /paciente/agendamentos` devolve `{ id, status, clinicId, specialtyId, clinic: { name }, specialty, doctor: { id, name }, date, startsAt, endsAt }`.

**Remarcação** (`PATCH /paciente/agendamentos/:id/remarcar`): recebe o mesmo corpo, com `specialtyId` obrigatório. O novo horário deve ser futuro, livre e do mesmo médico, e a consulta atual não pode ter passado. O status da consulta é mantido, inclusive se já estava confirmada.

### Consultas na clínica

Toda consulta nasce `pending` e passa a `confirmed` quando a clínica confirma. Cada item tem o formato `{ id, date, startsAt, endsAt, status, patient: { id, name, email, phone }, doctor: { id, name, crm }, specialty }`.

Cancelar apaga a consulta, libera o horário e responde `204`. Consultas confirmadas não podem ser canceladas (`409`).

## Localização

As coordenadas da clínica são obtidas do endereço pelo [Nominatim](https://nominatim.openstreetmap.org) (OpenStreetMap) no cadastro e quando o endereço muda. Se a geocodificação falhar, o cadastro prossegue e `latitude`/`longitude` ficam `null`.

## Modelo de dados

Definido em [`prisma/schema.prisma`](prisma/schema.prisma):

| Modelo | Conteúdo |
| ------ | -------- |
| `User` | `name`, `email` (único), `passwordHash`, `phone`, `image`, `type` (`PACIENTE` \| `CLINICA`) |
| `Clinic` | 1:1 com `User`; `cnpj` (único), endereço, `latitude`, `longitude` |
| `Specialty` | Especialidade de uma clínica; `name` único por clínica; N:N com `Doctor` |
| `Doctor` | Médico de uma clínica; `name`, `crm` (único), `phone`, `image`, `active` |
| `ScheduleSlot` | Horário de um médico; `date` + `startTime` (`HH:mm`), único por médico |
| `Appointment` | Reserva 1:1 de um horário por um paciente; `status` (`PENDING` \| `CONFIRMED`) e `specialtyId` opcional |
