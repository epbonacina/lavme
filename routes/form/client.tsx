import { addressesTable, clientsTable } from "@/database/schema.ts";
import { db } from "@/database/index.ts";
import { define } from "@/utils.ts";
import { ValidationError } from "@/forms/index.tsx";
import { ClientForm } from "@/forms/ClientForm.tsx";
import { AddressForm } from "@/forms/AddressForm.tsx";

const clientForm = new ClientForm();
const addressForm = new AddressForm();

export const handler = define.handlers({
  async POST(ctx) {
    const form = await ctx.req.formData();

    try {
      db.transaction((tx) => {
        const client = clientForm.validate(form);
        const insertedClient = tx
          .insert(clientsTable)
          .values(client)
          .returning()
          .get();

        form.set("idDoCliente", insertedClient.id.toString());
        const address = addressForm.validate(form);
        tx
          .insert(addressesTable)
          .values({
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

export default define.page(function Home() {
  return (
    <>
      <h1>Cadastro de cliente</h1>
      <form method="post">
        {clientForm.render(null)}
        {addressForm.render(null)}
        <button type="submit">Salvar</button>
      </form>
    </>
  );
});
