---
prev:
  text: 'Frontend › Como adicionar uma funcionalidade'
  link: '/dev/frontend/new-feature'

next:
  text: 'Banco de Dados'
  link: '/dev/database'
---

# App Android (Capacitor)

O app Android do USPolis é o próprio frontend, empacotado com o [Capacitor](https://capacitorjs.com/). Web e app têm um código só: não existe um repositório separado para o app. O `USPolis-Mobile` antigo e as rotas `/mobile/*` que ele usa ainda existem, mas são outro produto.

## Como funciona

- O Capacitor abre o build do Vite (`build/`, definido em `webDir` no `capacitor.config.ts`) dentro de uma WebView. O build vai **embutido no APK**, então qualquer mudança no frontend só chega no app numa versão nova do APK.
- O projeto nativo fica em `android/` e o `appId` é `br.com.uspolis`.
- Para saber se o código está rodando no app, use `isCapacitor()` (`src/utils/isCapacitor.ts`). Toda chamada a plugin nativo que não tem implementação web (`@capacitor/calendar`, por exemplo) precisa ficar atrás dele.
- No app, o `src/main.tsx` chama `unlockOrientation()` (`src/services/platform/screen-orientation.service.ts`) para liberar a rotação da tela.

Plugins usados: `@capacitor/share`, `@capacitor/local-notifications`, `@capacitor/calendar`, `@capacitor/screen-orientation` e `@capawesome/capacitor-google-sign-in`.

## Login

O Google não permite o login OAuth dentro de WebView, então o app usa o Google Sign-In nativo:

1. `src/pages/auth/index.tsx` chama `GoogleSignIn.signIn()` quando `isCapacitor()` é verdadeiro. Na web, continua o redirect para `/auth-callback`.
2. O plugin devolve um `idToken` e um `serverAuthCode`, que vão nos headers de `POST /mobile/authentication/login` (`AuthHttpService.mobileLogin`).
3. O backend valida o `idToken` com o client web (`GOOGLE_AUTH_CLIENT_ID`), troca o `serverAuthCode` e devolve o mesmo cookie `session` do login web.
4. A partir daí, o app segue o fluxo da web: `getSelfFromBackend()`, `PersistLogin` e o interceptor, todos só com o cookie.

No app, a página roda em `https://localhost`, que é cross-site em relação à API. Por isso:

- o cookie da rota mobile é `SameSite=None; Secure`;
- `https://localhost` precisa estar no `ALLOWED_ORIGINS` do backend, senão a checagem de CSRF recusa as requisições que alteram dados.

## Configuração do Google

No Google Cloud Console, no mesmo projeto do login web:

- um **client OAuth do tipo Android** com o pacote `br.com.uspolis` e o SHA-1 da chave que assina o APK (a chave de debug e a de release têm SHA-1 diferentes);
- o **client web** (`VITE_GOOGLE_AUTH_CLIENT_ID` no front e `GOOGLE_AUTH_CLIENT_ID` no back), passado como `clientId` ao `GoogleSignIn.initialize`. É ele que permite trocar o `serverAuthCode` no backend.

## Gerando o APK

É preciso ter o Android Studio (com o Android SDK) instalado na máquina.

1. Configure o `.env.production` com a API que o app vai usar (`VITE_USPOLIS_API_ENDPOINT`) e o `VITE_GOOGLE_AUTH_CLIENT_ID`.
2. Rode `yarn cap:sync`. Ele faz o `yarn build` e copia o build e os plugins para `android/`.
3. Rode `yarn cap:open` para abrir o projeto no Android Studio e, de lá, executar no aparelho ou gerar o APK/AAB assinado.

Sempre que instalar ou atualizar um plugin do Capacitor, rode o `yarn cap:sync` de novo.

## Telas no mobile

Nas telas de listagem, o mobile troca a tabela por cartões:

- os componentes ficam em `src/components/common/CardList/` (`CardList` e `CardFilters`) e em `src/components/common/ActionButtons/`;
- cada página tem o seu `*CardList.tsx` (por exemplo `src/pages/buildings/BuildingCardList.tsx` e `src/pages/classes/ClassCardList.tsx`), e a página renderiza as duas e mostra uma ou outra pelo breakpoint `md` do Chakra (a tabela fica escondida em `base` e a lista a partir de `md`);
- o Mapa de Salas usa `src/pages/allocation/AllocationHeader/AllocationMobileHeader/mobile.header.tsx`.

Siga esses componentes ao criar uma tela nova que também precise funcionar no celular.
