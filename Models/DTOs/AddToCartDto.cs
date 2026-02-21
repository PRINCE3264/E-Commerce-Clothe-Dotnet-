
//public class AddToCartDto
//{
//    internal decimal Price;

//    public int ProductId { get; set; }
//    public int Quantity { get; set; }
//}



using System.ComponentModel.DataAnnotations;
namespace Pandit.Models.DTOs;

public class AddToCartDto
{
    [Required]
    public int ProductId { get; set; }

    [Required]
    [Range(1, 100, ErrorMessage = "Quantity must be between 1 and 100")]
    public int Quantity { get; set; } = 1;

    public string? Color { get; set; }
    public string? Size { get; set; }
}
