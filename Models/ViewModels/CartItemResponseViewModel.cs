using Pandit.Models.DTOs;

namespace Pandit.Models.ViewModels
{
    public class CartItemResponseViewModel
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public CartItemDto? Data { get; set; }
    }
}
