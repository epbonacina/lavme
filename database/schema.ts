import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const usersTable = sqliteTable("usuarios", {
  id: int().primaryKey({ autoIncrement: true }),
  nomeCompleto: text().notNull(),
  nomeDeUsuario: text().notNull().unique(),
  hashDaSenha: text().notNull(),
  sal: text().notNull(),
});

export const auditLogsTable = sqliteTable("logsDeAuditoria", {
  id: int().primaryKey({ autoIncrement: true }),
  nomeDaTabela: text().notNull(),
  idDaEntidade: int().notNull(),
  acao: text({ enum: ["CREATE", "UPDATE", "SOFT-DELETE"] })
    .notNull(),
  idDoUsuario: int().notNull().references(() => usersTable.id),
  metadados: text(),
  dateEHora: int({ mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

export enum BillingRegime {
  ForEachServiceProvided = "A cada prestação de serviço",
  Monthly = "Mensal",
}

export const clientsTable = sqliteTable("clientes", {
  id: int().primaryKey({ autoIncrement: true }),
  nome: text().notNull(),
  cpfOuCnpj: text().unique(),
  dataDeNascimento: int({ mode: "timestamp" }),
  regimeDeCobrancas: text({
    enum: Object.values(BillingRegime) as [BillingRegime, ...BillingRegime[]],
  }).notNull().default(BillingRegime.ForEachServiceProvided),
});

export enum ContactType {
  Telefone = "Telefone",
  Email = "E-mail",
  WhatsApp = "WhatsApp",
}

export const contactInformationsTable = sqliteTable("informacoesDeContato", {
  id: int().primaryKey({ autoIncrement: true }),
  idDoCliente: int().notNull().references(() => clientsTable.id),
  tipo: text({
    enum: Object.values(ContactType) as [ContactType, ...ContactType[]],
  }).notNull(),
  valor: text().notNull(),
  aceitaNotificacoes: int({ mode: "boolean" }).notNull().default(false),
});

export const addressesTable = sqliteTable("enderecos", {
  id: int().primaryKey({ autoIncrement: true }),
  idDoCliente: int().notNull().references(() => clientsTable.id),
  cep: text().notNull(),
  logradouro: text().notNull(),
  numero: text().notNull(),
  complemento: text(),
  bairro: text().notNull(),
  cidade: text().notNull(),
  estado: text().notNull(),
  aceitaEntregas: int({ mode: "boolean" }).notNull().default(true),
  aceitaColetas: int({ mode: "boolean" }).notNull().default(true),
});
