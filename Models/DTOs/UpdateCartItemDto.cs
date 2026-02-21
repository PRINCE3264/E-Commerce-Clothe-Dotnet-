using System.ComponentModel.DataAnnotations;
namespace Pandit.Models.DTOs;

public class UpdateCartItemDto
{
    [Required]
    public int CartItemId { get; set; }

    [Required]
    [Range(1, 1000, ErrorMessage = "Quantity must be between 1 and 1000")]
    public int Quantity { get; set; }
}