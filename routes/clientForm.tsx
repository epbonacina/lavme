import {
  addressesTable,
  BillingRegime,
  clientsTable,
} from "@/database/schema.ts";
import { db } from "@/database/index.ts";
import { define } from "../utils.ts";

class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

function readTrimmedString(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function getClientFromForm(
  form: FormData,
): typeof clientsTable.$inferInsert {
  const nome = readTrimmedString(form, "nome");
  if (!nome) {
    throw new ValidationError("Nome é obrigatório.");
  }

  const cpfOuCnpjRaw = readTrimmedString(form, "cpfOuCnpj");
  const cpfOuCnpj = cpfOuCnpjRaw ? cpfOuCnpjRaw : null;
  const dataNascimentoRaw = readTrimmedString(form, "dataDeNascimento");
  const regimeRaw = readTrimmedString(form, "regimeDeCobrancas");

  let dataDeNascimento: Temporal.PlainDate | null = null;
  if (dataNascimentoRaw) {
    try {
      dataDeNascimento = Temporal.PlainDate.from(dataNascimentoRaw);
    } catch {
      throw new ValidationError("Data de nascimento inválida.");
    }
  }

  const allowedRegimes = Object.values(BillingRegime) as string[];
  let regimeDeCobrancas: BillingRegime | undefined;
  if (regimeRaw) {
    if (!allowedRegimes.includes(regimeRaw)) {
      throw new ValidationError("Regime de cobranças inválido.");
    }
    regimeDeCobrancas = regimeRaw as BillingRegime;
  }

  return {
    nome,
    cpfOuCnpj,
    dataDeNascimento,
    regimeDeCobrancas,
  };
}

function getAddressFromForm(
  form: FormData,
): Omit<typeof addressesTable.$inferInsert, "idDoCliente"> {
  const cep = readTrimmedString(form, "cep");
  const logradouro = readTrimmedString(form, "logradouro");
  const numero = readTrimmedString(form, "numero");
  const bairro = readTrimmedString(form, "bairro");
  const cidade = readTrimmedString(form, "cidade");
  const estado = readTrimmedString(form, "estado").toUpperCase();
  const complementoRaw = readTrimmedString(form, "complemento");

  if (!cep || !logradouro || !numero || !bairro || !cidade || !estado) {
    throw new ValidationError(
      "Preencha todos os campos obrigatórios do endereço.",
    );
  }

  return {
    cep,
    logradouro,
    numero,
    bairro,
    cidade,
    estado,
    complemento: complementoRaw ? complementoRaw : null,
    aceitaEntregas: Boolean(form.get("aceitaEntregas")),
    aceitaColetas: Boolean(form.get("aceitaColetas")),
  };
}

export const handler = define.handlers({
  async POST(ctx) {
    const form = await ctx.req.formData();

    try {
      const client = getClientFromForm(form);
      const address = getAddressFromForm(form);

      db.transaction((tx) => {
        const insertedClient = tx
          .insert(clientsTable)
          .values(client)
          .returning()
          .get();

        tx
          .insert(addressesTable)
          .values({
            idDoCliente: insertedClient.id,
            ...address,
          })
          .run();
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        return new Response(error.message, { status: 400 });
      }
      console.error("Falha ao cadastrar cliente:", error);
      return new Response("Falha ao cadastrar cliente.", {
        status: 500,
      });
    }

    const headers = new Headers();
    headers.set("location", "/");
    return new Response("", {
      status: 303,
      headers,
    });
  },
});

function billingRegimeInputSection() {
  const billingRegimes = Object.entries(BillingRegime);
  return (
    <fieldset>
      <legend>Regime de cobranças</legend>
      {billingRegimes.map(([key, value]) => (
        <div key={key}>
          <input
            type="radio"
            id={key}
            name="regimeDeCobrancas"
            value={value}
            defaultChecked={value === BillingRegime.ACadaPrestacaoDeServico}
          />
          <label htmlFor={key}>{value}</label>
        </div>
      ))}
    </fieldset>
  );
}

function addressInputSection() {
  return (
    <fieldset>
      <legend>Endereços</legend>

      <label htmlFor="cep">CEP</label>
      <input
        id="cep"
        type="text"
        name="cep"
        required
        minLength={8}
        maxLength={8}
        pattern="^\d{8}$"
      />
      <small>Use apenas dígitos numéricos para preencher o CEP.</small>

      <label htmlFor="logradouro">Logradouro</label>
      <input id="logradouro" type="text" name="logradouro" required />

      <label htmlFor="numero">Número</label>
      <input id="numero" type="text" name="numero" required />

      <label htmlFor="bairro">Bairro</label>
      <input id="bairro" type="text" name="bairro" required />

      <label htmlFor="cidade">Cidade</label>
      <input id="cidade" type="text" name="cidade" required />

      <label htmlFor="estado">Estado</label>
      <input
        id="estado"
        type="text"
        name="estado"
        required
        minLength={2}
        maxLength={2}
        pattern="^[A-Za-z]{2}$"
      />

      <label htmlFor="complemento">Complemento</label>
      <input id="complemento" type="text" name="complemento" />

      <label htmlFor="aceitaColetas">Aceita coletas</label>
      <input
        id="aceitaColetas"
        type="checkbox"
        name="aceitaColetas"
        defaultChecked
      />

      <label htmlFor="aceitaEntregas">Aceita entregas</label>
      <input
        id="aceitaEntregas"
        type="checkbox"
        name="aceitaEntregas"
        defaultChecked
      />
    </fieldset>
  );
}

export default define.page(function Home() {
  return (
    <>
      <h1>Cadastro de cliente</h1>
      <form method="post">
        <label htmlFor="nome">Nome</label>
        <input id="nome" type="text" name="nome" required minLength={3} />

        <label htmlFor="cpfOuCnpj">CPF ou CNPJ</label>
        <input
          id="cpfOuCnpj"
          type="text"
          name="cpfOuCnpj"
          minLength={11}
          maxLength={14}
          pattern="^\d{11}$|^\d{14}$"
        />
        <small>
          Use apenas dígitos numéricos para preencher o CPF ou CNPJ do cliente.
        </small>

        <label htmlFor="dataDeNascimento">Data de nascimento</label>
        <input id="dataDeNascimento" type="date" name="dataDeNascimento" />

        {billingRegimeInputSection()}

        {addressInputSection()}
        <button type="submit">Cadastrar</button>
      </form>
    </>
  );
});
