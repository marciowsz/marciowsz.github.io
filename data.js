/* ==========================================================
   Conteúdo do portfólio. Edite aqui sem mexer no layout.
   ========================================================== */

/* ---- BADGES (Coursera) ---- */
window.BADGES = [
  {
    titulo: "APIs e Back-end",
    data: "2026-11-05",
    desc: "APIs RESTful seguras e documentadas com Spring Boot, Spring Data JPA, Spring Security e Swagger/OpenAPI.",
    img: "https://coursera-badge-assets.s3.amazonaws.com/preview/6ec6751894f04ee0ac120c9bfda04d8e.png",
    url: "https://coursera.org/share/d6403f7fe8b0198b52c75d22e6bb0a5a"
  },
  {
    titulo: "Desenvolvimento Java Backend",
    data: "2026-09-11",
    desc: "POO, Collections, Lambdas e Streams, concorrência e fundamentos de engenharia de software em Java.",
    img: "https://coursera-badge-assets.s3.amazonaws.com/preview/18f79fb7a6a24553ba2c4b910bc3acb3.png",
    url: "https://coursera.org/share/1c2bb54f5c9a9008b796bc7f5f2901ad"
  },
  {
    titulo: "Arquitetura de Software",
    data: "2026-11-04",
    desc: "Estilos arquiteturais, diagramas UML, padrões de projeto, SDLC, Agile e Scrum.",
    img: "https://coursera-badge-assets.s3.amazonaws.com/preview/c8bbb7eeeb8e480db2d7ef5d1c58f784.png",
    url: "https://coursera.org/share/5751db793ee8b36b787411e0524eac38"
  }
];

/* ---- CERTIFICADOS (Coursera) ----
   id = código de verificação (coursera.org/verify/ID); o PDF fica em assets/certs/ID.pdf */
window.CERTIFICADOS = [
  { id: "52MQ8LADNAWV", titulo: "Building Applications with Spring Boot and MVC Architecture", emissor: "Board Infinity", data: "2026-11-04", tags: ["Spring Boot", "MVC"] },
  { id: "JF8VZI796W51", titulo: "Software Architecture", emissor: "University of Alberta", data: "2026-11-04", tags: ["Arquitetura", "UML"] },
  { id: "4PL6SPCBUWAT", titulo: "Introduction to SQL and Relational Databases", emissor: "Universitat Politècnica de València", data: "2026-11-04", tags: ["SQL", "Relacional"] },
  { id: "MMT587H11QJG", titulo: "Introduction to Software Engineering", emissor: "IBM", data: "2026-10-05", tags: ["SDLC", "Engenharia"] },
  { id: "X7KY0KE42NHS", titulo: "Java Programming Fundamentals for Spring Boot Development", emissor: "Board Infinity", data: "2026-09-12", tags: ["Java", "Spring"] },
  { id: "DKNBP2H5LTBM", titulo: "Introduction to Object-Oriented Programming with Java", emissor: "LearnQuest", data: "2026-09-09", tags: ["Java", "POO"] },
  { id: "6FRRWQ621E9D", titulo: "Data Analytics Foundations: Turn Data into Insights", emissor: "IBM", data: "2026-08-31", tags: ["Dados"] },
  { id: "LDDUNE2NUQFL", titulo: "ChatGPT & Zapier: Agentic AI for Everyone", emissor: "Vanderbilt University", data: "2026-08-31", tags: ["IA", "Automação"] }
];

window.PIPELINE = [
  {
    nome: "Captura",
    titulo: "Vídeo da portaria",
    desc: "Câmeras gravam a entrada de veículos. O pipeline processa o vídeo quadro a quadro e agrupa as leituras por passagem.",
    tech: "OpenCV · 30 fps · 1080p",
    out: `<span class="c">// quadro recebido</span>
{
  <span class="k">"video"</span>: <span class="s">"portaria_cam01.mp4"</span>,
  <span class="k">"quadro"</span>: <span class="n">213</span>,
  <span class="k">"t"</span>: <span class="n">7.10</span>
}`
  },
  {
    nome: "Detecção",
    titulo: "Onde está a placa?",
    desc: "Comecei com um YOLOv8s treinado no Roboflow (mAP@50 99,5%). Ele falhou no vídeo da garagem, então troquei por um detector de placas pronto, que achou a placa em todos os quadros testados.",
    tech: "YOLOv8s → open-image-models",
    out: `<span class="c">// caixa da placa</span>
{
  <span class="k">"bbox"</span>: [<span class="n">812</span>, <span class="n">1204</span>, <span class="n">168</span>, <span class="n">54</span>],
  <span class="k">"conf_det"</span>: <span class="n">0.88</span>
}`
  },
  {
    nome: "OCR",
    titulo: "Ler os caracteres",
    desc: "O recorte da placa vai para um OCR especializado em placas, que devolve o texto e a confiança de cada caractere.",
    tech: "fast-plate-ocr · ONNX Runtime",
    out: `<span class="c">// leitura de um quadro</span>
{
  <span class="k">"texto"</span>: <span class="s">"ABC1D23"</span>,
  <span class="k">"conf"</span>: [<span class="n">.98</span>,<span class="n">.97</span>,<span class="n">.99</span>,<span class="n">.95</span>,<span class="n">.71</span>,<span class="n">.96</span>,<span class="n">.94</span>]
}`
  },
  {
    nome: "Votação",
    titulo: "Um veículo, muitos quadros",
    desc: "Cada quadro dá uma leitura. Uma votação ponderada pela nitidez escolhe a placa da passagem, e a leitura de maior confiança fica segurada. A passagem termina após 8 s sem leitura.",
    tech: "votação ponderada · janela de 8 s",
    out: `<span class="c">// votos acumulados na passagem</span>
{
  <span class="k">"ABC1D23"</span>: <span class="n">0.87</span>,
  <span class="k">"ABC1023"</span>: <span class="n">0.09</span>,
  <span class="k">"A8C1D23"</span>: <span class="n">0.04</span>
}`
  },
  {
    nome: "Regras",
    titulo: "Aceitar ou conferir?",
    desc: "A decisão é regra de negócio, não do modelo. Confiança abaixo de 70%, menos de 7 caracteres, leitura instável ou placa corrigida pelo cadastro: tudo vai para conferência humana.",
    tech: "regra de negócio · cadastro de placas",
    out: `<span class="k">if</span> conf < <span class="n">0.70</span> <span class="k">or</span> len(placa) < <span class="n">7</span>:
    status = <span class="s">"conferencia"</span>
<span class="k">elif</span> instavel <span class="k">or</span> corrigida:
    status = <span class="s">"conferencia"</span>
<span class="k">else</span>:
    status = <span class="s">"auto"</span>`
  },
  {
    nome: "Evento",
    titulo: "Pronto para o back-end",
    desc: "Cada passagem vira um evento num contrato fixo, com o caminho do quadro e do recorte para auditoria. É isso que um sistema de portaria consome.",
    tech: "contrato JSON estável",
    out: `{
  <span class="k">"placa"</span>: <span class="s">"ABC1D23"</span>,
  <span class="k">"confianca"</span>: <span class="n">0.91</span>,
  <span class="k">"status"</span>: <span class="s">"auto"</span>,
  <span class="k">"caminho_recorte"</span>: <span class="s">"recortes/p0042.jpg"</span>
}`
  }
];

window.DECISOES = [
  {
    id: "ADR-01",
    titulo: "Seed fixa (28) e versões travadas",
    contexto: "Comparar experimentos só é justo se a diferença vier da variável testada, não do sorteio.",
    decisao: "Seed fixa em random, numpy, torch e no treino do YOLO; requirements.txt gerado a partir das versões instaladas.",
    descartado: "Usar as versões que o Colab já traz, que mudam sem aviso."
  },
  {
    id: "ADR-02",
    titulo: "YOLOv8s pré-treinado, não nano e não do zero",
    contexto: "Dataset pequeno: 464 fotos e 940 anotações em 4 classes.",
    decisao: "Partir do modelo pré-treinado, versão small: leve, mas mais precisa que a nano.",
    descartado: "Treinar do zero (pouco dado) e a versão nano (menos precisa)."
  },
  {
    id: "ADR-03",
    titulo: "Trocar o detector treinado por um pronto",
    contexto: "Na garagem, o YOLO treinado não achou a placa ou desenhou caixas de 400 a 1450 px que não eram placa.",
    decisao: "Usar um detector de placas pronto: achou a placa em todos os quadros testados (confiança de 0,81 a 0,90).",
    descartado: "Retreinar com quadros da garagem: exigia GPU e rotulagem e não cabia no prazo."
  },
  {
    id: "ADR-04",
    titulo: "Fim de passagem em 8 segundos",
    contexto: "Com 2 s, um caminhão virava duas passagens (31 e 560 leituras).",
    decisao: "Janela de 8 s: o mesmo caminhão vira uma passagem com 591 leituras.",
    descartado: "2 s, que duplicava eventos."
  },
  {
    id: "ADR-05",
    titulo: "Placa corrigida pelo cadastro não é aceita sozinha",
    contexto: "O cadastro pode corrigir uma leitura parecida, mas isso também pode esconder um erro do OCR.",
    decisao: "AUTO_COM_CORRECAO = False: se o cadastro corrigiu, o evento vai para conferência. Acerto bruto e final são reportados separados.",
    descartado: "Aceitar a correção automaticamente, o que inflaria o acerto."
  }
];

window.PROJETOS = [
  {
    metodo: "POST",
    rota: "/portaria-api",
    nome: "Portaria API: o back-end do leitor de placas",
    resumo: "O outro lado do meu estágio: recebe o evento que o pipeline de visão emite e decide liberar, negar ou mandar para conferência. Evento idempotente, chave de API para a câmera e JWT para operadores, fila de conferência com trava otimista e auditoria de cada decisão. 45 testes rodando com H2 e PostgreSQL no CI. Na demo online, entre com demo / demo12345 (o primeiro acesso pode levar até 2 minutos).",
    stack: ["Java 21", "Spring Boot 4", "Spring Security", "PostgreSQL", "Flyway", "JUnit 5", "Docker", "GitHub Actions"],
    repo: "https://github.com/marciowsz/portaria-api",
    demo: "https://portaria-api-a4qf.onrender.com/swagger-ui.html",
    demoLabel: "Swagger online",
    badge: "novo · Java",
    destaque: true
  },
  {
    metodo: "POST",
    rota: "/triagem-chamados-ia",
    nome: "Triagem de chamados com IA",
    resumo: "API de suporte que classifica cada chamado com o Claude (categoria, prioridade e resumo) usando saída estruturada validada por Pydantic. Se a IA falhar, estiver sem chave ou recusar, regras por palavra-chave assumem; o texto do chamado é tratado como dado, não como instrução; e as métricas mostram quantas triagens da IA o atendente precisou corrigir.",
    stack: ["Python", "Flask", "Claude API", "Pydantic", "SQLite", "pytest", "Docker", "GitHub Actions"],
    repo: "https://github.com/marciowsz/triagem-chamados-ia",
    badge: "novo · IA",
    destaque: true
  },
  {
    metodo: "POST",
    rota: "/api-rest-projeto-final",
    nome: "API de Loja: REST completa em produção",
    resumo: "Usuários e produtos com CRUD, validação dos dados de entrada, erros padronizados, paginação e filtros, autenticação JWT com bcrypt, RBAC, Swagger, testes com Supertest e deploy em produção.",
    stack: ["Node.js 24", "Express", "SQLite", "JWT", "Swagger", "Supertest", "GitHub Actions"],
    repo: "https://github.com/marciowsz/api-rest-projeto-final",
    demo: "https://api-rest-projeto-final.onrender.com/api-docs",
    demoLabel: "Swagger em produção",
    destaque: true
  },
  {
    metodo: "PUT",
    rota: "/erp-persistencia-poliglota",
    nome: "ERP com persistência poliglota",
    resumo: "ERP dividido em 3 contextos delimitados (DDD), cada um com o banco certo: Redis para carrinho e sessão com TTL, MongoDB para catálogo flexível, PostgreSQL para faturas com transações e ROLLBACK. CI roda os scripts nos 3 bancos.",
    stack: ["PostgreSQL", "MongoDB", "Redis", "DDD", "GitHub Actions"],
    repo: "https://github.com/marciowsz/erp-persistencia-poliglota"
  },
  {
    metodo: "GET",
    rota: "/clinica-medica",
    nome: "Clínica médica: do modelo ao banco em produção",
    resumo: "10 tabelas com PK, FK, UNIQUE e CHECK; índices medidos com EXPLAIN ANALYZE antes e depois; papéis e permissões (admin, analista, app); transações com COMMIT, ROLLBACK e falha por saldo. Validado em PostgreSQL 16 no CI.",
    stack: ["PostgreSQL 16", "SQL", "Índices", "Segurança", "Docker"],
    repo: "https://github.com/marciowsz/clinica-medica-implementacao"
  },
  {
    metodo: "GET",
    rota: "/devops-task-api",
    nome: "Task API com pipeline de CI/CD",
    resumo: "API em Flask containerizada com Dockerfile e Compose. O pipeline do GitHub Actions roda os testes com pytest e publica a imagem no GitHub Container Registry.",
    stack: ["Python", "Flask", "pytest", "Docker", "Compose", "GHCR"],
    repo: "https://github.com/marciowsz/devops-task-api"
  },
  {
    metodo: "GET",
    rota: "/grafos-e-cache",
    nome: "Recomendações em grafo e cache de carrinho",
    resumo: "Modelo em grafo de usuários, produtos e amizades, com consultas de recomendação (amigos de amigos, interesses em comum) e carrinho em Redis com TTL e invalidação no checkout.",
    stack: ["Grafos", "Redis", "Cache"],
    repo: "https://github.com/marciowsz/EntregavelSemana9e12"
  },
  {
    metodo: "GET",
    rota: "/mongodb-ecommerce",
    nome: "Catálogo de e-commerce no MongoDB",
    resumo: "Modelagem orientada a documentos com arrays e subdocumentos, índice de texto, consultas com $elemMatch e análise de desempenho com explain(\"executionStats\").",
    stack: ["MongoDB", "mongosh", "Índices"],
    repo: "https://github.com/marciowsz/EntregavelSemana7e8"
  }
];

window.STACK = [
  { grupo: "Linguagens", itens: ["Java", "Python", "JavaScript / Node.js", "SQL"] },
  { grupo: "APIs", itens: ["Spring Boot / MVC", "Express", "Flask", "REST", "JWT + RBAC", "OpenAPI / Swagger"] },
  { grupo: "Dados", itens: ["PostgreSQL", "MongoDB", "Redis", "SQLite", "Modelagem relacional"] },
  { grupo: "Qualidade & Entrega", itens: ["JUnit 5", "pytest", "node:test + Supertest", "Docker", "GitHub Actions"] },
  { grupo: "IA", itens: ["APIs de LLM (Claude)", "Saída estruturada (JSON)", "Engenharia de prompt", "Agentes com Zapier", "Dev assistido por IA"] },
  { grupo: "Visão computacional", itens: ["YOLOv8 (Ultralytics)", "OCR de placas", "PyTorch", "Roboflow", "Google Colab"] }
];
