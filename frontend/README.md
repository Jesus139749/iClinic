# iClinic — App

Aplicativo do iClinic em React Native com Expo (SDK 58) e TypeScript, com telas para pacientes e clínicas. Visão geral do projeto no [README principal](../README.md).

## Configuração

A [API](../backend/README.md) precisa estar rodando. Crie `frontend/.env`:

```env
EXPO_PUBLIC_API_URL="http://10.0.2.2:3000"
```

| Onde o app roda | Valor |
| --------------- | ----- |
| Emulador Android | `http://10.0.2.2:3000` |
| Simulador iOS | `http://localhost:3000` |
| Celular físico | IP do computador na rede, ex.: `http://192.168.1.20:3000` |

A variável é obrigatória. Reinicie o Expo depois de alterá-la.

```bash
npm install
npm start          # menu do Expo (QR code para o Expo Go)
npm run android    # abre no emulador ou dispositivo Android
npm run ios        # abre no simulador iOS (apenas macOS)
```

A versão web não é suportada no momento: `react-dom` e `react-native-web` não estão instalados e o mapa usa um componente nativo.

## Verificação

Não há lint nem testes configurados. Antes de enviar alterações, confira os tipos:

```bash
npx tsc --noEmit
```

## Tecnologias

- React Navigation (native stack e bottom tabs)
- NativeWind (classes Tailwind em `className`)
- `expo-secure-store` (token), `expo-image-picker` e `expo-file-system` (fotos)
- `expo-location` e `react-native-maps` (mapa e rota)
- `react-native-mask-input` (máscaras de campos)

## Organização

```text
frontend/
├── App.tsx
├── assets/            # ícones e logo
└── src/
    ├── components/    # componentes compartilhados
    ├── hooks/         # useLoad (carregamento, erro e recarga)
    ├── routes/        # navegação e tipos das rotas
    ├── screens/       # Home, Login, Paciente/* e Clinica/*
    ├── services/      # chamadas à API e armazenamento local
    └── utils/         # formatação, datas, turnos, CEP, mapas
```

As convenções de código (nomes, tipos, componentes a reutilizar e estrutura das telas) estão em [AGENTS.md](AGENTS.md).

## Navegação

```text
Home → Login ─┬─ Cadastro de paciente / de clínica
              │
              ├─ Paciente (abas): Início · Consultas · Buscar · Perfil
              │     └─ Agendamento: Detalhes da clínica → Especialidade → Médico
              │                     → Data e horário → Revisão
              │
              └─ Clínica (abas): Início · Médicos · Agenda · Consultas · Perfil
                    ├─ Cadastrar / editar médico
                    └─ Detalhes da consulta
```

A remarcação de uma consulta reaproveita o fluxo de agendamento a partir de "Data e horário".

## Comunicação com a API

- Toda chamada à API passa por `request()` em `services/apiClient.ts`, que acrescenta a URL base e o token e converte erros em mensagens para o usuário.
- O JWT fica no `expo-secure-store` e expira em uma hora; depois disso é preciso entrar novamente.
- "Remover da lista", nas consultas do paciente, apenas oculta a consulta neste aparelho. Ela continua agendada.
- Os turnos em `utils/shifts.ts` espelham `backend/src/agenda/shifts.ts`; altere os dois juntos.

## Serviços externos e permissões

| Recurso | Uso |
| ------- | --- |
| [ViaCEP](https://viacep.com.br) | Preenche o endereço no cadastro da clínica |
| [OSRM](https://project-osrm.org) público | Calcula a rota de carro até a clínica |
| Localização | Mostra a rota; sem permissão, o mapa exibe só a clínica |
| Câmera e galeria | Foto de perfil |

O mapa só aparece quando a clínica tem coordenadas. Uma build Android própria (fora do Expo Go) precisa de uma chave da API do Google Maps, que ainda não está configurada no `app.json`.
