# Interview Sim UI (Frontend)

Esta é a interface (Frontend) para o projeto Interview Sim, uma ferramenta minimalista de prática de entrevistas usando Inteligência Artificial e clonagem de voz.

## Tecnologias
Este projeto utiliza código estático puro (Vanilla):
- **HTML5**
- **CSS3**
- **JavaScript**

## Como rodar localmente
Não há processo de build. Para rodar, você pode simplesmente abrir o arquivo `index.html` em um navegador, ou (recomendado) usar uma extensão como o *Live Server* do VSCode para servir a pasta localmente.

### Conectando ao Backend
O frontend depende de uma API (o `interview-sim-api`) para buscar as perguntas e processar o texto em áudio (Text-to-Speech).
Por padrão, o `script.js` espera encontrar as rotas `/api/question/random` e `/api/tts` no mesmo domínio (caso estejam servidos juntos). 

Se o seu Backend estiver em outro servidor (ex: na Render ou AWS), edite o arquivo `script.js` e altere as URLs `fetch('/api/...')` para apontarem para o domínio do seu Backend:
```javascript
const API_URL = "https://SEU_DOMINIO_NO_RENDER_OU_AWS.com";
const res = await fetch(API_URL + '/api/question/random');
```

## Deploy (Vercel)
Este frontend está totalmente otimizado para o Vercel. 
Basta conectar o seu repositório do GitHub (`interview-sim-ui`) no Vercel e o deploy será feito em segundos. Nenhuma configuração adicional é necessária.
