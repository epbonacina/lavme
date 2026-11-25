import { clientsTable } from "@/database/schema.ts";

export interface ClientsListProps {
  clients: typeof clientsTable.$inferSelect[];
  caption: string;
}

class FieldFormatter {
  static format(field: number | string | Date | null | undefined): string {
    if (!field) {
      return "";
    }

    if (field instanceof Temporal.PlainDate) {
      return new FieldFormatter().formatPlainDate(field);
    }

    if (typeof field === "number") {
      return field.toString();
    }

    const possibleCpfOrCnpj = String(field).replace(/\D/g, "");
    if (possibleCpfOrCnpj.length === 11) {
      return new FieldFormatter().formatCpf(possibleCpfOrCnpj);
    }

    if (possibleCpfOrCnpj.length === 14) {
      return new FieldFormatter().formatCnpj(possibleCpfOrCnpj);
    }

    return String(field);
  }

  formatPlainDate(date: Temporal.PlainDate): string {
    return date.toLocaleString("pt-BR", {
      timeZone: "UTC",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  formatCpf(cpf: string): string {
    return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${
      cpf.slice(9, 11)
    }`;
  }

  formatCnpj(cnpj: string): string {
    return `${cnpj.slice(0, 2)}.${cnpj.slice(2, 5)}.${cnpj.slice(5, 8)}/${
      cnpj.slice(8, 12)
    }-${cnpj.slice(12, 14)}`;
  }
}

export function ClientsList(props: ClientsListProps) {
  const { clients } = props;

  if (clients.length === 0) {
    return <p>Tabela vazia</p>;
  }

  const columnHeaders = Object.keys(clients[0])
    .map((header) => header.toUpperCase());

  return (
    <>
      <table>
        <caption>
          {props.caption}
        </caption>
        <thead>
          <tr>
            {columnHeaders.map((header) => {
              return <th key={header}>{header}</th>;
            })}
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => {
            return (
              <tr key={client.id}>
                {Object.values(client).map((value) => {
                  return (
                    <td key={client.id}>{FieldFormatter.format(value)}</td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
