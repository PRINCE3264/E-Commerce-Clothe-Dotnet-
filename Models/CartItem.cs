using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Pandit.Models;

public class CartItem : BaseEntity
{
    public int CartId { get; set; }
    public Cart Cart { get; set; }

    public int ProductId { get; set; }
    public Product Product { get; set; }

    public int? ProductVariantId { get; set; }
    public ProductVariant? ProductVariant { get; set; }

    [MaxLength(50)]
    public string? SelectedColor { get; set; }

    [MaxLength(50)]
    public string? SelectedSize { get; set; }

    public int Quantity { get; set; }
    public decimal Price { get; set; }

    

}
