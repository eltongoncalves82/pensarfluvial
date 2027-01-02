// CONTEÚDOS DO SITE: fundadores, quem se juntou, roteiro e publicações.
// Pode mudar os textos entre aspas. Mantenha as aspas, as vírgulas e os parênteses.
// As datas escrevem-se assim: ano-mês-dia ('2027-01-04').
// Os restantes textos (manifesto, princípios, perguntas frequentes) estão no index.html.

// FUNDADORES: cinco pessoas. Preencha cada entrada.
// foto: caminho da imagem (ex.: "fotos/nome.jpg") ou vazio para mostrar as iniciais. Sem percurso, aparece «Percurso a apresentar em breve».
// profissional: texto curto e/ou link (https://...). desportivo: lista de [modalidade, texto].
const FUNDADORES = [
  { nome: "José Cabral Vaz", papel: "Fundador do Pensar Fluvial", foto: "fotos/jose.webp",
    profissional: { texto: "Percurso profissional completo no LinkedIn.", link: "https://linkedin.com/josecabralvaz" },
    desportivo: [
      ["Natação", "Nadador do Fluvial desde 1972 e campeão nacional em vários escalões etários."],
      ["Polo aquático", "Fez parte do grupo que criou a secção de polo aquático do Fluvial e, enquanto jogou, representou sempre a seleção nacional."],
      ["Masters", "Desde 2014, campeão e recordista nacional em diferentes provas nas várias épocas."],
    ] },
  { nome: "Pedro Santana", foto: "fotos/pedro-santana.webp",
    profissional: { texto: "Bancário desde 1990. De 1990 a 2003 no BCP e de 2003 a 2026 no BST." },
    desportivo: [
      ["Natação", "Ingressou no Clube Fluvial Portuense em 1975, na natação. Campeão nacional e seleção da AENP."],
      ["Polo aquático", "Em 1984, fundador da equipa de polo aquático. Seleção da AENP e estágio da seleção nacional."],
      ["Masters", "Master desde 2010. Campeão nacional."],
    ] },
  { nome: "Teresa Brandão", nomeCompleto: "Maria Teresa Brandão", papel: "Fundadora do Pensar Fluvial", foto: "fotos/teresa-brandao-retrato.webp",
    profissional: { texto: "Percurso profissional completo no LinkedIn.", link: "https://www.linkedin.com/in/maria-teresa-brandão-5063232/" },
    desportivo: [
      ["Polo aquático", "Pioneira do polo aquático feminino em Portugal."],
      ["Masters", "Desde 2008, campeã e recordista nacional em várias provas, em várias épocas."],
    ] },
  { nome: "António Portela", foto: "fotos/antonio-portela-retrato.webp",
    profissional: { texto: "Percurso profissional completo no LinkedIn.", link: "https://www.linkedin.com/in/antónio-portela-3bb8a43/" },
    desportivo: [
      ["Natação", "Atleta de natação de competição até 1997, tendo sido várias vezes campeão nacional, recordista nacional e internacional por Portugal."],
      ["Masters", "Master desde 2022, tendo sido várias vezes campeão nacional e recordista nacional."],
    ] },
  { nome: "Miguel Pires", foto: "fotos/miguel-pires.webp",
    profissional: { texto: "Empresário na área dos eventos e engenheiro de som há mais de 30 anos." },
    desportivo: [
      ["Natação", "Ingressou na natação em meados dos anos 80, tendo sido campeão nacional e integrado a seleção da Associação de Natação do Porto (ANP)."],
      ["Masters", "Nadador masters desde 2015, representando o Clube Fluvial Portuense desde 2018. Várias vezes campeão nacional."],
    ] },
];

// ADERENTES: só quem marcou a caixa de autorização no formulário. Escreva ["Nome", "1234"] (nome e número de sócio)
// ou só "Nome" para quem autorizou apenas o nome. Não guardar aqui contactos nem outros dados.
// Os fundadores entram aqui também e ficam marcados como fundadores.
const ADERENTES = [
  "José Cabral Vaz",
  "Pedro Santana",
  "Teresa Brandão",
  "António Portela",
  "Miguel Pires",
];

// TEMAS: a abreviatura da esquerda é usada no roteiro e nas publicações. Mude só o nome da direita.
const TEMAS = { mov: "O movimento", gov: "Governação", des: "Desporto", fin: "Finanças", dig: "Digital e IA", com: "Comunidade" };

// ROTEIRO: um tema por quinzena. ini e fim são o primeiro e o último dia.
const ROTEIRO = [
  { id: 'mov', ini: '2027-01-04', fim: '2027-01-17', titulo: 'Lançamento: ouvir o Fluvial', resumo: 'Manifesto, questionário e sessão pública «Pensar Fluvial 2030», na semana de 11 a 17 de janeiro.', perg: 'O que deve mudar e o que deve permanecer no Fluvial?' },
  { id: 'gov', ini: '2027-01-18', fim: '2027-01-31', titulo: 'Governação e transparência', resumo: 'Relatórios trimestrais, proximidade aos sócios e Provedor do Sócio.', perg: 'Que informação gostaria que o clube publicasse com regularidade?' },
  { id: 'des', ini: '2027-02-01', fim: '2027-02-14', titulo: 'Da Natação ao Remo', resumo: 'Todas as modalidades do Fluvial: metas desportivas, Academia Fluvial, treinadores e apoio aos atletas.', perg: 'O que faria do Fluvial o melhor clube para treinar e competir?' },
  { id: 'fin', ini: '2027-02-15', fim: '2027-02-28', titulo: 'Sustentabilidade financeira', resumo: 'Crescer primeiro com o que já temos: ocupar melhor as instalações, alargar a oferta e reforçar a área comercial.', perg: 'Que serviço gostaria que o Fluvial oferecesse nos horários livres da piscina?' },
  { id: 'dig', ini: '2027-03-01', fim: '2027-03-14', titulo: 'Clube moderno: digital e comunicação', resumo: 'App para famílias e sócios, um canal oficial por assunto, dados ao serviço dos treinadores.', perg: 'Que tarefa com o clube gostaria de tratar no telemóvel?' },
  { id: 'com', ini: '2027-03-15', fim: '2027-03-28', titulo: 'Comunidade e marca', resumo: 'Gerações Fluvial, ligação ao Porto e ao Douro, e o plano a 10 anos.', perg: 'Que momento ou pessoa do Fluvial merece ser recordado?' },
];

// PUBLICAÇÕES: [data, título, resumo, tema]. Um "true" no fim põe a publicação em destaque.
// Quando chega a data, o site passa sozinho de «Em breve» a «Publicado».
const PUBLICACOES = [
  ['2027-01-04', 'Porque nasce o Pensar Fluvial?', 'Respeito pelo legado, preparar a próxima década, abertura aos sócios.', 'mov'],
  ['2027-01-07', 'Que Fluvial queremos em 2030?', 'As perguntas que nos trazem até aqui, e o questionário para todos.', 'mov'],
  ['2027-01-11', 'A força do Fluvial está nas pessoas', 'Atletas, famílias, treinadores, voluntários e sócios.', 'com'],
  ['2027-01-14', 'Convite: sessão pública «Pensar Fluvial 2030»', 'Uma conversa aberta a todos. Primeiro ouvimos os sócios. O que fizermos a seguir nasce daí.', 'mov'],
  ['2027-01-18', 'O que faz um grande clube?', 'O que aprendemos com clubes de referência.', 'gov'],
  ['2027-01-21', 'Transparência e participação', 'Contas à vista, sempre nas mesmas datas.', 'gov'],
  ['2027-01-25', 'Um provedor para sócios e famílias', 'Ouvidos e com resposta, em prazos conhecidos.', 'gov'],
  ['2027-01-28', 'Renovar sem romper', 'O texto de fundo do movimento.', 'mov', true],
  ['2027-02-01', 'Da natação ao remo: a identidade do Fluvial', 'Todas as modalidades que contam a história do clube.', 'des'],
  ['2027-02-04', 'Os clubes vencedores planeiam a longo prazo', 'Formação, percurso de talento e metas claras.', 'des'],
  ['2027-02-08', 'Academia Fluvial: um percurso para cada atleta', 'Da primeira braçada ao rendimento nacional.', 'des'],
  ['2027-02-11', 'Treinadores: o maior ativo do clube', 'Formação contínua e um centro de performance.', 'des'],
  ['2027-02-15', 'A oportunidade está na capacidade disponível', 'Piscinas de grande qualidade com horários por ocupar.', 'fin'],
  ['2027-02-18', 'Escolas, empresas, adultos e seniores', 'Diversificar a oferta sem comprometer a missão desportiva.', 'fin'],
  ['2027-02-22', 'Medir margem, não apenas faturação', 'Cada iniciativa tem de compensar os recursos que usa.', 'fin'],
  ['2027-02-25', 'Patrocínios, eventos e a marca Fluvial', 'Uma área comercial ao serviço de todas as modalidades.', 'fin'],
  ['2027-03-01', 'Um clube mais próximo', 'A app ao serviço das famílias e dos sócios.', 'dig'],
  ['2027-03-04', 'Um canal oficial por assunto', 'Menos grupos informais, mais informação certa.', 'dig'],
  ['2027-03-08', 'Dados ao serviço dos treinadores', 'O passaporte do atleta e o painel mensal.', 'dig'],
  ['2027-03-11', 'Proteger os mais novos no digital', 'Regras antes da tecnologia.', 'dig'],
  ['2027-03-15', 'Gerações Fluvial', 'As histórias de quem fez o clube.', 'com'],
  ['2027-03-18', 'Mais Porto, mais Douro', 'O clube na cidade e a cidade no clube.', 'com'],
  ['2027-03-22', 'Pensar os próximos 10 anos', 'Um plano Fluvial 2037, feito com os sócios.', 'gov'],
  ['2027-03-25', 'Obrigado: o que ouvimos', 'Balanço das contribuições de sócios, atletas e famílias.', 'mov'],
];
