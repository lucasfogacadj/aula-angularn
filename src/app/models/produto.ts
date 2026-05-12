export interface Produto {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
}

export type ProdutoPayload = Omit<Produto, 'id'>;
