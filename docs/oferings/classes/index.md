---
prev:
  text: 'Disciplinas'
  link: '/oferings/subjects'

next:
  text: 'Conflitos'
  link: '/oferings/conflicts'
---

# Turmas

Aqui você gerencia as turmas vinculadas às disciplinas, define seus horários de aula e as aloca em salas e calendários.

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/image.png"
    alt="Tabela de turmas cadastradas"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

## O que aparece na tela

Ao lado do título **Turmas** fica o indicador **Período: Atual** — a lista mostra as turmas do período letivo selecionado (clique nele para trocar de período).

A tabela mostra, por turma, a **Disciplina**, o número da **Turma**, o **Nome da disciplina**, o **Prédio** e a **Sala** em que ela foi alocada, os **Horários** (dia da semana e faixa de horário) e o **Calendário** vinculado (ou "Sem calendário", quando nenhum foi associado — veja [Calendários](/oferings/calendars/)). Role a tabela horizontalmente para ver também vagas, professores e as opções de cada linha. Assim como nas outras tabelas do sistema, cada coluna tem seu próprio filtro e a lista é paginada no rodapé.

A coluna **Marca**, à esquerda, tem duas caixas de seleção no cabeçalho (✓ e ✗) para marcar ou desmarcar rapidamente todas as turmas da página — útil para usar as ações em massa do menu **Opções**.

## Cadastrar e atualizar turmas

O botão **+ Opções**, no canto superior direito, reúne as ações principais da página:

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/image-1.png"
    alt="Menu de opções da tela de turmas"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

- **Adição › Manual**: abre o formulário para cadastrar uma turma manualmente, vinculando-a a uma disciplina, prédio, sala e horários.
- **Adição › Júpiter/Janus**: importa disciplinas e turmas automaticamente a partir do Júpiter/Janus (sistemas acadêmicos da USP), evitando digitação manual. É o jeito recomendado de cadastrar; veja o passo a passo em [Importar do Júpiter/Janus](#importar-do-jupiter-janus).
- **Atualizar › Júpiter/Janus**: atualiza as disciplinas e as turmas já importadas com as informações mais recentes do Júpiter/Janus (professores, vagas e tipo); veja [Atualizar turmas já importadas](#atualizar-turmas-ja-importadas).
- **Remover › Selecionados**: exclui em lote as turmas marcadas na coluna **Marca**.
- **Alocações › Reaproveitar**: reaproveita a alocação de sala/horário de um período anterior para as turmas selecionadas, evitando refazer a alocação do zero a cada período.

Na coluna de opções de cada linha da tabela ficam as ações individuais da turma — entre elas, duplicar, editar, ver ocorrências no calendário, alocar sala e excluir a turma.

## Importar do Júpiter/Janus {#importar-do-jupiter-janus}

É o jeito mais rápido de cadastrar o oferecimento do seu prédio: em uma única operação o USPolis busca as turmas no Júpiter (graduação) ou no Janus (pós-graduação) e cadastra **as turmas e as disciplinas** que ainda não estiverem no seu prédio. Não é preciso cadastrar as disciplinas antes em [Disciplinas](/oferings/subjects/). Se você quer só as disciplinas, sem as turmas, use [Importar do Júpiter/Janus na página de Disciplinas](/oferings/subjects/#importar-do-jupiter-janus).

<div style="display: flex; justify-content: center; width: 100%;">
  <img
    src="/oferings/classes/importar-turmas.gif"
    alt="Animação: importando PCC3100 e MAC2166 do Júpiter na página de Turmas"
    style="border-radius: 8px; max-width: 100%; height: auto; box-shadow: 0 4px 16px rgba(0,0,0,0.1);"
  />
</div>

::: tip Antes de começar
- As turmas precisam estar **públicas** no Júpiter/Janus. Para conferir, abra o oferecimento da disciplina no Júpiter (por exemplo, `https://uspdigital.usp.br/jupiterweb/obterTurma?sgldis=PCC3100`): se as turmas do próximo semestre ainda não aparecem lá, o USPolis também não consegue importá-las.
- Faça primeiro as disciplinas da **graduação** (fonte Júpiter) e depois as da **pós-graduação** (fonte Janus). Não é possível misturar as duas fontes na mesma importação.
:::

### Passo a passo

**1.** Abra a página de Turmas: no menu lateral (ícone ☰ no canto superior esquerdo), em **Oferecimentos › Turmas**, ou pelo card **Turmas** no Portal de Oferecimentos.

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/crawler-navegacao.png"
    alt="Menu lateral com Oferecimentos › Turmas selecionado"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

**2.** Clique em **+ Opções** e, no grupo **Adição**, escolha **Júpiter/Janus**.

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/crawler-menu.png"
    alt="Menu Opções com a opção Adição › Júpiter/Janus"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

**3.** Escolha a **Fonte**: **Júpiter** para disciplinas da graduação ou **Janus** para as da pós-graduação. Se você tem acesso a mais de um prédio, escolha também o **Prédio** que vai receber as turmas.

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/crawler-fonte.png"
    alt="Campo Fonte aberto com as opções Janus e Júpiter"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

**4.** Em **Calendários das turmas**, escolha o calendário do período (opcional). Se o calendário do semestre ainda não foi cadastrado, deixe em branco e associe depois.

**5.** Informe as disciplinas. Dá para combinar as duas formas abaixo:

- **Selecionar disciplinas do seu prédio**: lista as disciplinas que já estão no seu prédio. Digite parte do código ou do nome e clique na disciplina; repita para adicionar várias.

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/crawler-dropdown.png"
    alt="Busca por PCC31 em Selecionar disciplinas do seu prédio"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

- **Adicionar manualmente**: digite os códigos separados por vírgula (por exemplo, `PCC3100, MAC2166`) e clique no **+**. Use este campo para disciplinas que ainda **não aparecem** na lista do seu prédio, inclusive as que já estão cadastradas em outros prédios.

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/crawler-codigos.png"
    alt="Código MAC2166 digitado no campo Adicionar manualmente"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

**6.** Confira a **Lista de disciplinas**. Para remover um código, clique no **X** ao lado dele; **Limpar** remove todos.

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/crawler-lista.png"
    alt="Lista de disciplinas com MAC2166 e PCC3100"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

**7.** Clique em **Confirmar**. O USPolis busca cada disciplina no Júpiter/Janus e cadastra as turmas. Com muitas disciplinas isso pode levar alguns minutos; aguarde sem fechar a página.

**8.** Ao terminar, aparece o resultado da importação, uma linha por disciplina:

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/crawler-resultado.png"
    alt="Resultado: MAC2166 com 13 turmas novas e PCC3100 com 20 turmas já cadastradas"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

Como ler o resultado:

- A primeira parte diz o que aconteceu com a **disciplina**:
  - **"disciplina cadastrada no prédio …"**: ela não existia no USPolis e foi criada no seu prédio;
  - **"disciplina adicionada ao prédio …"**: ela já existia em outro prédio e agora também está no seu;
  - **"dados da disciplina atualizados"**: ela já estava no seu prédio.
- A segunda parte conta só as turmas do **oferecimento que o Júpiter/Janus mostra agora**:
  - **"N turmas novas cadastradas"**: turmas criadas nesta importação;
  - **"N já estavam cadastradas"**: turmas desse oferecimento que o USPolis já tinha (de uma importação anterior ou de outro prédio). Elas não são duplicadas.

  Turmas de semestres anteriores não entram na conta. No exemplo, a PCC3100 tem 20 turmas no Júpiter e as 20 já estavam cadastradas.
- Se alguma disciplina falhar, ela aparece em uma lista separada com o motivo (por exemplo, código inexistente ou turmas ainda não públicas). Se o motivo não for claro, tire um print da tela e envie para a equipe do USPolis.

**9.** Feche o resultado e filtre a tabela pelo código da disciplina (filtro da coluna **Disciplina**) para ver as turmas novas. Use a barra de rolagem horizontal para ver todas as colunas (vagas, professores, calendários etc.).

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/crawler-turmas.png"
    alt="Turmas de MAC2166 filtradas na tabela"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

A disciplina também passa a aparecer na página de [Disciplinas](/oferings/subjects/) do seu prédio; veja como [encontrar uma disciplina](/oferings/subjects/#encontrar-uma-disciplina) e conferir em quais prédios ela está.

**10.** Repita a partir do passo 3 com a fonte **Janus** para as disciplinas da pós-graduação.

### Turmas com "Você não tem acesso"

Disciplinas comuns a vários cursos (como as do ciclo básico) costumam ter turmas em mais de um prédio. Na tabela, as turmas dessas disciplinas que são alocadas em **outros prédios** aparecem com a mensagem **Você não tem acesso** e o usuário que as alocou por último. Você pode **ver** essas turmas, mas não pode editar, alocar ou excluir. As turmas do seu prédio continuam com todas as ações disponíveis.

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/classes/crawler-sem-acesso.png"
    alt="Turma 10 de MAC2166, alocada pelo Biênio, com a mensagem Você não tem acesso, acima de uma turma do próprio prédio com todas as ações"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

### Atualizar turmas já importadas {#atualizar-turmas-ja-importadas}

Para trazer mudanças feitas depois no Júpiter/Janus, use **+ Opções › Atualizar › Júpiter/Janus**, escolha a **Fonte** e as disciplinas. São atualizados os dados da disciplina (nome, créditos e professores) e, nas turmas do oferecimento atual que já estão no USPolis, os professores, as vagas e o tipo da turma. Horários e alocações não são alterados.

O resultado mostra quantas turmas foram atualizadas. Se o Júpiter/Janus tiver turmas novas que ainda não estão no USPolis, o resultado avisa; para cadastrá-las, faça uma nova [importação](#importar-do-jupiter-janus): as turmas já existentes não são duplicadas.

Só é possível atualizar disciplinas que estão em algum dos seus prédios.

## Conflitos de horário

Ao alocar sala e horário de uma turma, o sistema pode acusar sobreposição com outras turmas ou reservas na mesma sala — veja como interpretar e resolver esses casos em [Conflitos](/oferings/conflicts/).
