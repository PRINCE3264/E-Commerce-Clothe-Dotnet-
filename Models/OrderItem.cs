using System.ComponentModel.DataAnnotations;
using Pandit.Models;

namespace Pandit.Models;

public class OrderItem : BaseEntity
{
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;

    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;

    public int Quantity { get; set; }
    public decimal Price { get; set; }

    [MaxLength(50)]
    public string? SelectedColor { get; set; }

    [MaxLength(50)]
    public string? SelectedSize { get; set; }
}
