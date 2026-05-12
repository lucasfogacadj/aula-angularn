import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Produto, ProdutoPayload } from '../../models/produto';
import { ProdutoService } from '../../services/produto.service';

@Component({
  selector: 'app-produto-form',
  imports: [FormsModule],
  templateUrl: './produto-form.html',
  styleUrl: './produto-form.css',
})
export class ProdutoForm {
  @Output() produtoSalvo = new EventEmitter<void>();
  @Output() edicaoCancelada = new EventEmitter<void>();

  titulo = 'Novo produto';
  produto = { nome: '', descricao: '', preco: null as number | null };
  produtoEditandoId: string | null = null;

  private readonly produtoService = inject(ProdutoService);

  @Input() set produtoParaEditar(produto: Produto | undefined) {
    if (!produto) {
      return;
    }

    this.titulo = 'Editar produto';
    this.produtoEditandoId = produto.id;
    this.produto = {
      nome: produto.nome,
      descricao: produto.descricao,
      preco: produto.preco,
    };
  }

  salvar(): void {
    const payload: ProdutoPayload = {
      nome: this.produto.nome,
      descricao: this.produto.descricao,
      preco: Number(this.produto.preco),
    };

    const id = this.produtoEditandoId;
    const requisicao = id
      ? this.produtoService.atualizar(id, payload)
      : this.produtoService.criar(payload);

    requisicao.subscribe(() => {
      this.limparFormulario();
      this.produtoSalvo.emit();
    });
  }

  cancelar(): void {
    this.limparFormulario();
    this.edicaoCancelada.emit();
  }

  private limparFormulario(): void {
    this.titulo = 'Novo produto';
    this.produtoEditandoId = null;
    this.produto = { nome: '', descricao: '', preco: null };
  }
}
