import { db } from "@/database/index.ts";
import { clientsTable } from "@/database/schema.ts";
import { ClientsList } from "@/components/ClientsList.tsx";
import { define } from "@/utils.ts";

export default define.page(async function Home(ctx) {
  const clients = await db.select().from(clientsTable);
  return (
    <div>
      <a href="/clients/new">Adicionar novo cliente</a>
      <ClientsList clients={clients} caption="Lista de clientes" />
    </div>
  );
});
