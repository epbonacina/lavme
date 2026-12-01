import { eq } from "drizzle-orm";
import { ClientInsertionModel, clientsTable } from "@/database/schema.ts";
import { db } from "@/database/index.ts";
import { define } from "@/utils.ts";
import { ValidationError } from "@/forms/index.tsx";
import { ClientForm } from "@/forms/ClientForm.tsx";

const clientForm = new ClientForm();

export const handler = define.handlers({
  async POST(ctx) {
    const form = await ctx.req.formData();
    try {
      const client = clientForm.validate(form);

      if (!client.id) {
        throw new ValidationError(
          `É impossível atualizar as informações de um cliente inexistente. O ID do cliente fornecido é nulo.
        `,
        );
      }

      await db.update(clientsTable).set(client).where(
        eq(clientsTable.id, client.id),
      );

      const headers = new Headers();
      headers.set("location", `/clients/${client.id}/`);
      return new Response("", {
        status: 303,
        headers,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        return new Response(error.message, { status: 400 });
      }
      console.error("Falha ao atualizar cliente:", error);
      return new Response("Falha ao atualizar cliente.", {
        status: 500,
      });
    }
  },
});

export default define.page(async function Home(ctx) {
  const [rawClient] = await db.select().from(clientsTable).where(
    eq(clientsTable.id, Number(ctx.params.id)),
  ).limit(1);

  if (!rawClient) {
    return new Response(
      `Não foi possível encontrar um cliente com ID '${ctx.params.id}'.`,
      {
        status: 404,
      },
    );
  }

  const client: ClientInsertionModel = { ...rawClient };

  return (
    <>
      <h1>Informações do cliente</h1>
      <form method="post">
        {clientForm.render(client)}
        <button type="submit">Salvar</button>
      </form>
    </>
  );
});
