# iClinic

Aplicativo mobile em React Native (Expo), acompanhado de uma API em NestJS, que conecta pacientes e clínicas para agendamento e gestão de consultas médicas.

## Funcionalidades

### Paciente
- Criar conta e entrar
- Buscar clínicas por nome ou especialidade
- Ver detalhes da clínica, seus médicos, a localização no mapa e a rota até ela
- Agendar consultas: especialidade → médico → data e horário → revisão
- Listar as próprias consultas, ver detalhes, remarcar e ocultar da lista
- Editar o perfil (dados, foto pela câmera ou galeria e senha)

### Clínica
- Criar conta com endereço preenchido a partir do CEP
- Cadastrar especialidades e médicos, com foto; desativar e reativar médicos
- Montar a agenda de cada médico em horários de 30 minutos
- Ver as consultas por dia, detalhar, confirmar ou cancelar as pendentes
- Editar o perfil, a foto, o endereço e a senha

## Instalação no Android

[**Baixar o iClinic para Android**](https://expo.dev/accounts/alyssonmths/projects/iClinic/builds/3011405c-10cf-46e7-8c0b-31845706421c)

<img src="docs/app_download_qrcode.png" alt="QR code para baixar o iClinic para Android" width="200">

Abra o link no celular (ou escaneie o QR code) e toque em **Install**. Se o Android pedir, permita a instalação de apps dessa fonte. O app depende da API: ela precisa estar no ar no endereço configurado quando a build foi gerada.

## Estrutura do repositório

```text
.
├── backend/    # API REST em NestJS + Prisma + PostgreSQL  → backend/README.md
├── frontend/   # Aplicativo React Native (Expo)            → frontend/README.md
└── docs/       # Casos de uso e diagrama de classes
```

Os dois projetos são independentes: cada um tem o próprio `package.json` e `.env`.

## Tecnologias

| Parte | Principais tecnologias |
| ----- | ---------------------- |
| App | React Native, Expo SDK 58, TypeScript, React Navigation, NativeWind |
| API | NestJS 11, TypeScript, Prisma 7, PostgreSQL, JWT, Swagger |
| Serviços externos | ViaCEP (endereço), Nominatim (coordenadas), OSRM (rotas) |

## Como rodar

Requisitos: Node.js LTS com npm, um banco PostgreSQL e um emulador Android, simulador iOS (apenas macOS) ou celular com Expo Go.

```bash
git clone <url-do-repositorio>
cd iClinic
```

### 1. API

Crie `backend/.env`:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/iclinic"
JWT_SECRET="<segredo-seguro>"
```

```bash
cd backend
npm install
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npm run start:dev
```

A API sobe em `http://localhost:3000`, com Swagger em [http://localhost:3000/swagger](http://localhost:3000/swagger).

### 2. App

Em outro terminal, a partir da raiz, crie `frontend/.env`:

```env
EXPO_PUBLIC_API_URL="http://10.0.2.2:3000"
```

Use `http://10.0.2.2:3000` no emulador Android, `http://localhost:3000` no simulador iOS ou o IP do computador na rede (ex.: `http://192.168.1.20:3000`) em um celular.

```bash
cd frontend
npm install
npm start
```

Para experimentar o fluxo completo: cadastre uma clínica, crie uma especialidade, um médico e alguns horários; depois cadastre um paciente e agende uma consulta.

## Documentação

- [README da API](backend/README.md): variáveis de ambiente, rotas, exemplos de payload, regras de negócio e modelo de dados
- [README do app](frontend/README.md): configuração, navegação e organização do código
- [Convenções do frontend](frontend/AGENTS.md)
- [iClinic no Figma](https://www.figma.com/design/BV24ItNLn5pegvgoUrf5uH/iClinic?node-id=0-1&p=f&t=uNYyKXjPqOmybFpL-0)
- Casos de uso: [v1](docs/iClinic_Casos_De_Uso.pdf) · [v2](docs/iClinic_Casos_De_Uso_v2.pdf)
- Diagrama de classes: [v1](docs/iClinic_Diagrama_Classes.png) · [v2](docs/iClinic_Diagrama_Classes_v2.png)

## Desenvolvedores

- José Alysson Matheus Lima de Oliveira
- Jesús Miguel Almenares

## Licença

Este projeto está sob a licença do repositório e pode ser utilizado para fins acadêmicos e de desenvolvimento.
