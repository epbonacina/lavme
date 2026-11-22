import { clientsTable } from "@/database/schema.ts";

export interface ClientCardProps {
  client: typeof clientsTable.$inferSelect;
}

const cardStyle = `
    display: flex;
    background-color: cyan;
    border-color: blue;
    border-width: 5px;
    border-style: solid;
    border-radius: 20px;
    margin: 15px;
    padding: 15px;
`;
const paragraphStyle = "";

export function ClientCard(props: ClientCardProps) {
  const { client } = props;
  const formattedBirthday = client.birthday
    ? new Date(client.birthday).toLocaleDateString(
      "pt-BR",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      },
    )
    : "Não informada";
  const cpfOrCnpj = client.cpfOrCnpj ? client.cpfOrCnpj : "Não informado";

  return (
    <div style={cardStyle}>
      <p style={paragraphStyle}>ID: {client.id}</p>
      <p>Nome: {client.name}</p>
      <p>
        Data de nascimento:{" "}
        <time
          dateTime={client.birthday
            ? new Date(client.birthday).toISOString()
            : undefined}
        >
          {formattedBirthday}
        </time>
      </p>
      <p>CPF ou CNPJ: {cpfOrCnpj}</p>
      <p>Regime de cobranças: {client.billingRegime}</p>
    </div>
  );
}
