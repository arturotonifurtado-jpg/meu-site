# Pixel — PageView e InitiateCheckout

Abra um produto da biblioteca e use a seção **Pixel** para informar os IDs, um por linha ou separados por vírgula. Você pode cadastrar vários pixels. IDs repetidos são removidos; para desativar, deixe vazio.

Os pixels do produto aberto são salvos automaticamente após uma breve pausa na edição. Eles acompanham a página salva, as prévias e as exportações. Um produto não usa os pixels de outro.

A página **/obrigado** não tem configuração de pixel e não carrega rastreamento. Os pixels ficam apenas nos produtos.

O site completo contém a configuração correta em cada página. Cada pixel recebe **PageView** ao abrir o produto e **InitiateCheckout (IC)** no primeiro clique no botão Comprar principal ou no botão fixo. Cliques repetidos na mesma página não repetem o IC. O evento não é disparado na abertura, na troca de opções, em outros links ou quando o checkout está vazio. A navegação para o checkout mantém os UTMs e a descrição escolhida.

A prévia dentro do editor não envia eventos. Exporte e publique novamente o ZIP para atualizar um site já hospedado. Os arquivos exportados anteriormente não são atualizados automaticamente.

O envio é para os pixels da Meta cadastrados no produto. Um evento na Meta não confirma, por si só, o recebimento no painel da UTMify; confira também a integração e as regras de IC da sua conta. Os IDs e scripts da conta do site de referência não são copiados.

Para conferir o recebimento, use o Meta Pixel Helper e o Gerenciador de Eventos da Meta no site publicado. Bloqueadores do navegador podem impedir o envio.
