---
prev:
  text: 'Salas'
  link: '/oferings/classrooms'

next:
  text: 'Turmas'
  link: '/oferings/classes'
---

# Disciplinas

Esta página organiza o cadastro das disciplinas que podem aparecer no [Mapa de Salas](/allocations/) e ser usadas para criar [Turmas](/oferings/classes/).

::: tip Não cadastre à mão: importe do Júpiter/Janus
O cadastro de disciplinas pode ser **automatizado**. Em vez de preencher o formulário, informe só os códigos e o USPolis busca no Júpiter (graduação) ou no Janus (pós-graduação) o nome, os créditos e os professores:

- **Só as disciplinas**: botão **Importar do Júpiter/Janus**, nesta página. Veja [Importar do Júpiter/Janus](#importar-do-jupiter-janus).
- **Disciplinas e turmas de uma vez** (o mais comum no início do semestre): **Turmas › + Opções › Júpiter/Janus**. Veja [Importar turmas do Júpiter/Janus](/oferings/classes/#importar-do-jupiter-janus).

As duas formas também resolvem o caso de uma disciplina **já cadastrada por outro prédio**: ela é adicionada ao seu prédio, sem duplicar. Use o [cadastro manual](#cadastrar-manualmente) só para disciplinas que não estão no Júpiter/Janus.
:::

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/subjects/image.png"
    alt="Tabela de disciplinas com os botões Cadastrar manualmente e Importar do Júpiter/Janus"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

## O que aparece na tela

A tabela lista as disciplinas **dos seus prédios** com **Código**, **Nome**, **Professores**, **Prédios**, **Tipo** (ex.: Semestral), **Créditos Aula** e **Créditos Trabalho**, além das **Opções** de cada linha. Assim como nas demais tabelas do sistema, cada coluna tem seu próprio filtro e a lista é paginada no rodapé.

Na coluna **Professores**, os nomes marcados com **(R)** indicam o professor responsável pela disciplina; passe o mouse sobre um nome cortado para ver o nome completo em um tooltip.

No canto superior direito ficam os dois jeitos de cadastrar: **Importar do Júpiter/Janus** (recomendado) e **Cadastrar manualmente**.

## Importar do Júpiter/Janus {#importar-do-jupiter-janus}

Cadastra ou atualiza disciplinas a partir do código, sem digitar nome, créditos e professores. As **turmas não são importadas** por aqui: para trazer as turmas junto, use a [importação da página de Turmas](/oferings/classes/#importar-do-jupiter-janus).

<div style="display: flex; justify-content: center; width: 100%;">
  <img
    src="/oferings/subjects/importar-disciplina.gif"
    alt="Animação: importando a disciplina MAC2166 do Júpiter e conferindo que ela passou a aparecer no prédio Civil"
    style="border-radius: 8px; max-width: 100%; height: auto; box-shadow: 0 4px 16px rgba(0,0,0,0.1);"
  />
</div>

**1.** Clique em **Importar do Júpiter/Janus**.

**2.** Escolha a **Fonte**: **Júpiter** para disciplinas da graduação ou **Janus** para as da pós-graduação. Se você tem acesso a mais de um prédio, escolha também o **Prédio**.

**3.** Informe as disciplinas, de uma destas formas (dá para combinar as duas):

- **Selecionar disciplinas do seu prédio**: lista as disciplinas que já estão no seu prédio, para atualizar os dados delas.
- **Adicionar manualmente**: digite os códigos separados por vírgula (por exemplo, `MAC2166, PCC3100`) e clique no **+**. Use este campo para disciplinas que ainda **não aparecem** na sua lista, inclusive as cadastradas por outros prédios.

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/subjects/disciplinas-importar-modal.png"
    alt="Modal Importar disciplinas com MAC2166 na lista"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

**4.** Clique em **Confirmar**. Ao terminar, aparece o resultado, uma linha por disciplina:

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/subjects/disciplinas-importar-resultado.png"
    alt="Resultado: MAC2166 - disciplina adicionada ao prédio Civil"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

- **"disciplina cadastrada no prédio …"**: a disciplina não existia no USPolis e foi criada no seu prédio.
- **"disciplina adicionada ao prédio …"**: ela já existia em outro prédio e agora também está no seu. Os outros prédios continuam vinculados.
- **"dados da disciplina atualizados"**: ela já estava no seu prédio; nome, créditos e professores foram atualizados com o Júpiter/Janus.
- Se alguma disciplina falhar, ela aparece em uma lista separada com o motivo (por exemplo, código digitado errado). Se o motivo não for claro, tire um print da tela e envie para a equipe do USPolis.

**5.** Feche o resultado e [encontre a disciplina](#encontrar-uma-disciplina) na tabela.

## Encontrar uma disciplina {#encontrar-uma-disciplina}

Digite o código (ou parte dele) no filtro da coluna **Código**. Para procurar pelo nome, use o filtro da coluna **Nome**. A coluna **Prédios** mostra todos os prédios em que a disciplina está; no exemplo, a MAC2166 depois de importada pela Civil:

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/subjects/disciplinas-importar-filtro.png"
    alt="Tabela filtrada pela MAC2166, com os prédios Biênio, Elétrica, Mecânica e Civil"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

Se a disciplina **não aparece** no filtro, ela ainda não está em nenhum dos seus prédios (mesmo que outro prédio já a tenha cadastrado). Importe-a pelo código, como descrito [acima](#importar-do-jupiter-janus).

## Disciplinas compartilhadas entre prédios

Cada disciplina existe uma única vez no USPolis, identificada pelo código, e pode estar vinculada a vários prédios, como a MAC2166 da imagem acima. Disciplinas que ainda não estão vinculadas a nenhum dos seus prédios **não aparecem** na sua lista.

Em uma disciplina compartilhada com prédios aos quais você não tem acesso, os botões de editar e excluir ficam desabilitados, para que a alteração não afete os outros prédios. A importação do Júpiter/Janus continua funcionando para ela.

## Cadastrar manualmente {#cadastrar-manualmente}

Para disciplinas que não estão no Júpiter/Janus, use **Cadastrar manualmente**. O mesmo formulário é usado ao editar uma disciplina existente:

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/subjects/image-1.png"
    alt="Modal de cadastro manual de disciplina"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

Os campos são:

- **Prédios**: um ou mais prédios onde a disciplina é oferecida.
- **Código da Disciplina** e **Nome da Disciplina**.
- **Tipo de turma**: periodicidade padrão da disciplina (ex.: Semestral, Quadrimestral).
- **Créditos Aula** e **Créditos Trabalho**.
- **Professores**: digite o nome do professor no campo de busca e clique em **Adicionar** para incluí-lo na lista de **Professores adicionados**; é possível adicionar mais de um professor à mesma disciplina.

Depois de preencher os campos obrigatórios, use **Cadastrar** para salvar. Se der erro, o formulário continua aberto com o que você digitou, e a mensagem explica o motivo.

### A disciplina já está cadastrada

Se o código informado já existe no USPolis (cadastrado por outro prédio), o sistema avisa e mostra em quais prédios a disciplina está:

<div style="
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
">
  <img
    src="/oferings/subjects/disciplina-ja-cadastrada.png"
    alt="Aviso de disciplina já cadastrada com a opção de adicionar ao prédio"
    style="
      border-radius: 8px;
      max-width: 100%;
      height: auto;
      box-shadow: 0 4px 16px rgba(0,0,0,0.1);
    "
  />
</div>

- **Adicionar ao meu prédio**: vincula a disciplina existente aos prédios selecionados no formulário. Os dados atuais (nome, professores e créditos) são mantidos e o que você preencheu não é usado; os outros prédios continuam vinculados.
- **Voltar**: retorna ao formulário sem salvar.

A [importação do Júpiter/Janus](#importar-do-jupiter-janus) faz esse vínculo automaticamente e ainda atualiza os dados da disciplina.

## Ações comuns

Na coluna **Opções** de cada linha da tabela é possível **duplicar**, **editar** ou **excluir** a disciplina. Tenha cuidado ao excluir uma disciplina que já tenha [turmas](/oferings/classes/) vinculadas: as turmas e suas alocações também são apagadas.
