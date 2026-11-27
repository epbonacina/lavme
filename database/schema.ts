import { customType, int, sqliteTable, text } from "drizzle-orm/sqlite-core";

const plainDate = customType<{ data: Temporal.PlainDate; driverData: string }>({
  dataType() {
    return "text";
  },

  toDriver(value: Temporal.PlainDate): string {
    return value.toString();
  },

  fromDriver(value: string): Temporal.PlainDate {
    return Temporal.PlainDate.from(value);
  },
});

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
  ACadaPrestacaoDeServico = "A cada prestação de serviço",
  Mensal = "Mensal",
}

export const clientsTable = sqliteTable("clientes", {
  id: int().primaryKey({ autoIncrement: true }),
  nome: text().notNull(),
  cpfOuCnpj: text().unique(),
  dataDeNascimento: plainDate(),
  regimeDeCobrancas: text({
    enum: Object.values(BillingRegime) as [BillingRegime, ...BillingRegime[]],
  }).notNull().default(BillingRegime.ACadaPrestacaoDeServico),
});
export type ClientSelectionModel = typeof clientsTable.$inferSelect;
export type ClientInsertionModel = typeof clientsTable.$inferInsert;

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

export type AddressSelectionModel = typeof addressesTable.$inferSelect;
export type AddressInsertionModel = typeof addressesTable.$inferInsert;
