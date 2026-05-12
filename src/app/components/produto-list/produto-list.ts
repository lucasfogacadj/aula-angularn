import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Produto } from '../../models/produto';
import { ProdutoService } from '../../services/produto.service';

@Component({
  selector: 'app-produto-list',
  imports: [CurrencyPipe],
  templateUrl: './produto-list.html',
  styleUrl: './produto-list.css',
})
export class ProdutoList {
  @Input() set atualizacao(value: number) {
    if (value > 0) {
      this.carregarProdutos();
    }
  }
  @Output() editarProduto = new EventEmitter<Produto>();

  produtos: Produto[] = [];

  private readonly produtoService = inject(ProdutoService);

  constructor() {
    this.carregarProdutos();
  }

  carregarProdutos(): void {
    this.produtoService.listar().subscribe((produtos) => {
      this.produtos = produtos;
    });
  }

  editar(produto: Produto): void {
    this.editarProduto.emit({ ...produto });
  }

  excluir(produto: Produto): void {
    this.produtoService.excluir(produto.id).subscribe(() => {
      this.carregarProdutos();
    });
  }
}
