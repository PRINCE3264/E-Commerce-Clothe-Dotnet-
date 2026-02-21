
using Pandit.Models.DTOs;


public class CartDto
{
    public int Id { get; set; }
    public string UserId { get; set; }
    public decimal TotalAmount { get; set; }
    public int TotalItems { get; set; }
    public List<CartItemDto> CartItems { get; set; } = new List<CartItemDto>();
}