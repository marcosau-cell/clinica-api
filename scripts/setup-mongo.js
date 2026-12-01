// Executar no mongosh conectado ao Atlas: load('scripts/setup-mongo.js')
const banco = db.getSiblingDB('clinica-api');

for (const nome of ['pacientes', 'medicos', 'consultas']) {
  if (!banco.getCollectionNames().includes(nome)) {
    banco.createCollection(nome);
  }
}

print('Banco: ' + banco.getName());
printjson(banco.getCollectionNames());
