import { JSX } from "preact";
import { eq } from "drizzle-orm";
import { db } from "@/database/index.ts";
import { AddressInsertionModel, clientsTable } from "@/database/schema.ts";
import { Form, ValidationError } from "./index.tsx";

export class AddressForm extends Form<AddressInsertionModel> {
  render(values: AddressInsertionModel | null): JSX.Element {
    return (
      <fieldset>
        <legend>Informações do endereço</legend>
        {this.renderClientIdSection(values)}
        {this.renderCEPInputSection(values)}
        {this.renderStreetNameInputSection(values)}
        {this.renderAddressNumberInputSection(values)}
        {this.renderAddressComplementInputSection(values)}
        {this.renderNeighborhoodInputSection(values)}
        {this.renderCityInputSection(values)}
        {this.renderStateInputSection(values)}
        {this.renderPickupInputSection(values)}
        {this.renderDeliveryInputSection(values)}
      </fieldset>
    );
  }

  private renderClientIdSection(values: AddressInsertionModel | null) {
    return (
      <>
        <label htmlFor="idDoCliente">ID do cliente</label>
        <input
          id="idDoCliente"
          type="number"
          name="idDoCliente"
          value={values ? values.id : undefined}
          disabled
        />
      </>
    );
  }

  private renderCEPInputSection(values: AddressInsertionModel | null) {
    return (
      <>
        <label htmlFor="cep">CEP</label>
        <input
          id="cep"
          type="text"
          name="cep"
          required
          minLength={8}
          maxLength={8}
          pattern="^\d{8}$"
          value={values ? values.cep : undefined}
        />
        <small>Use apenas dígitos numéricos para preencher o CEP.</small>
      </>
    );
  }

  private renderStreetNameInputSection(values: AddressInsertionModel | null) {
    return (
      <>
        <label htmlFor="logradouro">Logradouro</label>
        <input
          id="logradouro"
          type="text"
          name="logradouro"
          required
          value={values ? values.logradouro : undefined}
        />
      </>
    );
  }

  private renderAddressNumberInputSection(
    values: AddressInsertionModel | null,
  ) {
    return (
      <>
        <label htmlFor="numero">Número</label>
        <input
          id="numero"
          type="text"
          name="numero"
          required
          value={values ? values.numero : undefined}
        />
      </>
    );
  }

  private renderNeighborhoodInputSection(values: AddressInsertionModel | null) {
    return (
      <>
        <label htmlFor="bairro">Bairro</label>
        <input
          id="bairro"
          type="text"
          name="bairro"
          required
          value={values ? values.bairro : undefined}
        />
      </>
    );
  }

  private renderCityInputSection(values: AddressInsertionModel | null) {
    return (
      <>
        <label htmlFor="cidade">Cidade</label>
        <input
          id="cidade"
          type="text"
          name="cidade"
          required
          value={values ? values.cidade : undefined}
        />
      </>
    );
  }

  private renderStateInputSection(values: AddressInsertionModel | null) {
    return (
      <>
        <label htmlFor="estado">Sigla do estado</label>
        <input
          id="estado"
          type="text"
          name="estado"
          required
          minLength={2}
          maxLength={2}
          pattern="^[A-Za-z]{2}$"
          value={values ? values.estado : undefined}
        />
      </>
    );
  }

  private renderAddressComplementInputSection(
    values: AddressInsertionModel | null,
  ) {
    const complemento = values ? values.complemento : undefined;
    return (
      <>
        <label htmlFor="complemento">Complemento</label>
        <input
          id="complemento"
          type="text"
          name="complemento"
          value={complemento ? complemento : undefined}
        />
      </>
    );
  }

  private renderPickupInputSection(values: AddressInsertionModel | null) {
    return (
      <>
        <label htmlFor="aceitaColetas">Aceita coletas</label>
        <input
          id="aceitaColetas"
          type="checkbox"
          name="aceitaColetas"
          checked={values ? values.aceitaColetas : true}
        />
      </>
    );
  }

  private renderDeliveryInputSection(values: AddressInsertionModel | null) {
    return (
      <>
        <label htmlFor="aceitaEntregas">Aceita entregas</label>
        <input
          id="aceitaEntregas"
          type="checkbox"
          name="aceitaEntregas"
          checked={values ? values.aceitaEntregas : true}
        />
      </>
    );
  }
  validate(
    form: FormData,
  ): AddressInsertionModel {
    const otherFields = this.validateOtherFields(form);
    return {
      idDoCliente: this.validateClientId(form),
      cep: this.validateCep(form),
      ...otherFields,
    };
  }

  private validateClientId(form: FormData): number {
    const rawClientId = this.readTrimmedString(form, "idDoCliente");

    if (!rawClientId) {
      throw new ValidationError(
        "O ID de um cliente precisa ser fornecido ao tentar criar ou atualizar um endereço.",
      );
    }

    const candidateClientId = Number(rawClientId);
    if (isNaN(candidateClientId)) {
      throw new ValidationError(
        "Forneça um ID de cliente válido ao tentar criar ou atualizar um endereço.",
      );
    }

    const clientIdRefersToARealClient = db
      .select()
      .from(clientsTable)
      .where(eq(clientsTable.id, candidateClientId))
      .limit(1)
      .get();

    if (!clientIdRefersToARealClient) {
      throw new ValidationError(
        `Não existe cliente com ID '${candidateClientId}'.`,
      );
    }

    return candidateClientId;
  }

  private validateCep(form: FormData): string {
    const candidateCep = this.readTrimmedString(form, "cep");

    if ((candidateCep.length != 8) || isNaN(Number(candidateCep))) {
      throw new ValidationError(`
        O CEP fornecido é inválido. Forneça apenas números, sem traços,
        pontos ou qualquer outro símbolo, e tenha em mente que um CEP
        contém 8 dígitos.`);
    }

    return candidateCep;
  }

  private validateOtherFields(
    form: FormData,
  ): Omit<AddressInsertionModel, "idDoCliente" | "cep"> {
    const logradouro = this.readTrimmedString(form, "logradouro");
    const numero = this.readTrimmedString(form, "numero");
    const bairro = this.readTrimmedString(form, "bairro");
    const cidade = this.readTrimmedString(form, "cidade");
    const estado = this.readTrimmedString(form, "estado").toUpperCase();
    const complementoRaw = this.readTrimmedString(form, "complemento");
    const aceitaEntrega = this.readTrimmedString(form, "aceitaEntrega");
    const aceitaColeta = this.readTrimmedString(form, "aceitaColeta");

    if (!logradouro || !numero || !bairro || !cidade || !estado) {
      throw new ValidationError(
        "Preencha todos os campos obrigatórios do endereço.",
      );
    }

    if (estado.length != 2) {
      throw new ValidationError(
        "A sigla do estado ao qual o endereço pertence está incorreta. Exemplos de siglas: RS, MT, SP, RJ.",
      );
    }

    return {
      logradouro,
      numero,
      bairro,
      cidade,
      estado,
      complemento: complementoRaw ? complementoRaw : null,
      aceitaEntregas: aceitaEntrega ? true : false,
      aceitaColetas: aceitaColeta ? true : false,
    };
  }
}
