import { clientsTable } from "@/database/schema.ts";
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
      const [insertedClient] = await db.insert(clientsTable).values(client)
        .returning();

      const headers = new Headers();
      headers.set("location", `/clients/${insertedClient!.id}/`);
      return new Response("", {
        status: 303,
        headers,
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
  },
});

export default define.page(function Home() {
  return (
    <>
      <h1>Cadastro de cliente</h1>
      <form method="post">
        {clientForm.render(null)}
        <button type="submit">Salvar</button>
      </form>
    </>
  );
});
