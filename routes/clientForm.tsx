import { BillingRegime, clientsTable } from "@/database/schema.ts";
import { db } from "@/database/index.ts";
import { define } from "../utils.ts";

export const handler = define.handlers({
  async POST(ctx) {
    const form = await ctx.req.formData();

    const cpfOuCnpj = form.get("cpfOuCnpj");
    const dataDeNascimento = form.get("dataDeNascimento");
    const billingRegime = form.get("billingRegime");

    const client: typeof clientsTable.$inferInsert = {
      nome: (form.get("nome") ?? "").toString(),
      cpfOuCnpj: cpfOuCnpj ? cpfOuCnpj.toString() : null,
      dataDeNascimento: dataDeNascimento
        ? new Date(dataDeNascimento.toString())
        : null,
      regimeDeCobrancas: billingRegime
        ? billingRegime.toString() as BillingRegime
        : undefined,
    };

    try {
      await db.insert(clientsTable).values(client);
    } catch (error) {
      return new Response(`Falha ao cadastrar cliente. ${error}`, {
        status: 500,
      });
    }

    const headers = new Headers();
    headers.set("location", "/");
    return new Response("", {
      status: 307,
      headers,
    });
  },
});

function billingRegimeInputField() {
  const billingRegimes = Object.entries(BillingRegime);
  return (
    <fieldset>
      <legend>Regime de cobranças</legend>
      {billingRegimes.map(([key, value]) => (
        <div key={key}>
          <input
            type="radio"
            id={key}
            name="billingRegime"
            value={value}
          />
          <label htmlFor={key}>{value}</label>
        </div>
      ))}
    </fieldset>
  );
}

export default define.page(function Home() {
  return (
    <>
      <h1>Cadastro de cliente</h1>
      <form method="post">
        <label for="nome">Nome</label>
        <input type="text" name="nome" />

        <label for="cpfOuCnpj">CPF ou CNPJ</label>
        <input type="text" name="cpfOuCnpj" />

        <label for="dataDeNascimento">Data de nascimento</label>
        <input type="date" name="dataDeNascimento" />

        {billingRegimeInputField()}
        <button type="submit">Cadastrar</button>
      </form>
    </>
  );
});
