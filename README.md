# Clínica API

API REST de uma clínica feita com **NestJS, TypeScript, MongoDB e Mongoose**.
O objetivo é praticar o CRUD completo, validações, Soft Delete, Hard Delete e regras de negócio entre coleções.

## 1. Como executar

### Requisitos

- Node.js 22 ou superior e npm
- MongoDB local em execução ou uma conexão MongoDB Atlas
- Insomnia ou Postman para testar (opcional)

Abra a pasta `clinica-api` no VS Code e execute no terminal:

```bash
npm install
```

Crie o arquivo `.env` a partir de `.env.example`. No PowerShell do Windows:

```powershell
Copy-Item .env.example .env
```

No Linux/macOS: `cp .env.example .env`.

### Conexão com MongoDB Atlas

No Atlas, crie um cluster gratuito, um usuário de banco e autorize o IP da sua rede. Em **Connect > Drivers**, copie a URI e configure o arquivo `.env`:

```env
MONGO_DB_URI=mongodb+srv://USUARIO:SENHA@HOST/clinica-api?retryWrites=true&w=majority&authSource=admin
PORT=3000
```

Substitua `USUARIO`, `SENHA` e `HOST` pelos dados do seu cluster. Se a senha possuir caracteres reservados de URI (como `@`, `#` ou `/`), codifique-os com percent-encoding. O `.env` é ignorado pelo Git; nunca publique credenciais.

Alternativa local, se houver um servidor MongoDB em execução: `mongodb://127.0.0.1:27017/clinica-api`.

### Preparar o banco pelo Mongosh (opcional)

Abra um terminal na raiz do projeto. Conecte ao Atlas com o comando fornecido em **Connect > Shell** (digite a senha quando solicitada):

```bash
mongosh "mongodb+srv://HOST/" --apiVersion 1 --username USUARIO
```

Dentro do Mongosh, execute:

```javascript
load('scripts/setup-mongo.js')
use clinica-api
show collections
```

O script cria as três coleções caso ainda não existam, sem apagar dados existentes. A API também pode criar as coleções automaticamente. Os exemplos de pacientes e consultas são fictícios.

### Iniciar a API

```bash
npm run start:dev
```

Com a conexão válida e o servidor em execução, a API estará disponível em `http://localhost:3000`.

Se ocorrer `ETIMEDOUT` na conexão ao Atlas, confira a lista de IPs autorizados e a conectividade TCP na porta 27017. Uma rede institucional pode bloquear essa porta; solicite suporte à equipe responsável ou use uma rede autorizada que permita a conexão.

Para compilar e executar sem watch:

```bash
npm run build
npm start
```

## 2. Organização

```text
src/
├── app.module.ts
├── main.ts
├── common/             # Tratamento dos erros de validação do Mongoose
├── pacientes/          # Schema, DTOs, service, controller e module
├── medicos/            # Schema, DTOs, service, controller e module
└── consultas/          # Schema, DTOs, service, controller e module
```

- **Schema**: define os campos, tipos e regras no banco.
- **DTO**: define os dados aceitos nas requisições.
- **Controller**: recebe a requisição e chama o service.
- **Service**: executa as regras de negócio e acessa os models.
- **Module**: registra os controllers, services e schemas usados pelo módulo.

## 3. Rotas

| Método | Rota | Sucesso | O que faz |
|---|---|---:|---|
| POST | `/pacientes` | 201 | Cria paciente |
| GET | `/pacientes` | 200 | Lista pacientes ativos |
| GET | `/pacientes/:id` | 200 | Busca paciente, inclusive inativo |
| PATCH | `/pacientes/:id` | 200 | Atualiza dados cadastrais |
| PATCH | `/pacientes/:id/reativar` | 200 | Restaura paciente inativo |
| DELETE | `/pacientes/:id` | 204 | Desativa paciente sem consulta agendada |
| POST | `/medicos` | 201 | Cria médico |
| GET | `/medicos` | 200 | Lista médicos |
| GET | `/medicos/:id` | 200 | Busca médico |
| PATCH | `/medicos/:id` | 200 | Atualiza médico e alerta se valor < 50 |
| DELETE | `/medicos/:id` | 204 | Remove médico sem proteção e sem histórico |
| POST | `/consultas` | 201 | Agenda consulta para paciente e médico ativos |
| GET | `/consultas` | 200 | Lista consultas, inclusive canceladas |
| GET | `/consultas/:id` | 200 | Busca consulta |
| PATCH | `/consultas/:id` | 200 | Atualiza valor ou observações |
| PATCH | `/consultas/:id/finalizar` | 200 | Finaliza e soma uma consulta ao paciente |
| PATCH | `/consultas/:id/cancelar` | 200 | Cancela e registra `deletedAt` |
| DELETE | `/consultas/:id` | 204 | Remove fisicamente apenas consulta cancelada |

IDs inexistentes (mas com formato válido) retornam 404. Dados inválidos, IDs malformados e violações das regras de negócio retornam 400.

## 4. Testes no Insomnia ou Postman

Use a URL base `http://localhost:3000`. Nos requests com JSON, selecione o tipo de corpo JSON (`Content-Type: application/json`). Copie os campos `_id` das respostas para substituir `ID_PACIENTE`, `ID_MEDICO` e `ID_CONSULTA` nas próximas requisições.

### 4.1. Criar paciente — POST /pacientes

```json
{
  "nome": "João Silva",
  "idade": 25,
  "convenio": "Unimed"
}
```

Esperado: 201, `ativo: true` e `totalConsultasRealizadas: 0`.

### 4.2. Criar médico — POST /medicos

```json
{
  "nome": "Ana Souza",
  "especialidade": "Cardiologia",
  "valorConsulta": 150
}
```

Esperado: 201, `ativo: true` e `protegido: false`.

### 4.3. Agendar consulta — POST /consultas

```json
{
  "pacienteId": "ID_PACIENTE",
  "medicoId": "ID_MEDICO",
  "dataConsulta": "2027-01-10T13:00:00.000Z",
  "valorCobrado": 150
}
```

Esperado: 201, `status: "Agendada"` e `deletedAt: null`.

### 4.4. Atualizar dados — PATCH

`PATCH /pacientes/ID_PACIENTE`:

```json
{ "idade": 26 }
```

`PATCH /medicos/ID_MEDICO`:

```json
{ "valorConsulta": 40 }
```

Esperado: 200 e alerta no terminal: `Atenção: Valor de consulta abaixo do piso da clínica.`

`PATCH /consultas/ID_CONSULTA`:

```json
{ "valorCobrado": 40, "observacoesMedicas": "Retorno agendado" }
```

Esperado: 200, sem alterar os demais campos.

Teste o enum com `PATCH /consultas/ID_CONSULTA`:

```json
{ "status": "Inexistente" }
```

Esperado: 400 pelo `runValidators: true` e pelo filtro de exceções do Mongoose. Tentar `{"status":"Realizada"}` no PATCH comum também retorna 400, pois as mudanças válidas de estado devem passar pelas rotas de controle.

Teste campos sensíveis enviando `{"totalConsultasRealizadas": 999}` ao PATCH de paciente ou `{"protegido":false}` ao PATCH de médico. Ambos devem retornar 400.

### 4.5. Testar bloqueios antes de finalizar

- `DELETE /pacientes/ID_PACIENTE` → 400, pois há consulta agendada.
- `DELETE /consultas/ID_CONSULTA` → 400, pois a consulta não foi cancelada.

### 4.6. Finalizar atendimento — PATCH /consultas/ID_CONSULTA/finalizar

```json
{ "observacoesMedicas": "Paciente atendido. Sem intercorrências." }
```

O corpo é opcional; sem observações, as anteriores são preservadas.

Esperado: 200 e `status: "Realizada"`.

Agora execute `GET /pacientes/ID_PACIENTE` e confira `totalConsultasRealizadas: 1`. Repetir a finalização retorna 400 e não deve somar novamente.

### 4.7. Testar integridade referencial e Soft Delete

- `PATCH /consultas/ID_CONSULTA/cancelar` → 400, porque já foi realizada.
- `DELETE /consultas/ID_CONSULTA` → 400, porque não é cancelada.
- `DELETE /medicos/ID_MEDICO` → 400, porque tem histórico de consultas.
- `DELETE /pacientes/ID_PACIENTE` → 204, sem corpo.
- `GET /pacientes` → o paciente não aparece na lista.
- `GET /pacientes/ID_PACIENTE` → `ativo: false`, contador preservado.
- `PATCH /pacientes/ID_PACIENTE/reativar` → 200, `ativo: true`.

### 4.8. Cancelar e excluir outra consulta

Crie outra consulta com os mesmos IDs de paciente e médico. Use o novo `_id`.

- `PATCH /consultas/NOVO_ID/cancelar` → 200, `status: "Cancelada"` e `deletedAt` preenchido.
- `DELETE /consultas/NOVO_ID` → 204, sem corpo.
- `GET /consultas/NOVO_ID` → 404.

### 4.9. Testar médico protegido e exclusão física

Crie outro médico com `POST /medicos`:

```json
{
  "nome": "Carlos Lima",
  "especialidade": "Clínica Geral",
  "valorConsulta": 100,
  "protegido": true
}
```

Tente apagar o novo médico: `DELETE /medicos/ID_DO_MEDICO_PROTEGIDO` → 400. Para testar a exclusão bem-sucedida, crie um terceiro médico com `protegido: false`, sem consultas vinculadas, e execute DELETE com o ID dele → 204.

## 5. Conceitos aplicados

- `$set`: altera somente os campos informados.
- `$inc`: incrementa o contador diretamente no MongoDB.
- `new: true`: retorna o documento após a atualização.
- `runValidators: true`: ativa as validações do schema durante o update.
- `PartialType`: torna os campos do DTO opcionais para PATCH.
- `ValidationPipe`: rejeita campos não declarados nos DTOs, como `_id`, `createdAt` e `__v`.
- `Soft Delete`: mantém o paciente no banco, mas altera `ativo` para `false`.
- `Hard Delete`: remove de fato um médico ou uma consulta, somente quando permitido.
- `exists()`: verifica referências antes de excluir.

A mudança de estado da consulta usa um filtro com o status anterior para impedir duas finalizações concorrentes. O incremento é atômico no documento do paciente, mas a mudança da consulta e o incremento são duas operações separadas, como no exercício. Em produção, seria necessário usar transações (MongoDB em replica set ou cluster) e tratar concorrência nas verificações entre coleções para garantir consistência. Esta API é didática, sem autenticação; não use com dados reais de pacientes.

O projeto foi desenvolvido a partir do enunciado. Foram adotados os campos cadastrais descritos no exercício e `dataConsulta` para agendamento. Se aproveitar uma base antiga, faça backup e migre documentos existentes que não tenham os novos campos (por exemplo, `ativo: true` e `totalConsultasRealizadas: 0` quando ausentes), pois defaults não atualizam automaticamente os registros gravados anteriormente.

## 6. Publicação no GitHub

No GitHub Desktop, adicione a pasta local como repositório (crie um repositório se necessário), faça o commit e clique em **Publish repository**. Não inclua o `.env`, `node_modules` ou `dist`.

## 7. Situação da validação

Os testes descritos acima são um roteiro com resultados esperados, não um registro de testes executados. A conexão ao Atlas e os testes de integração ainda precisam ser confirmados em uma rede com acesso ao banco.
