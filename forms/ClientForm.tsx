import { JSX } from "preact";
import {
  BillingRegime,
  ClientInsertionModel,
  clientsTable,
} from "@/database/schema.ts";
import { db } from "@/database/index.ts";
import { eq } from "drizzle-orm";
import { Form, ValidationError } from "./index.tsx";

export class ClientForm extends Form<ClientInsertionModel> {
  render(values: ClientInsertionModel | null): JSX.Element {
    if (!values) {
      values = {
        id: undefined,
        nome: "",
        cpfOuCnpj: null,
        dataDeNascimento: null,
        regimeDeCobrancas: undefined,
      };
    }
    return (
      <fieldset>
        <legend>Informações do cliente</legend>
        {this.renderIdSection(values.id)}
        {this.renderNameInputSection(values.nome)}
        {this.renderCpfOrCnpjInputSection(values.cpfOuCnpj)}
        {this.renderBirthDateInputSection(values.dataDeNascimento)}
        {this.renderBillingInputSection(values.regimeDeCobrancas)}
      </fieldset>
    );
  }

  private renderIdSection(id: number | undefined) {
    return (
      <>
        <label htmlFor="id">ID</label>
        <input
          id="id"
          type="number"
          name="id"
          value={id}
          disabled
        />
      </>
    );
  }

  private renderNameInputSection(name: string) {
    return (
      <>
        <label htmlFor="nome">Nome</label>
        <input
          id="nome"
          type="text"
          name="nome"
          required
          minLength={3}
          value={name}
        />
      </>
    );
  }

  private renderCpfOrCnpjInputSection(cpfOrCnpj: string | null | undefined) {
    return (
      <>
        <label htmlFor="cpfOuCnpj">CPF ou CNPJ</label>
        <input
          id="cpfOuCnpj"
          type="text"
          name="cpfOuCnpj"
          minLength={11}
          maxLength={14}
          pattern="^\d{11}$|^\d{14}$"
          value={cpfOrCnpj ? cpfOrCnpj : undefined}
        />
        <small>
          Use apenas dígitos numéricos para preencher o CPF ou CNPJ do cliente.
        </small>
      </>
    );
  }

  private renderBirthDateInputSection(
    birthDate: Temporal.PlainDate | null | undefined,
  ) {
    return (
      <>
        <label htmlFor="dataDeNascimento">Data de nascimento</label>
        <input
          id="dataDeNascimento"
          type="date"
          name="dataDeNascimento"
          value={birthDate ? birthDate.toString() : undefined}
        />
      </>
    );
  }

  private renderBillingInputSection(
    selectedRegime: BillingRegime = BillingRegime.ACadaPrestacaoDeServico,
  ) {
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
              defaultChecked={value === selectedRegime}
            />
            <label htmlFor={key}>{value}</label>
          </div>
        ))}
      </fieldset>
    );
  }

  validate(
    form: FormData,
  ): ClientInsertionModel {
    const client = {
      nome: this.validateClientName(form),
      cpfOuCnpj: this.validateCpfOrCnpj(form),
      dataDeNascimento: this.validateBirthDate(form),
      regimeDeCobrancas: this.validateBillingRegime(form),
    };

    return client;
  }

  private validateClientName(form: FormData): string {
    const nome = this.readTrimmedString(form, "nome");
    if (!nome) {
      throw new ValidationError("Nome é obrigatório.");
    }
    return nome;
  }

  private validateCpfOrCnpj(form: FormData): string | null {
    const cpfOuCnpjRaw = this.readTrimmedString(form, "cpfOuCnpj");
    const cpfOuCnpj = cpfOuCnpjRaw ? cpfOuCnpjRaw : null;

    if (cpfOuCnpj) {
      const existing = db
        .select()
        .from(clientsTable)
        .where(eq(clientsTable.cpfOuCnpj, cpfOuCnpj))
        .limit(1)
        .get();

      if (existing) {
        throw new ValidationError(
          "O CPF ou CNPJ fornecido já está cadastrado no sistema.",
        );
      }
    }

    return cpfOuCnpj;
  }

  private validateBirthDate(form: FormData): Temporal.PlainDate | null {
    const dataNascimentoRaw = this.readTrimmedString(form, "dataDeNascimento");

    if (dataNascimentoRaw) {
      try {
        return Temporal.PlainDate.from(dataNascimentoRaw);
      } catch {
        throw new ValidationError("Data de nascimento inválida.");
      }
    }
    return null;
  }

  private validateBillingRegime(form: FormData): BillingRegime | undefined {
    const regimeRaw = this.readTrimmedString(form, "regimeDeCobrancas");

    if (regimeRaw) {
      const allowedRegimes = Object.values(BillingRegime) as string[];

      if (!allowedRegimes.includes(regimeRaw)) {
        throw new ValidationError("Regime de cobranças inválido.");
      }
      return regimeRaw as BillingRegime;
    }

    return undefined;
  }
}
